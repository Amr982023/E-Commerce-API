# Amr Store storefront

React + TypeScript + Vite + Tailwind front end for the E-Commerce API: a customer storefront
and a studio admin.

```bash
npm install
npm run dev        # http://localhost:5173, proxies /api to http://127.0.0.1:5080
npm run build
```

VITE_API_BASE_URL overrides the API origin (leave it empty to use the dev proxy).
VITE_STRIPE_PUBLISHABLE_KEY is only needed when the API runs a real Stripe gateway.

## Layout

```
src/api/        one module per API controller, all on the shared Axios instance (client.ts)
src/types/      the API DTOs, one file per area
src/lib/        formatting, order-status rules, idempotency keys, a small data hook
src/context/    auth, cart, toasts
src/components/ ui kit, layout, product, payment (components stay UI-only)
src/pages/      storefront/ and admin/
```

Components never call Axios directly; they go through the modules in src/api.
