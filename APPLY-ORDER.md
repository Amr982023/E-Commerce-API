# E-Commerce-API: production-ready patch series

Base commit: `71d4e51` ("Updates on Database Configuration", the January 2026 state).
Twelve patches, applied in numeric order. Each one builds on its own.

> **Note on patch 0001.** It deletes `ECommerceDB.bak` (a 6 MB SQL Server backup), so
> `git format-patch` embeds that binary and the file is ~29 MB. It is delivered separately
> from the rest of the series. If you would rather not apply it, do the same thing by hand:
>
> ```bash
> git rm -r --cached --quiet $(git ls-files | grep -E '(^|/)(bin|obj|\.vs)/')
> git rm --cached ECommerceDB.bak "E-commerce.api/Logs" -r
> rm -f ECommerceDB.bak && rm -rf "E-commerce.api/Logs"
> git add .gitignore && git commit -m "chore(repo): stop tracking build output and the backup"
> ```

## How to apply

```bash
git checkout -b production-hardening 71d4e51

git am patches/0001-*.patch
git am patches/0002-*.patch
git am patches/0003-*.patch
git am patches/0004-*.patch
git am patches/0005-*.patch
git am patches/0006-*.patch
git am patches/0007-*.patch
git am patches/0008-*.patch
git am patches/0009-*.patch
git am patches/0010-*.patch
git am patches/0011-*.patch
git am patches/0012-*.patch
```

Or all at once: `git am patches/*.patch`.
If a patch conflicts, `git am --abort` and apply them one at a time to see where.

`full-diff.patch` is the same change as a single diff, for reading in one pass.

## Order and what each patch does

| # | Patch | Why it must come here |
| --- | --- | --- |
| 0001 | Untrack bin/obj/.vs/Logs, drop ECommerceDB.bak, add .gitignore | Independent; shrinks the repo |
| 0002 | IEmailService out of IUnitOfWork, SMTP from configuration | Independent of the database work |
| 0003 | Connection string and JWT key out of appsettings, JWT fails fast | Before any deploy; independent |
| 0004 | SQL Server -> PostgreSQL, fresh migrations, seed data, UTC fixes | Must precede 0005/0006 (their migrations stack on this one) |
| 0005 | IPaymentGateway + Stripe + webhook, Payment tables | Needs 0004 for the Postgres provider |
| 0006 | Checkout, server-side pricing, atomic stock, idempotency, xmin | Needs 0004 (migration) and 0005 (payment intent) |
| 0007 | Redis cache abstraction for catalogue reads | Independent of 0005/0006; after 0004 for DI ordering |
| 0008 | Logging, health checks, validation shape, proxy headers | Touches Program.cs, so after the DI changes in 0004-0007 |
| 0009 | Account ownership, role escalation, password hashing | Independent; after 0003 |
| 0010 | Unit + integration test projects | Needs 0005-0008 to exist |
| 0011 | Postman collection | Needs the final routes from 0005/0006 |
| 0012 | README, order-lifecycle doc, docker-compose | Last |

## Prerequisites

- .NET 9 SDK
- `dotnet tool install --global dotnet-ef --version 9.*`
- PostgreSQL 14+ (Neon or `docker compose up -d postgres`)

## Secrets you must generate or replace

These values were published in the public repository and are compromised. None of them are
in the patched tree; you must supply new ones.

1. **JWT signing key** (`Jwt:SigningKey`). The old key
   (`kJ9@D2pLQw8rY#MZ!s4^E1X0A7cB6HnU`) signed every token ever issued by this API, so anyone
   who read the repo can mint valid tokens for any role. Generate a new one:
   `openssl rand -base64 48`. Every existing token becomes invalid, which is the point.
2. **Database password** (`sa` / `sa123456` in the old connection string). SQL Server is gone,
   but if that server is still running anywhere, change the password and check what it was
   exposed to.
3. **Gmail app password** (`ptujpywvixcutxur` was hardcoded in `EmailService` alongside
   `someoneegy2018@gmail.com`). Revoke it in the Google account's app passwords page. Anyone
   with it can send mail as that account.
4. **Stripe keys**: use `sk_test_...` / `whsec_...` for development, live keys in the secret
   store. Never in appsettings.
5. **Redis connection string** (Upstash): `rediss://default:<password>@<host>:<port>` works
   as-is; the code parses URL-style strings as well as `host:port,password=...`.

Set them with user-secrets locally and environment variables or a secret store in
deployment (see the README table).

## Verification performed

Executed in this environment against PostgreSQL 14:

- `dotnet build E-commerce.sln` - succeeds (0 errors) at the tip.
- `dotnet ef database update` - all three migrations apply cleanly to an empty database.
- API startup - migrations + seed run (`OrderStatuses=12`, `PaymentTypes=8`).
- `GET /health/live` and `/health/ready` - 200 Healthy.
- `GET /api/product/1` without a token - 401.
- `POST /api/payment/webhook` without a signature - 400 with a problem+json body.
- `POST /api/account/login` with wrong credentials - 401.
- `dotnet test tests/E-commerce.UnitTests` - 56 passed.
- `dotnet test tests/E-commerce.IntegrationTests` (against PostgreSQL) - 6 passed:
  health, auth, unsigned webhook, idempotent checkout (one order, stock reserved once),
  oversell protection (one 201 + one 409, stock 0), webhook confirmation + duplicate-event
  protection.

## Not verified here

- **Stripe against the real API.** No Stripe account or network access to Stripe from this
  environment. The gateway compiles and the flow is exercised end-to-end through a fake
  `IPaymentGateway`, but the first real `PaymentIntent` and the first real webhook signature
  must be tried in your Stripe test mode (`stripe listen --forward-to ...`).
- **Neon specifically.** Tested on PostgreSQL 14. Neon is PostgreSQL 16/17; the migrations use
  no version-specific features, but run `dotnet ef database update` against a Neon branch
  first. Neon needs `SSL Mode=Require` in the connection string.
- **Redis.** No Redis server here; the in-memory implementation is exercised by the tests and
  the Redis one compiles but was not run against Upstash. The `rediss://` URL parsing is
  covered by code review only.
- **Docker image build.** No Docker daemon here; `docker-compose.yml` (Postgres + Redis) was
  written but not started.
- **Postman collection execution.** Requests are derived from the controllers and the JSON
  parses, but they were not run through Postman/newman here.
