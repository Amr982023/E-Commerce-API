using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using E_commerce_Application.Idempotency;
using E_commerce_Application.Options;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc.Infrastructure;
using Microsoft.Extensions.Options;

namespace E_commerce.api.Filters
{
    /// <summary>
    /// Marks an action as idempotent: the request must carry an Idempotency-Key header, and a
    /// repeat with the same key returns the stored response instead of running the action again.
    /// </summary>
    [AttributeUsage(AttributeTargets.Method)]
    public sealed class IdempotentAttribute : TypeFilterAttribute
    {
        public IdempotentAttribute() : base(typeof(IdempotencyFilter))
        {
        }
    }

    /// <summary>
    /// Applies Idempotency-Key semantics to an endpoint:
    /// - a new key is claimed atomically before the action runs, so two concurrent requests
    ///   cannot both create an order or charge a card;
    /// - a completed request is replayed from storage, including its status code;
    /// - a key reused with a different payload is rejected with 409;
    /// - failed attempts release the key so the client can retry with the same one.
    /// </summary>
    public sealed class IdempotencyFilter : IAsyncActionFilter
    {
        public const string HeaderName = "Idempotency-Key";
        public const int MaxKeyLength = 200;

        private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

        private readonly IIdempotencyStore _store;
        private readonly PricingOptions _options;
        private readonly ILogger<IdempotencyFilter> _logger;

        public IdempotencyFilter(IIdempotencyStore store, IOptions<PricingOptions> options, ILogger<IdempotencyFilter> logger)
        {
            _store = store;
            _options = options.Value;
            _logger = logger;
        }

        public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
        {
            var http = context.HttpContext;

            if (!http.Request.Headers.TryGetValue(HeaderName, out var headerValues) || string.IsNullOrWhiteSpace(headerValues.ToString()))
            {
                context.Result = Problem(context, StatusCodes.Status400BadRequest, "Missing Idempotency-Key",
                    $"The {HeaderName} header is required for this endpoint.");
                return;
            }

            var key = headerValues.ToString().Trim();
            if (key.Length > MaxKeyLength)
            {
                context.Result = Problem(context, StatusCodes.Status400BadRequest, "Invalid Idempotency-Key",
                    $"The {HeaderName} header must be at most {MaxKeyLength} characters.");
                return;
            }

            var scope = BuildScope(context);
            var requestHash = await ComputeRequestHashAsync(http.Request);

            var existing = await _store.GetAsync(scope, key, http.RequestAborted);
            if (existing is not null)
            {
                if (!string.Equals(existing.RequestHash, requestHash, StringComparison.Ordinal))
                {
                    context.Result = Problem(context, StatusCodes.Status409Conflict, "Idempotency-Key reused",
                        "This Idempotency-Key was already used with a different request payload.");
                    return;
                }

                if (existing.StatusCode is null)
                {
                    context.Result = Problem(context, StatusCodes.Status409Conflict, "Request in progress",
                        "A request with this Idempotency-Key is still being processed. Retry shortly.");
                    return;
                }

                _logger.LogInformation("Replaying stored response {StatusCode} for idempotency key {Key}", existing.StatusCode, key);
                http.Response.Headers["Idempotent-Replay"] = "true";

                context.Result = new ContentResult
                {
                    StatusCode = existing.StatusCode,
                    Content = existing.ResponseBody,
                    ContentType = "application/json"
                };
                return;
            }

            var retention = TimeSpan.FromHours(Math.Max(1, _options.IdempotencyRetentionHours));
            var reserved = await _store.TryReserveAsync(scope, key, requestHash, retention, http.RequestAborted);
            if (!reserved)
            {
                context.Result = Problem(context, StatusCodes.Status409Conflict, "Request in progress",
                    "A request with this Idempotency-Key is still being processed. Retry shortly.");
                return;
            }

            ActionExecutedContext executed;
            try
            {
                executed = await next();
            }
            catch
            {
                // The action blew up: free the key so the client can retry with it.
                await _store.ReleaseAsync(scope, key, CancellationToken.None);
                throw;
            }

            if (executed.Exception is not null && !executed.ExceptionHandled)
            {
                await _store.ReleaseAsync(scope, key, CancellationToken.None);
                return;
            }

            var statusCode = ResolveStatusCode(executed.Result);

            if (statusCode is >= 200 and < 300)
            {
                await _store.CompleteAsync(scope, key, statusCode, Serialize(executed.Result), CancellationToken.None);
            }
            else
            {
                // A rejected request did not do the work, so the key stays usable.
                await _store.ReleaseAsync(scope, key, CancellationToken.None);
            }
        }

        private static string BuildScope(ActionExecutingContext context)
        {
            var controller = context.ActionDescriptor.RouteValues.TryGetValue("controller", out var c) ? c : "unknown";
            var action = context.ActionDescriptor.RouteValues.TryGetValue("action", out var a) ? a : "unknown";
            var accountId = context.HttpContext.User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "anonymous";

            return $"{controller}.{action}:{accountId}";
        }

        private static async Task<string> ComputeRequestHashAsync(HttpRequest request)
        {
            request.EnableBuffering();

            string body;
            using (var reader = new StreamReader(request.Body, Encoding.UTF8, detectEncodingFromByteOrderMarks: false, leaveOpen: true))
            {
                body = await reader.ReadToEndAsync();
            }

            request.Body.Position = 0;

            var payload = $"{request.Method}\n{request.Path}\n{body}";
            var hash = SHA256.HashData(Encoding.UTF8.GetBytes(payload));

            return Convert.ToHexString(hash);
        }

        private static int ResolveStatusCode(IActionResult? result)
        {
            return result switch
            {
                null => StatusCodes.Status200OK,
                IStatusCodeActionResult status => status.StatusCode ?? StatusCodes.Status200OK,
                _ => StatusCodes.Status200OK
            };
        }

        private static string? Serialize(IActionResult? result)
        {
            return result switch
            {
                ObjectResult { Value: not null } objectResult => JsonSerializer.Serialize(objectResult.Value, objectResult.Value.GetType(), JsonOptions),
                ContentResult contentResult => contentResult.Content,
                _ => null
            };
        }

        private static ObjectResult Problem(ActionExecutingContext context, int status, string title, string detail)
        {
            var problem = new ProblemDetails
            {
                Status = status,
                Title = title,
                Detail = detail,
                Instance = context.HttpContext.Request.Path
            };
            problem.Extensions["traceId"] = context.HttpContext.TraceIdentifier;

            return new ObjectResult(problem)
            {
                StatusCode = status,
                ContentTypes = { "application/problem+json" }
            };
        }
    }
}
