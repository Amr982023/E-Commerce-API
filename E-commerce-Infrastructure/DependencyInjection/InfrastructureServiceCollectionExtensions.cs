using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using E_commerce_Application.Interfaces.Security;
using E_commerce_Application.Idempotency;
using E_commerce_Application.Interfaces.Payments;
using E_commerce_Application.Options;
using E_commerce_Infrastructure.BackgroundServices;
using E_commerce_Infrastructure.Caching;
using E_commerce_Infrastructure.Idempotency;
using E_commerce_Infrastructure.Payments;
using E_commerce_Core.Interfaces;
using E_commerce_Core.Interfaces.Unit_Of_Work_Interface;
using E_commerce_Core.Repository_Interfaces;
using E_commerce_Infrastructure.Repositories;
using E_commerce_Infrastructure.Repositories.Generic;
using E_commerce_Infrastructure.Repositories.JWT;
using E_commerce_Infrastructure.Repositories.UOW;
using E_commerce_Infrastructure.Security;
using E_commerce_Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace E_commerce_Infrastructure.DependencyInjection
{
    public static class InfrastructureServiceCollectionExtensions
    {
        public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
        {
            // DbContext
            var connectionString = configuration.GetConnectionString("DefaultConnection");
            if (string.IsNullOrWhiteSpace(connectionString))
                throw new InvalidOperationException(
                    "ConnectionStrings:DefaultConnection is not configured. Set it with user-secrets "
                    + "for local development, or the ConnectionStrings__DefaultConnection environment variable in deployment.");

            services.AddDbContext<ApplicationDbContext>(options =>
                options.UseNpgsql(connectionString, npgsql =>
                {
                    npgsql.MigrationsAssembly(typeof(ApplicationDbContext).Assembly.GetName().Name);
                    npgsql.EnableRetryOnFailure(3);
                }));


            services.AddScoped<ITokenGenerator, TokenGenerator>();

            services.AddScoped<IPasswordHasher, PasswordHasher>();

            // Unit Of Work
            services.AddScoped<IUnitOfWork, UnitOfWork>();

            // Payment gateway. Swapping providers is a one-line change here plus a new
            // IPaymentGateway implementation; no service or controller changes.
            var paymentProvider = configuration.GetValue("Payments:Provider", "Stripe") ?? "Stripe";
            services.Configure<StripeOptions>(configuration.GetSection(StripeOptions.SectionName));
            switch (paymentProvider.Trim().ToLowerInvariant())
            {
                case "stripe":
                    services.AddScoped<IPaymentGateway, StripePaymentGateway>();
                    break;
                case "simulated":
                    // Local demos and the storefront's own end-to-end tests: no Stripe account,
                    // unsigned webhook payloads. Never use it where money is real.
                    services.AddScoped<IPaymentGateway, SimulatedPaymentGateway>();
                    break;
                default:
                    throw new InvalidOperationException(
                        $"Unknown payment provider '{paymentProvider}'. Supported values: Stripe, Simulated.");
            }

            // Catalogue caching (Redis when configured, in-memory otherwise)
            services.AddCatalogueCaching(configuration);

            // Idempotency store and background housekeeping
            services.AddScoped<IIdempotencyStore, IdempotencyStore>();
            services.AddHostedService<PendingOrderExpiryService>();

            // Email Service
            services.Configure<EmailOptions>(configuration.GetSection(EmailOptions.SectionName));
            services.AddScoped<IEmailService, EmailService>();
          
            return services;
        }

    }
}
