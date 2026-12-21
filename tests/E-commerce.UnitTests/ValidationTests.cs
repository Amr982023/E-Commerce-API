using E_commerce_Application.Validation;
using Xunit;

namespace E_commerce_UnitTests
{
    public class ValidationTests
    {
        [Theory]
        [InlineData("amr@example.com", true)]
        [InlineData("amr.elbehedy+ecom@mail.co.uk", true)]
        [InlineData("not-an-email", false)]
        [InlineData("", false)]
        public void Email_validation(string email, bool expected)
        {
            Assert.Equal(expected, clsValidation.ValidateEmail(email));
        }

        [Theory]
        [InlineData("+201068343401", true)]
        [InlineData("+20 106 834 3401", true)]
        // The validator requires an international (E.164) number, so a local leading zero fails.
        [InlineData("01068343401", false)]
        [InlineData("abc", false)]
        [InlineData("", false)]
        public void Phone_validation(string phone, bool expected)
        {
            Assert.Equal(expected, clsValidation.ValidatePhone(phone));
        }

        [Theory]
        [InlineData("Str0ng!pass", true)]
        [InlineData("weakpass", false)]
        [InlineData("NoDigits!", false)]
        [InlineData("nouppercase1!", false)]
        [InlineData("NOLOWERCASE1!", false)]
        [InlineData("NoSpecial1", false)]
        public void Password_complexity(string password, bool expected)
        {
            Assert.Equal(expected, clsValidation.ValidatePassword(password));
        }

        [Fact]
        public void Account_numbers_are_masked_to_the_last_four_digits()
        {
            Assert.Equal("**********3456", clsValidation.MaskAccountNumber("12345678903456"));
            Assert.Equal("123", clsValidation.MaskAccountNumber("123"));
            Assert.Equal(string.Empty, clsValidation.MaskAccountNumber(""));
        }
    }
}
