using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Security.Principal;
using System.Text;
using System.Threading.Tasks;
using E_commerce_Application.Dtos.AccountDTOs;
using E_commerce_Application.DTOs.AccountDTOs;
using E_commerce_Application.DTOs.AuthDTOs;
using E_commerce_Application.Interfaces.Security;
using E_commerce_Application.Interfaces.Services;
using E_commerce_Application.Validation;
using E_commerce_Core.Interfaces;
using E_commerce_Core.Repository_Interfaces;
using E_commerce_Core.Interfaces.Unit_Of_Work_Interface;
using E_commerce_Core.Models;

using Mapster;
using Microsoft.AspNetCore.Identity;

namespace E_commerce_Application.Services
{
    public class AccountService : IAccountService
    {
        private readonly IUnitOfWork _uow;
        private readonly ITokenGenerator _tokenGenerator;
        private readonly IPasswordHasher _PasswordHasher;
        private readonly IEmailService _emailService;

        public AccountService(IUnitOfWork uow, ITokenGenerator tokenService, IPasswordHasher PasswordHasher, IEmailService emailService)
        {
            _uow = uow;
            _tokenGenerator = tokenService;
            _PasswordHasher = PasswordHasher;
            _emailService = emailService;
        }

        // REGISTER
        /// <summary>Role value for a customer, matching the claim mapping in TokenGenerator.</summary>
        private const short CustomerRole = 2;

        public async Task<AccountDto> RegisterAsync(RegisterAccountDto model)
        {
            // validation checks
            if (await UsernameExistsAsync(model.UserName))
                throw new InvalidOperationException("Username already exists.");
            if (await _uow.Users.GetByPhoneAsync(model.Phone) != null)
                throw new InvalidOperationException("Phone already exists.");
            if (await _uow.Users.GetByEmailAsync(model.Email) != null)
                throw new InvalidOperationException("Email already exists.");
           if (!clsValidation.ValidatePassword(model.Password))
                throw new InvalidOperationException("Password does not meet complexity requirements.");
           if (!clsValidation.ValidateEmail(model.Email))
                throw new InvalidOperationException("Email format is invalid.");
            if (!clsValidation.ValidatePhone(model.Phone))
                throw new InvalidOperationException("Phone format is invalid.");

            // create user
            var user = new User
            {
                FirstName = model.FirstName,
                LastName = model.LastName,
                Phone = model.Phone,
                Email = model.Email
            };

            // create address 
            var address = new Address
            {
                UnitNumber = model.UnitNumber,
                City = model.City,
                Street = model.Street,
                Region = model.Region,
                PostalCode = model.PostalCode,
                IsDefault = model.IsAddressDefault,
                CountryId = model.CountryId
                
            };

            // create payment method 
            var paymentMethod = new PaymentMethod
            {
                PaymentTypeId = model.PaymentTypeId,
                AccountNumber = model.AccountNumber,
                Provider = model.Provider,
                ExpiryDate = model.ExpiryDate,
                IsDefault = model.IsPaymentMethodDefault              
            };

            // shopping cart
            var shoppingCart = new ShoppingCart
            { 
            };

            // hash password
            var hashedPassword = _PasswordHasher.Hash(model.Password);

            // create account and wire navigation properties
            var account = new Account
            {
                User = user,
                UserName = model.UserName,
                Password = hashedPassword,
                CreatedAt = DateTime.UtcNow,
                // Never taken from the request: a self-registered account is a customer.
                // Only an admin can change a role, through UpdateAccountAsync.
                UserRole = CustomerRole,
                ShoppingCart = shoppingCart,
                Addresses = new List<Address> { address },
                PaymentMethods = new List<PaymentMethod> { paymentMethod }
            };

            await _uow.Accounts.AddAsync(account);

            await _uow.CompleteAsync();

            await _emailService.SendMessageAsync(
                user.Email,
               $"Welcome to E-Commerce Platform \nHello {account.User.FullName},\n\nThank you for registering an account with us. We're excited to have you on board!\n\nBest regards,\nE-Commerce Team"
            );

            return account.Adapt<AccountDto>();
        }

        // AUTHENTICATE (LOGIN)
        public async Task<AuthResponseDto> AuthenticateAsync(string username, string password)
        {
            var account = await _uow.Accounts.AuthenticateAsync(username,password);
            if (account == null)
                return null;

            // Upgrade a hash created with older parameters, now that the password is verified.
            if (_PasswordHasher.NeedsRehash(account.Password))
            {
                account.Password = _PasswordHasher.Hash(password);
                _uow.Accounts.Update(account);
                await _uow.CompleteAsync();
            }

            await _emailService.SendMessageAsync(
                account.User.Email,
               $"Login Alert \nHello {account.User.FirstName},\n\nWe noticed a login to your account. If this was you, no further action is needed. If you did not log in, please reset your password immediately.\n\nBest regards,\nE-Commerce Team"
            );

            AccountDto accountDto = account.Adapt<AccountDto>(); 


            AuthResponseDto response = new AuthResponseDto
            {
                AccessToken = _tokenGenerator.GenerateToken(accountDto),
                Account = accountDto
            };

            return response;
        }

        // GET METHODS
        public async Task<AccountDto?> GetByIdAsync(int accountId)
        {
            var acc = await _uow.Accounts.GetByIdAsync(accountId);
            return acc == null ? null : acc.Adapt<AccountDto>();
        }

        public async Task<AccountDto?> GetByUsernameAsync(string username)
        {
            var acc = await _uow.Accounts.GetAccountByUsernameAsync(username);
            return acc == null ? null : acc.Adapt<AccountDto>();
        }

        public async Task<AccountWithDetailsDto> GetWithDetailsAsync(int accountId)
        {
            var acc = await _uow.Accounts.GetAccountWithDetailsAsync(accountId);
            if (acc == null)
                return null;
            
                var dto = acc.Adapt<AccountWithDetailsDto>();
                foreach (var pm in dto.PaymentMethods)
                {
                    pm.AccountNumber = clsValidation.MaskAccountNumber(pm.AccountNumber);
                }
            
            
            return dto;
        }

        public async Task<IEnumerable<AccountDto>> GetAllAsync()
        {
            var accounts = await _uow.Accounts.GetAllAsync();
            return accounts.Adapt<List<AccountDto>>();
        }

        public async Task<IEnumerable<AccountDto>> SearchAsync(string? username, string? email)
        {
            var results = await _uow.Accounts.FindAllAsync(
                acc =>
                    (string.IsNullOrEmpty(username) || acc.UserName.Contains(username)) &&
                    (string.IsNullOrEmpty(email) || acc.User.Email.Contains(email))
            );

            return results.Adapt<List<AccountDto>>();
        }

        // UPDATE ACCOUNT INFO
        public async Task<bool> UpdateAccountAsync(int accountId, UpdateAccountDto model, bool allowRoleChange = false)
        {
            var acc = await _uow.Accounts.GetByIdAsync(accountId);
            if (acc == null)
                return false;

            if (!string.IsNullOrEmpty(model.Email))
                acc.User.Email = model.Email;

            if (!string.IsNullOrEmpty(model.Phone))
                acc.User.Phone = model.Phone;

            if (model.UserRole.HasValue && allowRoleChange)
                acc.UserRole = model.UserRole.Value;

            _uow.Accounts.Update(acc);
            await _uow.CompleteAsync();
            return true;
        }

        // CHANGE PASSWORD   
        public async Task<bool> ChangePasswordAsync(int accountId, string oldPassword, string newPassword)
        {
            var Valid = clsValidation.ValidatePassword(newPassword);
            if (!Valid)
                throw new InvalidOperationException("New password does not meet complexity requirements.");

            var account = await _uow.Accounts.GetByIdAsync(accountId);
            if (account == null)
                return false;

            if (!_PasswordHasher.Verify(oldPassword, account.Password))
                return false;

            account.Password = _PasswordHasher.Hash(newPassword);

            _uow.Accounts.Update(account);
            await _uow.CompleteAsync();

           await _emailService.SendMessageAsync(
                account.User.Email,
                "Password Changed Your account password has been successfully changed."
            );

            return true;
        }
 
        // DELETE
        public async Task<bool> DeleteAccountAsync(int accountId)
        {
            var account = await _uow.Accounts.GetByIdAsync(accountId);
            if (account == null)
                return false;

            _uow.Accounts.Delete(account);
            await _uow.CompleteAsync();

            await _emailService.SendMessageAsync(
                account.User.Email,
                "Account Deleted \nYour account has been successfully deleted."
            );
            return true;
        }

        // VALIDATION
        public async Task<bool> UsernameExistsAsync(string username)
        {
            return (await _uow.Accounts.GetAccountByUsernameAsync(username)) != null;
        }
       
    }

}
