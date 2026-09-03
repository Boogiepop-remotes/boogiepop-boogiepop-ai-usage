# Auth, roles y permisos en el front

Guía para apps Vite en Boogiepop cuando el pedido menciona **roles**, **permisos**,
**filtrar por usuario**, `boogiepop-auth-sdk`, `useBoogiepopSession`, `hasAbility`,
`hasRole`, o un `APPLICATION_ID`.

No inventes auth propia ni shims locales. Seguí este doc.

---

## 1. Rol ≠ ability (error frecuente)

En Boogiepop hay **dos conceptos distintos**:

| Concepto | Dónde vive | Helper del SDK | Ejemplo |
|----------|------------|----------------|---------|
| **Rol de app** | `snapshot.roles[]` con `name`, `applicationId` | `hasRole(snapshot, 'owner', appId)` | Rol `VIEW_ALL` asignado al usuario en el hub |
| **Functional ability** | `role.abilities[]` o `snapshot.abilities[]` | `hasAbility(snapshot, 'edit_x', appId)` | Ability `edit_invoice` pegada a un rol |

`/api/auth/me` devuelve roles así:

```json
{
  "roles": [
    {
      "name": "VIEW_ALL",
      "type": "app",
      "applicationId": "…uuid de la app…",
      "abilities": []
    }
  ],
  "abilities": []
}
```

Si el usuario **asignó un rol** llamado `VIEW_ALL`, eso se chequea con **`hasRole`**, no con `hasAbility`.

`hasAbility(snapshot, 'VIEW_ALL', appId)` solo es true si existe una **ability** con ese nombre (directa o dentro de un rol). Un rol vacío de abilities → `hasAbility` **false** aunque el rol exista.

**Regla:** leé el pedido y `/me`. Si nombran un **rol**, usá `hasRole`. Si nombran una **ability** funcional, usá `hasAbility`. Cuando duden, soportá ambos:

```tsx
const canX =
  hasRole(snapshot, 'VIEW_ALL', APPLICATION_ID) ||
  hasRole(snapshot, 'VIEW_ALL') ||
  hasAbility(snapshot, 'VIEW_ALL', APPLICATION_ID) ||
  hasAbility(snapshot, 'VIEW_ALL')
```

`applicationId` en el tercer argumento filtra roles **de esa app**. Roles globales (`applicationId: null`) no matchean con appId — por eso el fallback sin appId.

---

## 2. Paquete real — prohibido el shim

Dependencia obligatoria:

```json
"boogiepop-auth-sdk": "^0.1.2"
```

Imports:

```tsx
import { useBoogiepopSession } from 'boogiepop-auth-sdk/react'
import { hasRole, hasAbility } from 'boogiepop-auth-sdk'
```

**Prohibido** crear `src/auth/sdk.ts` que devuelva `{ roles: [], token: null }` o `hasAbility → false` “porque no hay backend”. Eso rompe permisos aunque el usuario esté bien configurado en el hub.

Si `npm install` falla en el turno, **no** sustituir por un mock: instalá el paquete o reportá el error de build.

---

## 3. Sesión: cómo se resuelve

Orden en `resolveBoogiepopSession` (SDK):

1. **Host bridge** (`boogiepop_host/host-auth`) — app federada en el hub; roles vienen del host tras `/me`.
2. **Token** — query `?bpToken=`, luego `sessionStorage` / `localStorage` (`boogiepop:auth:token`).
3. **`GET {apiBaseUrl}/api/auth/me`** — hidrata `roles` y `abilities` reales.

En código:

```tsx
const AUTH_API = import.meta.env.VITE_API_BASE_URL?.trim() || undefined

export function SearchPage() {
  const { snapshot, isHydrating } = useBoogiepopSession({
    apiBaseUrl: AUTH_API,
  })
  // …
}
```

Sin `apiBaseUrl`, el SDK usa `window.location.origin`. En **preview de App Studio** (`localhost:8010/preview/…`) eso apunta al shell, no al backend Nest → roles quedan vacíos.

---

## 4. Env en preview de Studio

Archivo `.env.local` en la app (se bakea en el build):

```env
# Shell Studio :8010 — proxy Vite → backend :3000
VITE_API_BASE_URL=/boogiepop-api
```

En **hub / deploy**, la URL suele ser la del API real (ej. `https://api…` o la que linkee el bootstrap). No copies `/boogiepop-api` a producción.

El usuario logueado en Studio comparte token con el iframe del preview (mismo origen). El preview debe poder llamar `/me` con ese token.

---

## 5. Filtros en UI (patrón)

Cuando el permiso **oculta filas** ya traídas de una API pública:

1. Fetch completo (sin filtrar en la red).
2. Filtrar en memoria según `hasRole` / `hasAbility`.
3. Guardar **`rawResults`** (sin filtrar) si usás `sessionStorage` — si guardás ya filtrado, al hidratar la sesión no reaparecen filas ocultas antes.
4. Derivá la lista visible con `useMemo` cuando cambie `snapshot` o `canViewAll`.

La sesión hidrata **async**: no asumas permisos en el primer render. Re-filtrá cuando `canViewAll` cambie.

---

## 6. `APPLICATION_ID`

Si el brief trae un UUID de app del hub, dejalo como constante o `import.meta.env.VITE_APPLICATION_ID`. Usalo en `hasRole` / `hasAbility` con scope de app.

No inventes UUIDs. Si falta, preguntá o leé `docs/DECISIONES.md` / el pedido del usuario.

---

## 7. Cómo verificar (antes de decir “Listo”)

1. **Backend:** login + `/api/auth/me` — confirmar que el rol/ability que el usuario cree tener aparece en JSON.
2. **Front:** en preview, Network → `…/api/auth/me` con 200 y los mismos roles.
3. **UI:** caso con permiso y caso sin permiso (otro usuario o sin rol).

No cerrar el turno solo porque compiló.

---

## 8. Qué no mezclar

- **Workspace** (`admin`, `viewer` en `/me.workspaces`) ≠ rol de app. `hasWorkspace` es otro helper.
- **Front-only filter** no reemplaza autorización server-side; el brief puede pedirlo como prueba — documentalo, no inventes Nest salvo que lo pidan.
- **API de datos** (`src/data/*.ts`, API pública, etc.) es independiente de auth: no reemplaces una capa de datos existente por `VITE_API_BASE_URL/api/…` solo porque `FRONTEND.md` muestra el patrón Nest.

---

---

## 10. Cómo activar login (página de login Boogiepop)

**Pedido típico:** “agregá login”, “que pida usuario/contraseña”, “habilitá auth”, “solo
entran con cuenta Boogiepop”.

Auth **no se inventa** en la app (ni Clerk, ni Auth0, ni un JWT casero). Se **activa** desde el
panel claudeStarter (o el MCP del panel). Eso escribe envs, vende el SDK y, si faltan, crea la
página de login.

### 10.1 Activar (obligatorio primero)

1. Abrí la app en el panel → pestaña **Auth**.
2. **Enable auth**.
3. Ambientes (solo dos):
   - **preview** — Studio local **y** deploys preview. URL típica: `http://localhost:3000`
     (API Boogiepop local) o la URL de preview del API.
   - **prod** — solo producción (p.ej. `https://boogiepop.cloud`).
4. Elegí el ambiente activo → **Save & apply**.
5. Reiniciá Nest / Vite / Expo para que tomen el `.env`.

**MCP** (si el agente tiene `boogiepop-starter` y el panel corre en `:4701`):

```
starter_set_auth
  name: <slug>
  enabled: true
  activeEnv: preview   # o prod
  previewUrl: http://localhost:3000
  prodUrl: https://boogiepop.cloud   # opcional
```

### 10.2 Qué deja el panel

| Artefacto | Rol |
|-----------|-----|
| `VITE_AUTH_ENABLED=1` + `VITE_BOOGIEPOP_API_URL` | Front muestra login |
| Nest `BOOGIEPOP_API_URL` + `AUTH_ENABLED` | Guard valida Bearer vía `/api/auth/me` |
| `front/vendor/boogiepop-auth-sdk` | SDK (`useBoogiepopAuth`, `hasRole`, …) |
| `src/pages/LoginPage.tsx` (+ `login.css`) | UI canónica (panel la re-copia al activar) |
| `src/auth/AuthGate.tsx` | Si no hay sesión → LoginPage |
| `AppRoutes` envuelto en `<AuthGate>` | Cableado de rutas |

En **preview**, Nest suele quedar con `BOOGIEPOP_AUTH_OPTIONAL=1` (soft si el API está caído).
En **prod**, `AUTH_OPTIONAL=0` (estricto).

### 10.3 Login UI canónica (igual en todas las apps)

Al activar auth, el panel **siempre copia** desde el seed:

- `boogiepop-react-seed/src/pages/LoginPage.tsx`
- `boogiepop-react-seed/src/pages/login.css`
- `boogiepop-react-seed/src/auth/AuthGate.tsx` (activa el SDK + contexto)

Misma marca en todas las apps (teal `#2dd4bf`, Bricolage + IBM Plex). No inventes otro login
ni otro CSS por app al “agregar auth”. Si el usuario pide customizar el look, ahí sí se edita
`LoginPage` — hasta entonces, la versión del seed es la única.

### 10.3b SDK activo → usuario + roles

Con `VITE_AUTH_ENABLED=1`, `AuthGate` monta `useBoogiepopAuth`:

1. Login → guarda JWT.
2. SDK llama `GET /api/auth/me` → hidrata `snapshot.user`, `snapshot.roles`, `snapshot.abilities`.
3. Cualquier página bajo el gate lee la sesión con:

```tsx
import { useAppAuth } from '../auth/AuthGate'
import { hasRole } from '@boogiepop/auth-sdk'

const { snapshot, enabled } = useAppAuth()
const isOwner = enabled && hasRole(snapshot, 'owner', APPLICATION_ID)
```

Sin login habilitado no hay identidad: `useAppAuth().enabled === false` y los roles quedan vacíos.
El catálogo de Roles del panel solo aplica con Auth ON.

### 10.4 Después de activar

1. **`src/auth/AuthGate.tsx`** — no lo reemplaces por otro flujo.
2. Roles / permisos en UI → secciones 1–9 (`hasRole` / `hasAbility`).
3. Reiniciá Nest / Vite / Expo.

`AppRoutes` debe quedar envuelto en `<AuthGate>`.

### 10.5 Prohibido

- Inventar un segundo login o un provider externo.
- Solo poner `VITE_AUTH_ENABLED=1` sin AuthGate/LoginPage/SDK.
- Dejar un login naranja/ámbar u otro skin distinto al canónico del seed.
- Quitar `AuthGate` sin reemplazo equivalente con el SDK.
---

## 11. Referencias

- SDK: repo `boogiepop-auth-sdk` / `@boogiepop/auth-sdk` — `hasRole`, `hasAbility`, `useBoogiepopAuth`.
- Seed: `src/pages/LoginPage.tsx`, `src/auth/AuthGate.tsx`, `AuthPlaceholder.tsx`.
- Panel: Auth → Enable → Save & apply (ambientes **preview** | **prod**).
- MCP: `starter_get_auth` / `starter_set_auth`.
- App Studio (maintainers): `boogiepop-app-studio/docs/studio/auth-y-roles.md`.
