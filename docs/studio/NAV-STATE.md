# Estado de navegación (volver atrás, búsquedas, filtros)

Patrón genérico cuando el usuario pide **preservar búsqueda**, **volver del detalle**,
o **no perder filtros** al navegar con React Router (sin reload).

---

## Problema

`SearchPage` → `DetailPage` → «Volver» → si el listado vive solo en `useState` local,
al montar de nuevo `SearchPage` el estado se pierde.

---

## Método recomendado

1. **Identificá qué hay que persistir:** query, resultados crudos, flags (`searched`), filtros activos.
2. **Persistí en `sessionStorage`** (misma pestaña) o state global si la app ya lo tiene.
3. **Restaurá en `useEffect` al montar** la página de listado.
4. **Actualizá storage** cuando cambien query/resultados (no solo al submit).

Clave de storage: constante por feature (`country-search-state`, `libros-filtros`, …).

---

## Permisos + storage

Si filtrás filas por rol **después** del fetch:

- Guardá **`rawResults`** (sin filtrar), no la lista ya filtrada.
- Derivá la lista visible con `useMemo` cuando cambie `canViewAll` o el snapshot de auth.

Si guardás solo lo filtrado, al hidratar sesión con más permisos no reaparecen filas.

Ver `docs/studio/AUTH.md`.

---

## Anti-patrones

- `history.back()` como único «volver» — rompe deep links y refresh.
- Re-fetch obligatorio al volver — innecesario si ya tenés datos válidos en memoria/storage.
- Re-scaffold de toda la página para un bug de «volver» — parche mínimo en state/storage.
- Restaurar `sessionStorage` a ciegas: `setResults(stored.results)` sin `Array.isArray` — si el shape viejo no trae `results`, el render hace `.length` sobre `undefined` y la preview queda en blanco.

---

## Verificación

Flujo manual en preview:

1. Buscar / filtrar → ver resultados.
2. Abrir detalle → «Volver».
3. Input + resultados deben persistir (misma pestaña).

Si el pedido incluye permisos: repetir con y sin rol y confirmar re-filtrado al hidratar.
