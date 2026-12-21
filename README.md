# E-Commerce API

ASP.NET Core 9 e-commerce backend on Clean/Onion architecture: four projects
(Domain, Application, Infrastructure, API), PostgreSQL through EF Core, JWT
authentication with permission policies, Stripe payments behind a provider
abstraction, Redis caching for catalogue reads, and xUnit unit + integration tests.

## Projects

```
E-commerce-Core            Domain: entities, enums, repository and unit-of-work interfaces, lifecycle rules
E-commerce-Application     Use cases: services, DTOs, pricing, payment and cache abstractions, validation
E-commerce-Infrastructure  EF Core (Npgsql), repositories, unit of work, Stripe gateway, Redis cache, JWT, hashing
E-commerce.api             Controllers, middleware, filters, health checks, DI composition
tests/E-commerce.UnitTests          Domain and application logic, no I/O
tests/E-commerce.IntegrationTests   Real pipeline + real PostgreSQL, fake payment gateway
postman/                            Manual API collection and environment
docs/order-lifecycle.md             Business rules for checkout, stock, payment and order states
```

## Configuration and secrets

Nothing sensitive is stored in the repository. Supply these at run time:

| Setting | How |
| --- | --- |
| `ConnectionStrings:DefaultConnection` | user-secrets locally, `ConnectionStrings__DefaultConnection` in deployment |
| `Jwt:SigningKey` | user-secrets locally, secret store in deployment |
| `Payments:Stripe:SecretKey`, `Payments:Stripe:WebhookSecret` | secret store; test keys are fine locally |
| `Caching:RedisConnectionString` | optional; empty means the in-process cache is used |
| `Email:Host`, `Email:FromAddress`, `Email:UserName`, `Email:Password` | optional; without them email sends are logged and skipped |

```bash
dotnet user-secrets init --project E-commerce.api
dotnet user-secrets set "Jwt:SigningKey" "$(openssl rand -base64 48)" --project E-commerce.api
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=...;Database=...;Username=...;Password=..." --project E-commerce.api
dotnet user-secrets set "Payments:Stripe:SecretKey" "sk_test_..." --project E-commerce.api
dotnet user-secrets set "Payments:Stripe:WebhookSecret" "whsec_..." --project E-commerce.api
```

The API refuses to start when `Jwt:SigningKey` is missing or shorter than 32 bytes.

## Run locally

```bash
docker compose up -d          # PostgreSQL 16 + Redis 7
dotnet run --project E-commerce.api
```

Migrations run at startup while `Database:AutoMigrate` is true (default). On Neon,
set it to false and run `dotnet ef database update` from the deployment pipeline.

Health: `/health/live` (process only), `/health/ready` (database + cache).
Swagger: only in Development, or where `Swagger:Enabled` is true.

## Database

PostgreSQL via Npgsql. Migrations live in `E-commerce-Infrastructure/Migrations`:

- `InitialCreate` - full schema plus reference data (12 order statuses, 8 payment types).
- `AddPayments` - payments and processed webhook events.
- `CheckoutPricingAndIdempotency` - order money breakdown, promotion codes, idempotency keys,
  `xmin` concurrency tokens.

```bash
dotnet ef migrations add <Name> --project E-commerce-Infrastructure --startup-project E-commerce.api -o Migrations
dotnet ef database update --project E-commerce-Infrastructure --startup-project E-commerce.api
```

## Payments

`IPaymentGateway` (Application) with `StripePaymentGateway` (Infrastructure) as the only
implementation. `Payments:Provider` picks the registered gateway; adding Paymob means a new
implementation and a case in `AddInfrastructure`, with no change to services or controllers.

- `POST /api/checkout` - prices the cart, reserves stock, creates the order and the intent.
- `POST /api/payment/orders/{id}/intent` - intent for an existing order.
- `POST /api/payment/webhook` - Stripe webhook; signature verified, events deduplicated.

Checkout and payment-intent endpoints require an `Idempotency-Key` header.

Webhook locally:

```bash
stripe listen --forward-to https://localhost:7001/api/payment/webhook
```

## Caching

Catalogue reads (product by id/details, products by category, category tree, variations and
their options) are cached for `Caching:DefaultTtlSeconds` (default 300). Writes invalidate the
product and variation prefixes. Carts, orders and payments are never cached. Without
`Caching:RedisConnectionString` the in-process cache is used, so development needs no Redis.

## Tests

```bash
docker compose up -d postgres
docker exec -it <postgres-container> createdb -U postgres ecommerce_it
export TEST_POSTGRES_CONNECTION="Host=localhost;Port=5432;Database=ecommerce_it;Username=postgres;Password=postgres"
dotnet test
```

Unit tests need nothing external. Integration tests host the real pipeline with
`WebApplicationFactory` against PostgreSQL and replace `IPaymentGateway` with a fake, so no
payment provider is called.

## API areas

Account, Product, ProductItem, ProductCategory, Variation, VariationOption, ShoppingCart,
ShoppingCartItem, Checkout, Payment, ShopOrder, OrderLine, OrderStatus, ShippingMethod,
PaymentMethod, PaymentType, Promotion, PromotionCategory, Address, Country, UserReview.
