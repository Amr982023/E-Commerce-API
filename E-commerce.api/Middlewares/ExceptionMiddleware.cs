using System.ComponentModel.DataAnnotations;
using E_commerce_Application.Exceptions;
using E_commerce_Core.Exceptions;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace E_commerce.api.Middlewares
{
    /// <summary>
    /// Single place that turns exceptions into problem responses. Before this, the
    /// middleware wrote the message but never set a status code, so every failure was
    /// reported to clients as 200 OK.
    /// </summary>
    public class ExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ExceptionMiddleware> _logger;
        private readonly IHostEnvironment _environment;

        public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger, IHostEnvironment environment)
        {
            _next = next;
            _logger = logger;
            _environment = environment;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested)
            {
                _logger.LogInformation("Request {Method} {Path} was cancelled by the client.",
                    context.Request.Method, context.Request.Path);
            }
            catch (Exception ex)
            {
                await WriteProblemAsync(context, ex);
            }
        }

        private async Task WriteProblemAsync(HttpContext context, Exception exception)
        {
            if (context.Response.HasStarted)
            {
                _logger.LogError(exception, "Unhandled exception after the response started for {Method} {Path}.",
                    context.Request.Method, context.Request.Path);
                return;
            }

            var (status, title, detail) = Map(exception);

            if (status >= 500)
                _logger.LogError(exception, "Unhandled exception. Method: {Method}, Path: {Path}",
                    context.Request.Method, context.Request.Path);
            else
                _logger.LogWarning("Request failed with {Status}: {Detail}. Method: {Method}, Path: {Path}",
                    status, detail, context.Request.Method, context.Request.Path);

            var problem = new ProblemDetails
            {
                Status = status,
                Title = title,
                Detail = detail,
                Instance = context.Request.Path
            };
            problem.Extensions["traceId"] = context.TraceIdentifier;

            context.Response.Clear();
            context.Response.StatusCode = status;
            context.Response.ContentType = "application/problem+json";

            await context.Response.WriteAsJsonAsync(problem);
        }

        private (int Status, string Title, string Detail) Map(Exception exception) => exception switch
        {
            AppException app => (app.StatusCode, app.Title, app.Message),

            DomainRuleException rule => (StatusCodes.Status409Conflict, "Business rule violated", rule.Message),

            // Row version / xmin conflict: another request changed the row first.
            DbUpdateConcurrencyException =>
                (StatusCodes.Status409Conflict, "Conflict",
                 "The record was changed by another request. Reload it and try again."),

            DbUpdateException =>
                (StatusCodes.Status409Conflict, "Conflict",
                 "The change could not be saved because it conflicts with existing data."),

            ValidationException validation => (StatusCodes.Status400BadRequest, "Validation failed", validation.Message),

            UnauthorizedAccessException => (StatusCodes.Status403Forbidden, "Forbidden", "You are not allowed to perform this action."),

            _ => (StatusCodes.Status500InternalServerError, "Unexpected error",
                  _environment.IsDevelopment() ? exception.ToString() : "An unexpected error occurred. Quote the trace id when reporting it.")
        };
    }
}
