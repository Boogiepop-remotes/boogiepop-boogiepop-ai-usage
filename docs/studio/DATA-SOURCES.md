# De dónde salen los datos (front)

Guía cuando el brief pide **API externa**, **Nest propio**, o **solo front** con datos
públicos. Evita reemplazar una capa existente por un patrón genérico del molde.

---

## 1. Tres fuentes posibles

| Fuente | Cuándo | Dónde en código | Env típica |
|--------|--------|-----------------|------------|
| **API pública** (REST Countries, Open-Meteo, etc.) | Brief dice “desde el browser”, “API pública”, sin backend | `src/data/*.ts` → `fetch` directo | ninguna de API propia |
| **Nest de la app** | Brief pide CRUD, persistencia, auth server-side | `src/data/*.ts` → `${VITE_API_BASE_URL}/api/…` | `VITE_API_BASE_URL` |
| **Estático / mock** | Solo demo sin red (raro; el brief lo dice) | `src/data/*.ts` constantes | — |

**Regla:** antes de iterate, **leé `src/data/` e imports**. Si ya hay helpers (`searchX`, `getYById`), **extendelos**. No introduzcas `/api/…` Nest si no hay Nest armado.

---

## 2. Orden al resolver conflictos

Si varias fuentes se contradicen:

1. Mensaje **actual** del turno
2. `docs/SPEC.md` / brief del usuario
3. **Código existente** (`src/data/*`, componentes ya usados)
4. `docs/PLAN.md` / `docs/DECISIONES.md`
5. `docs/studio/FRONTEND.md` (patrón genérico Nest)

`FRONTEND.md` §5 muestra `VITE_API_BASE_URL` porque muchas apps **sí** tienen Nest. Eso **no** obliga a borrar `countries.dev` si el brief pidió API pública.

---

## 3. Patrón `src/data/`

- Un módulo por dominio (`libros.ts`, `countries.ts`).
- Tipos exportados alineados con la respuesta real (probá con fetch o mirá contrato).
- Funciones async con estados de error claros (`throw` / `null` / `[]` según el caso).
- Las páginas importan desde acá — no `fetch` inline en JSX salvo prototipo mínimo.

---

## 4. CORS y preview

APIs públicas con CORS OK → fetch desde browser.

Si una API bloquea CORS y el brief **no** pidió Nest proxy → no inventes proxy: decí que hace falta backend o otra API.

---

## 5. Verificación

Antes de “Listo”:

- ¿El pedido nombra la fuente de datos? ¿El código usa **esa** fuente?
- ¿Compila **y** la pantalla muestra datos reales (no 404 silencioso)?
- ¿Un iterate no re-scaffoldeó `src/data/` entero perdiendo funciones que andaban?

Ver también: `docs/studio/PREVIEW-ENV.md`, `docs/studio/AUTH.md`.
