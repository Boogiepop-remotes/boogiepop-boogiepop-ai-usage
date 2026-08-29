# App Studio — contrato Vite (codegen)

Instrucciones para el agente de **Boogiepop App Studio**. Prioridad sobre inventar patrones nuevos.

## Stack del preview

- React + TypeScript + **Vite** + **Tailwind CSS v4** (`@import 'tailwindcss'`).
- Router: en Studio suele usarse **HashRouter** (`#/ruta`). No asumas Next.js.
- UI con **clases Tailwind**. Evitá `style={{}}` para layout/colores (salvo charts).
- Tokens: `bg-background`, `text-foreground`, `text-muted`, `text-accent`, `bg-primary`, `bg-surface`, `border-border`, `text-label`, `font-display`, `font-sans`.
- Si existen `src/styles/theme.css` + `src/THEME.md`, son la **fuente de verdad visual**. No los borres ni hardcodees hex en JSX.

## Arquitectura de archivos

- `App.tsx` — rutas / layout. No vuelques toda la UI acá.
- `src/pages/*` — pantallas.
- `src/components/*` — UI reutilizable.
- `src/data/*` — mocks estáticos (reemplazá por fetch si hay API).
- Editá el archivo que **realmente se renderiza** (page o componente importado). No dejes Cards huérfanos.

## API Nest linkeada

- Base: `import.meta.env.VITE_API_BASE_URL` (sin slash final).
- Ejemplo: `GET ${import.meta.env.VITE_API_BASE_URL}/api/guests`
- Auth: `Authorization: Bearer <token>` si hay sesión Boogiepop; en local Nest puede aceptar sin token (`AUTH_OPTIONAL`).
- No inventes URLs ni datos estáticos si el backend ya expone el recurso.

## Marca en preview / copy

- Si hay `=== MARCA EN PREVIEW ===` o FOCO DE EDICIÓN, el cambio va **ahí** (ese string/nodo).
- “Cambiá el texto seleccionado por X” → reemplazá el texto marcado en el JSX.
- No digas “listo” si el string citado quedó igual.

## Aislamiento del Studio (HARD RULE)

El preview **no es** App Studio. Corre en **iframe** (`/preview/<slug>/`) o como
estático servido por el server. **Una app generada nunca puede romper el shell
del Studio** (chat, login, router en `:8010`).

### Qué puede hacer la app

- Leer/escribir solo en su árbol bajo `previews/<slug>/` (`app/`, build → `preview/`).
- Llamar APIs externas. Si fallan → error **dentro del iframe**, mensaje claro al
  usuario; el chat del Studio sigue usable.
- Usar `import.meta.env.VITE_*` del preview, no variables del shell.

### Prohibido (rompe el producto)

- Controlar o asumir `window.top`, el router del Studio, o el DOM fuera del iframe.
- `postMessage` al parent salvo contrato explícito del bridge de preview (no inventar).
- Escribir archivos fuera de `previews/<slug>/` durante codegen o build.
- **Dev / smokes:** `STUDIO_DATA_DIR` **dentro** de `boogiepop-app-studio/` (ej.
  `.studio-test-*`, `.qa-data`). El server persiste `conversations/*.json` ahí →
  Vite recarga el shell en **loop infinito**. Usar `~/.boogiepop-app-studio` o ruta
  absoluta **fuera** del repo del Studio.

### Si “se rompe” localhost:8010

No culpar al JSX del preview primero: revisar auth del shell, ubicación de
`STUDIO_DATA_DIR`, y `vite.config.ts` → `server.watch.ignored` (previews + datos).

## Qué no hacer

- No Next App Router, no Nest, no `class-validator`.
- No navbar de hub (la pone el host en MF).
- No borrar features existentes salvo pedido explícito.
- No sustituir un look editorial por blog genérico (hero centrado + cards blancas).
