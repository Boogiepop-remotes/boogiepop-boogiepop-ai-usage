# Variables de entorno en preview y deploy

Qué configura el build de Vite y cómo afecta auth, API y URLs.

---

## Variables frecuentes

| Variable | Uso |
|----------|-----|
| `VITE_API_BASE_URL` | Base del backend Nest **sin** `/api` al final. Front: `` `${API}/api/libros` `` |
| `VITE_APPLICATION_ID` | UUID de app en hub (permisos scoped) — opcional si el brief lo trae |
| `VITE_DEV_TOKEN` | Solo dev; token mock si no hay sesión real |
| `VITE_REMOTE_BASE` | Base path del remote en hub / deploy |

---

## Preview en App Studio (`localhost:8010`)

El iframe del preview comparte origen con el shell Studio.

| Problema | Causa | Fix |
|----------|-------|-----|
| `/me` falla, roles vacíos | SDK usa `window.location.origin` → `:8010` | `.env.local`: `VITE_API_BASE_URL=/boogiepop-api` |
| Login OK en shell, preview anónimo | Falta `apiBaseUrl` en `useBoogiepopSession` | Pasar `import.meta.env.VITE_API_BASE_URL` |

El shell proxea `/boogiepop-api` → backend `:3000` (ver `boogiepop-app-studio` `.env.local`).

**Template `.env.local` en la app (preview local):**

```env
VITE_API_BASE_URL=/boogiepop-api
```

Rebuild después de cambiar env (Vite bakea en build).

---

## Hub / Module Federation

- Sesión: host bridge `boogiepop_host/host-auth` + token + `/me`.
- `VITE_API_BASE_URL` = URL pública del API del deploy (no `/boogiepop-api`).

---

## Qué no hardcodear

- URLs de API en JSX.
- UUID de aplicación inventados — usar constante del brief o env.

---

## Verificación

Network en el iframe del preview:

- `GET …/api/auth/me` → 200 con roles esperados (si hay permisos).
- `GET …/api/<entidad>` → datos reales (si hay Nest).

Ver `docs/studio/AUTH.md`, `docs/studio/DATA-SOURCES.md`.
