# Auth & roles (panel)

Managed by claudeStarter panel — do not invent a second auth stack.

## Runtime

- Auth enabled: **yes**
- Boogiepop API (`preview`): `http://localhost:3000`
- Application id for `hasRole(..., appId)`: `fef92bee-b633-4f54-a72d-4fad6f59fe28`
- JWT TTL (local): **12h** · storage **localStorage**
- JWT TTL (prod pref): **12h** · storage **localStorage**

## Front env

```env
VITE_AUTH_ENABLED=1
VITE_BOOGIEPOP_API_URL=http://localhost:3000
VITE_APPLICATION_ID=fef92bee-b633-4f54-a72d-4fad6f59fe28
VITE_AUTH_TOKEN_STORAGE=localStorage
VITE_AUTH_JWT_TTL_HOURS=12
```

## Session

Login → JWT → `GET /api/auth/me` → `snapshot.roles` / `snapshot.abilities`.
Use `useAppAuth()` from `src/auth/AuthGate.tsx` (login + session share one hook so post-login mounts app routes).
Helpers: `hasRole` / `hasAbility` from the SDK.

**TTL** is `JWT_EXPIRES_IN` on the Boogiepop API (local: panel writes `boogiepop-backend/.env`). Prod on `boogiepop.cloud` is platform-owned — preferred hours are stored for docs / your own API.
**Storage** is browser-only (`localStorage` survives close; `sessionStorage` dies with the tab).

## Role catalog

- **owner** (hub 10571455-b037-43ef-a12f-7b31c186206e)
- **staff** (hub 9b3fa2b5-03ea-436b-a96f-61dac0bd929f)
- **viewer** (hub 577b8710-3f66-4e9d-b8cf-845e9242a4a1)
- **AI_ADMIN** (hub 4a63e9ca-090a-4282-beee-3975f00b4241)
- **AI_ENGINEERING** (hub c9da0365-b46b-4f64-bbc1-91c16e47967a)
- **AI_PRODUCT** (hub 905d50c1-5ef3-4830-bb0e-667cfe104ed4)

## Users (panel)

- `admin@boogiepop-ai-usage.local.boogiepop` · roles: owner, AI_ADMIN, AI_ENGINEERING · admin
- `test_product@gmail.com` · roles: AI_PRODUCT

Updated: 2026-09-03T13:09:41.434Z
