using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using E_commerce_Application.Dtos.AccountDTOs;
using E_commerce_Application.Interfaces.Security;
using E_commerce_Application.Options;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace E_commerce_Infrastructure.Repositories.JWT
{
    public class TokenGenerator : ITokenGenerator
    {
        private readonly JwtOptions _options;

        public TokenGenerator(IOptions<JwtOptions> options)
        {
            _options = options.Value;
            _options.Validate();
        }

        string GetRole(short role)
        {
            return role switch
            {
                1 => "Admin",
                2 => "Customer",
                3 => "Seller",
                4 => "Delivery",
                5 => "Support",
                _ => "Customer"
            };
        }

        public string GenerateToken(AccountDto account)
        {
            var TokenHandler = new JwtSecurityTokenHandler();

            var TokenDescriptor = new SecurityTokenDescriptor
            {
                Issuer = _options.Issuer,
                Audience = _options.Audience,
                Expires = DateTime.UtcNow.AddMinutes(_options.Lifetime),
                SigningCredentials = new SigningCredentials(
                    new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_options.SigningKey)),
                    SecurityAlgorithms.HmacSha256Signature),
                Subject = new ClaimsIdentity(new Claim[]
                {
                    new(ClaimTypes.NameIdentifier , account.Id.ToString()),
                    new(ClaimTypes.Name , account.UserName),
                    new(ClaimTypes.Role , GetRole(account.UserRole)),
                    new( "UserId" , account.UserId.ToString())
                })
            };

            var Token = TokenHandler.CreateToken(TokenDescriptor);
            var jwt = TokenHandler.WriteToken(Token);
            return jwt;
        }
    }
}
