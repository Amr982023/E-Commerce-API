using E_commerce_Application.Options;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace E_commerce_Infrastructure.Repositories.JWT
{
    public static class JwtServiceRegisteration
    {
        public static IServiceCollection AddJwtServices(this IServiceCollection Services, IConfiguration Configuration, string Section)
        {
            Services.Configure<JwtOptions>(Configuration.GetSection(Section));

            // Validate once at startup so a missing or weak signing key cannot reach production.
            var jwtOptions = Configuration.GetSection(Section).Get<JwtOptions>() ?? new JwtOptions();
            jwtOptions.Validate();

            Services.AddAuthentication().AddJwtBearer(JwtBearerDefaults.AuthenticationScheme, options =>
            {
                options.SaveToken = true;
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidIssuer = jwtOptions.Issuer,
                    ValidateAudience = true,
                    ValidAudience = jwtOptions.Audience,
                    RequireExpirationTime = true,
                    IssuerSigningKey = new SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(jwtOptions.SigningKey)),
                    ValidateIssuerSigningKey = true,
                    ValidateLifetime = true,

                    ClockSkew = TimeSpan.Zero
                };
            });

            return Services;
        }
    }
}
