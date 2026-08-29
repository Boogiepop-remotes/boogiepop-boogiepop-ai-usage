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

## 9. Referencias

- SDK: repo `boogiepop-auth-sdk` — `hasRole`, `hasAbility`, `useBoogiepopSession`.
- Seed: `spec-kit/vite-react-notes.md`, `AuthPlaceholder.tsx`.
- App Studio (maintainers): `boogiepop-app-studio/docs/studio/auth-y-roles.md`.
