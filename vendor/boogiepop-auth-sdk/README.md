# @boogiepop/auth-sdk

Session / roles SDK for Boogiepop apps.

- **Hub remotes:** prefer host bridge; no login UI required.
- **Standalone seeds (Vite / Expo):** `loginWithPassword` → `POST /api/auth/login`, then hydrate with `GET /api/auth/me`.
- **Nest:** validates Bearer via the same `/api/auth/me` (does not store passwords).

## Install

```bash
npm install @boogiepop/auth-sdk
```

## Core

```ts
import {
  loginWithPassword,
  logoutStandalone,
  resolveBoogiepopSession,
  hasRole,
  hasAbility,
} from '@boogiepop/auth-sdk'
```

## React

```ts
import { useBoogiepopAuth, useBoogiepopSession } from '@boogiepop/auth-sdk/react'

const { snapshot, login, logout, enabled } = useBoogiepopAuth({
  enabled: import.meta.env.VITE_AUTH_ENABLED === '1',
  apiBaseUrl: import.meta.env.VITE_BOOGIEPOP_API_URL,
})
```

## Environments

Point `apiBaseUrl` / `BOOGIEPOP_API_URL` at local, preview, or prod Boogiepop API.
The Claude Starter panel **Auth** tab writes these into each app's `.env` files.
