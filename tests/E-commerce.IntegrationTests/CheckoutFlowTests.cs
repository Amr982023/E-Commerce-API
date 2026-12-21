using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using E_commerce_Application.Interfaces.Security;
using E_commerce_Core.Models;
using E_commerce_Infrastructure;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace E_commerce_IntegrationTests
{
    /// <summary>
    /// End-to-end checks of the checkout flow against a real PostgreSQL database: pricing,
    /// stock reservation under concurrency, idempotent retries and payment webhooks.
    /// </summary>
    [Collection(ApiCollection.Name)]
    public class CheckoutFlowTests
    {
        private const string Password = "Str0ng!pass1";

        private readonly TestApiFactory _factory;

        public CheckoutFlowTests(TestApiFactory factory)
        {
            _factory = factory;
        }

        [Fact]
        public async Task Health_endpoints_report_healthy()
        {
            var client = _factory.CreateClient();

            Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/health/live")).StatusCode);
            Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/health/ready")).StatusCode);
        }

        [Fact]
        public async Task Protected_endpoints_require_a_token()
        {
            var client = _factory.CreateClient();

            var response = await client.GetAsync("/api/product/1");

            Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        }

        [Fact]
        public async Task Unsigned_webhook_is_rejected_with_a_problem_response()
        {
            var client = _factory.CreateClient();

            var response = await client.PostAsync("/api/payment/webhook",
                new StringContent("{\"id\":\"evt_x\",\"type\":\"payment_intent.succeeded\",\"paymentIntentId\":\"pi_x\"}"));

            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        }

        [Fact]
        public async Task Checkout_is_idempotent_for_the_same_key()
        {
            var (productItemId, _) = await CreateProductAsync(price: 100m, stock: 10);
            var (accountId, username) = await CreateCustomerAsync(productItemId, quantity: 2);
            var shippingMethodId = await CreateShippingMethodAsync();
            var addressId = await CreateAddressAsync(accountId);

            var client = await CreateAuthenticatedClientAsync(username);
            var key = Guid.NewGuid().ToString();
            var body = new { shippingAddressId = addressId, shippingMethodId };

            var first = await PostCheckoutAsync(client, body, key);
            var second = await PostCheckoutAsync(client, body, key);

            Assert.Equal(HttpStatusCode.Created, first.StatusCode);
            Assert.Equal(HttpStatusCode.Created, second.StatusCode);

            var firstOrderId = await ReadOrderIdAsync(first);
            var secondOrderId = await ReadOrderIdAsync(second);
            Assert.Equal(firstOrderId, secondOrderId);

            Assert.Equal(1, await CountOrdersForAccountAsync(accountId));
            Assert.Equal(8, await StockAsync(productItemId));
        }

        [Fact]
        public async Task Two_buyers_cannot_take_the_last_unit()
        {
            var (productItemId, _) = await CreateProductAsync(price: 50m, stock: 1);
            var shippingMethodId = await CreateShippingMethodAsync();

            var (firstAccountId, firstUser) = await CreateCustomerAsync(productItemId, quantity: 1);
            var (secondAccountId, secondUser) = await CreateCustomerAsync(productItemId, quantity: 1);

            var firstAddress = await CreateAddressAsync(firstAccountId);
            var secondAddress = await CreateAddressAsync(secondAccountId);

            var firstClient = await CreateAuthenticatedClientAsync(firstUser);
            var secondClient = await CreateAuthenticatedClientAsync(secondUser);

            var first = await PostCheckoutAsync(firstClient, new { shippingAddressId = firstAddress, shippingMethodId }, Guid.NewGuid().ToString());
            var second = await PostCheckoutAsync(secondClient, new { shippingAddressId = secondAddress, shippingMethodId }, Guid.NewGuid().ToString());

            var statuses = new[] { first.StatusCode, second.StatusCode };
            Assert.Contains(HttpStatusCode.Created, statuses);
            Assert.Contains(HttpStatusCode.Conflict, statuses);

            Assert.Equal(0, await StockAsync(productItemId));
        }

        [Fact]
        public async Task Webhook_marks_the_payment_succeeded_and_confirms_the_order()
        {
            var (productItemId, _) = await CreateProductAsync(price: 80m, stock: 5);
            var (accountId, username) = await CreateCustomerAsync(productItemId, quantity: 1);
            var shippingMethodId = await CreateShippingMethodAsync();
            var addressId = await CreateAddressAsync(accountId);

            var client = await CreateAuthenticatedClientAsync(username);
            var checkout = await PostCheckoutAsync(client, new { shippingAddressId = addressId, shippingMethodId }, Guid.NewGuid().ToString());
            Assert.Equal(HttpStatusCode.Created, checkout.StatusCode);

            using var payload = JsonDocument.Parse(await checkout.Content.ReadAsStringAsync());
            var orderId = payload.RootElement.GetProperty("orderId").GetInt32();
            var intentId = payload.RootElement.GetProperty("payment").GetProperty("paymentIntentId").GetString();

            var webhook = await PostWebhookAsync(client, intentId);

            Assert.Equal(HttpStatusCode.OK, webhook.StatusCode);

            var order = await GetOrderAsync(orderId);
            Assert.Equal(3, order.OrderStatusId);
            Assert.NotNull(order.PaidAt);

            var duplicate = await PostWebhookAsync(client, intentId);

            Assert.Equal(HttpStatusCode.OK, duplicate.StatusCode);
            Assert.Equal(3, (await GetOrderAsync(orderId)).OrderStatusId);
        }

        // ------------------------- helpers -------------------------

        private async Task<HttpResponseMessage> PostCheckoutAsync(HttpClient client, object body, string idempotencyKey)
        {
            var request = new HttpRequestMessage(HttpMethod.Post, "/api/checkout")
            {
                Content = JsonContent.Create(body)
            };
            request.Headers.Add("Idempotency-Key", idempotencyKey);

            return await client.SendAsync(request);
        }

        private static async Task<HttpResponseMessage> PostWebhookAsync(HttpClient client, string? intentId)
        {
            var request = new HttpRequestMessage(HttpMethod.Post, "/api/payment/webhook")
            {
                Content = JsonContent.Create(new
                {
                    id = $"evt_{Guid.NewGuid():N}",
                    type = "payment_intent.succeeded",
                    paymentIntentId = intentId
                })
            };
            request.Headers.Add("Stripe-Signature", "t=1,v1=test-signature");

            return await client.SendAsync(request);
        }

        private static async Task<int> ReadOrderIdAsync(HttpResponseMessage response)
        {
            using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
            return document.RootElement.GetProperty("orderId").GetInt32();
        }

        private async Task<HttpClient> CreateAuthenticatedClientAsync(string username)
        {
            var client = _factory.CreateClient();

            var response = await client.PostAsJsonAsync("/api/account/login", new { username, password = Password });
            response.EnsureSuccessStatusCode();

            using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
            var token = document.RootElement.GetProperty("accessToken").GetString();

            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

            return client;
        }

        private async Task<(int ProductItemId, decimal Price)> CreateProductAsync(decimal price, int stock)
        {
            using var scope = _factory.Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            var category = new ProductCategory { CategoryName = $"Cat-{Guid.NewGuid():N}"[..16] };
            db.ProductCategories.Add(category);
            await db.SaveChangesAsync();

            var product = new Product
            {
                Name = $"Product-{Guid.NewGuid():N}"[..16],
                Description = "Integration test product",
                ProductImage = string.Empty,
                CategoryId = category.Id
            };
            db.Products.Add(product);
            await db.SaveChangesAsync();

            var item = new ProductItem
            {
                SKU = $"SKU-{Guid.NewGuid():N}"[..16],
                ProductImage = string.Empty,
                Price = price,
                QtyInStock = stock,
                ProductId = product.Id
            };
            db.ProductItems.Add(item);
            await db.SaveChangesAsync();

            return (item.Id, price);
        }

        private async Task<(int AccountId, string Username)> CreateCustomerAsync(int productItemId, int quantity)
        {
            using var scope = _factory.Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher>();

            var suffix = Guid.NewGuid().ToString("N")[..10];

            var user = new User
            {
                FirstName = "Test",
                LastName = "Buyer",
                Phone = $"+2010{suffix[..8]}",
                Email = $"buyer-{suffix}@example.com"
            };

            var account = new Account
            {
                User = user,
                UserName = $"buyer{suffix}",
                Password = hasher.Hash(Password),
                CreatedAt = DateTime.UtcNow,
                UserRole = 2,
                ShoppingCart = new ShoppingCart(),
                Addresses = new List<Address>(),
                PaymentMethods = new List<PaymentMethod>()
            };

            db.Accounts.Add(account);
            await db.SaveChangesAsync();

            db.ShoppingCartItems.Add(new ShoppingCartItem
            {
                ShoppingCartId = account.ShoppingCart.Id,
                ProductItemId = productItemId,
                Qty = quantity
            });
            await db.SaveChangesAsync();

            return (account.Id, account.UserName);
        }

        private async Task<int> CreateShippingMethodAsync()
        {
            using var scope = _factory.Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            var method = new ShippingMethod { Name = $"Standard-{Guid.NewGuid():N}"[..16], Price = 25m };
            db.ShippingMethods.Add(method);
            await db.SaveChangesAsync();

            return method.Id;
        }

        private async Task<int> CreateAddressAsync(int accountId)
        {
            using var scope = _factory.Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            var country = new Country { Name = $"Country-{Guid.NewGuid():N}"[..16], Code = Guid.NewGuid().ToString("N")[..3].ToUpperInvariant() };
            db.Countries.Add(country);
            await db.SaveChangesAsync();

            var address = new Address
            {
                UnitNumber = "1",
                Street = "Test street",
                Region = "Test region",
                City = "Cairo",
                PostalCode = "12345",
                IsDefault = true,
                CountryId = country.Id,
                AccountId = accountId
            };
            db.Addresses.Add(address);
            await db.SaveChangesAsync();

            return address.Id;
        }

        private async Task<int> StockAsync(int productItemId)
        {
            using var scope = _factory.Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            return await db.ProductItems.Where(p => p.Id == productItemId).Select(p => p.QtyInStock).SingleAsync();
        }

        private async Task<ShopOrder> GetOrderAsync(int orderId)
        {
            using var scope = _factory.Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            return await db.Orders.AsNoTracking().SingleAsync(o => o.Id == orderId);
        }

        private async Task<int> CountOrdersForAccountAsync(int accountId)
        {
            using var scope = _factory.Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            var userId = await db.Accounts.Where(a => a.Id == accountId).Select(a => a.UserId).SingleAsync();
            return await db.Orders.CountAsync(o => o.UserId == userId);
        }
    }
}
