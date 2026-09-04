# Auth & roles (panel)

Managed by claudeStarter panel — do not invent a second auth stack.

## Runtime

- Auth enabled: **yes**
- Boogiepop API (`prod`): `https://api.86.48.23.181.sslip.io`
- Application id for `hasRole(..., appId)`: `aebae1cf-de92-4c4e-9c45-5cbc2f4b8a03`
- JWT TTL (local): **12h** · storage **localStorage**
- JWT TTL (prod pref): **12h** · storage **localStorage**

## Front env

```env
VITE_AUTH_ENABLED=1
VITE_BOOGIEPOP_API_URL=https://api.86.48.23.181.sslip.io
VITE_APPLICATION_ID=aebae1cf-de92-4c4e-9c45-5cbc2f4b8a03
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


## Users (panel)

- `admin@boogiepop-ai-usage.local.boogiepop` · roles: owner, admin · admin

Updated: 2026-09-04T12:26:16.913Z
