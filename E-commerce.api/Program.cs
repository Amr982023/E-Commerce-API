using E_commerce.api.HealthChecks;
using E_commerce.api.Middlewares;
using E_commerce_Application.DependencyInjection;
using E_commerce_Infrastructure;
using E_commerce_Infrastructure.DependencyInjection;
using E_commerce_Infrastructure.Repositories.JWT;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Serilog;

var builder = WebApplication.CreateBuilder(args);

// ------------------------- Logging -------------------------
// Serilog is configured from appsettings; the console sink is a safe default if the
// section is missing.
builder.Host.UseSerilog((context, services, configuration) => configuration
    .ReadFrom.Configuration(context.Configuration)
    .ReadFrom.Services(services)
    .Enrich.FromLogContext());

// ------------------------- Services -------------------------
builder.Services.AddControllers();

// Validation failures come back as ProblemDetails with a field-by-field dictionary instead
// of a bare ModelState payload.
builder.Services.Configure<ApiBehaviorOptions>(options =>
{
    options.InvalidModelStateResponseFactory = context =>
    {
        var problem = new ValidationProblemDetails(context.ModelState)
        {
            Status = StatusCodes.Status400BadRequest,
            Title = "Validation failed",
            Instance = context.HttpContext.Request.Path
        };
        problem.Extensions["traceId"] = context.HttpContext.TraceIdentifier;

        return new BadRequestObjectResult(problem) { ContentTypes = { "application/problem+json" } };
    };
});

builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddApplicationServices(builder.Configuration);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddJwtServices(builder.Configuration, "Jwt");

builder.Services
    .AddAuthorizationBuilder()

    // Products
    .AddPolicy("CreateProduct", policy =>
        policy.RequireRole("Seller", "Admin"))

    .AddPolicy("UpdateProduct", policy =>
        policy.RequireRole("Seller", "Admin"))

    .AddPolicy("DeleteProduct", policy =>
        policy.RequireRole("Admin"))

    // Orders
    .AddPolicy("ViewOrders", policy =>
        policy.RequireAssertion(context =>
            context.User.IsInRole("Admin") ||
            context.User.IsInRole("Seller") ||
            context.User.IsInRole("Customer")
        ))

    .AddPolicy("ManageOrders", policy =>
        policy.RequireRole("Admin"))

    // Users
    .AddPolicy("ManageUsers", policy =>
        policy.RequireRole("Admin"))

    .AddPolicy("ManageAccounts", policy =>
        policy.RequireRole("Admin", "Seller", "Customer"));

// ------------------------- Rate limiting -------------------------
var rateLimitPermit = builder.Configuration.GetValue("RateLimiting:PermitLimit", 5);
var rateLimitWindowSeconds = builder.Configuration.GetValue("RateLimiting:WindowSeconds", 10);

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    options.AddFixedWindowLimiter("fixed", opt =>
    {
        opt.Window = TimeSpan.FromSeconds(Math.Max(1, rateLimitWindowSeconds));
        opt.PermitLimit = Math.Max(1, rateLimitPermit);
    });
});

// ------------------------- Health checks -------------------------
builder.Services.AddHealthChecks()
    .AddDbContextCheck<ApplicationDbContext>("database", tags: new[] { "ready" })
    .AddCheck<RedisHealthCheck>("redis", tags: new[] { "ready" });

builder.Services.AddOpenApi();

var app = builder.Build();

// ------------------------- Startup work -------------------------
// Apply migrations at startup when enabled. Neon and other managed providers usually run
// migrations from the deployment pipeline instead, so this can be switched off.
if (builder.Configuration.GetValue("Database:AutoMigrate", true))
{
    await DatabaseInitializer.MigrateAsync(app.Services, app.Services.GetRequiredService<ILogger<Program>>());
}

// ------------------------- Pipeline -------------------------
// Behind a container or reverse proxy the scheme and client IP arrive in headers; without
// this, HTTPS redirection loops and rate limiting sees the proxy address.
app.UseForwardedHeaders(new ForwardedHeadersOptions
{
    ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto
});

app.UseMiddleware<ExceptionMiddleware>();

if (!app.Environment.IsDevelopment())
    app.UseHsts();

app.UseHttpsRedirection();

app.UseSerilogRequestLogging();

app.UseRateLimiter();

app.UseAuthentication();

app.UseAuthorization();

// Swagger is exposed in development, or anywhere Swagger:Enabled is set explicitly.
if (app.Environment.IsDevelopment() || builder.Configuration.GetValue("Swagger:Enabled", false))
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.MapControllers();

// Liveness answers without touching dependencies; readiness checks the database and the cache.
app.MapHealthChecks("/health/live", new HealthCheckOptions { Predicate = _ => false });
app.MapHealthChecks("/health/ready", new HealthCheckOptions { Predicate = check => check.Tags.Contains("ready") });

app.Run();

/// <summary>Exposed so integration tests can host the real pipeline with WebApplicationFactory.</summary>
public partial class Program;
