export type UsageRow = {
  id: number
  fecha: string
  equipo: string
  proveedor: string
  modelo: string
  tokens: number
  requests: number
  costoUsd: number
}

export type UsageBucket = 'day' | 'week' | 'month'

/**
 * `equipo` values each scoped role is restricted to, matched case/accent-insensitively (the CSV's
 * own spelling of "Ingenieria"/"Producto" isn't fixed — see DECISIONS.md). A role with no entry
 * here is unrestricted. Add an entry to scope a new role to an area.
 */
const ROLE_EQUIPO_SCOPES: Record<string, Set<string>> = {
  AI_ENGINEERING: new Set(['ingenieria']),
  AI_PRODUCT: new Set(['producto']),
}

const DIACRITICS_RANGE = new RegExp('[̀-ͯ]', 'g')

function normalizeEquipoName(value: string): string {
  return value.normalize('NFD').replace(DIACRITICS_RANGE, '').trim().toLowerCase()
}

/**
 * Row-level visibility by role: AI_ALL always sees every row. Otherwise, the union of every
 * ROLE_EQUIPO_SCOPES role the user holds restricts which equipo values are visible; a user holding
 * none of the scoped roles (staff/viewer/AI_ADMIN/no roles) stays unrestricted. See DECISIONS.md.
 */
export function filterRowsForRoles(rows: UsageRow[], roleNames: string[]): UsageRow[] {
  if (roleNames.includes('AI_ALL')) return rows
  const scopedRoles = roleNames.filter((name) => ROLE_EQUIPO_SCOPES[name])
  if (scopedRoles.length === 0) return rows
  const allowedEquipo = new Set(scopedRoles.flatMap((name) => [...ROLE_EQUIPO_SCOPES[name]]))
  return rows.filter((r) => allowedEquipo.has(normalizeEquipoName(r.equipo)))
}

export type Totals = {
  costoUsd: number
  tokens: number
  requests: number
}

export function sumTotals(rows: UsageRow[]): Totals {
  return rows.reduce(
    (acc, r) => ({
      costoUsd: acc.costoUsd + r.costoUsd,
      tokens: acc.tokens + r.tokens,
      requests: acc.requests + r.requests,
    }),
    { costoUsd: 0, tokens: 0, requests: 0 },
  )
}

/** Groups rows by a field's value, summing costoUsd/tokens/requests per group. Group keys come from the data — never a fixed list. */
export function groupByField(rows: UsageRow[], field: 'equipo' | 'proveedor' | 'modelo') {
  const byKey = new Map<string, Totals>()
  for (const row of rows) {
    const key = row[field]
    const prev = byKey.get(key) ?? { costoUsd: 0, tokens: 0, requests: 0 }
    byKey.set(key, {
      costoUsd: prev.costoUsd + row.costoUsd,
      tokens: prev.tokens + row.tokens,
      requests: prev.requests + row.requests,
    })
  }
  return Array.from(byKey.entries())
    .map(([key, totals]) => ({ key, ...totals }))
    .sort((a, b) => b.costoUsd - a.costoUsd)
}

function bucketKey(fecha: string, bucket: UsageBucket): string {
  const d = new Date(`${fecha}T00:00:00`)
  if (bucket === 'day') return fecha
  if (bucket === 'month') return fecha.slice(0, 7)
  const day = new Date(d)
  const weekday = (day.getDay() + 6) % 7 // Monday = 0
  day.setDate(day.getDate() - weekday)
  return day.toISOString().slice(0, 10)
}

/** Regroups already-parsed rows by day/week/month — no re-parse of the file. */
export function groupByTime(rows: UsageRow[], bucket: UsageBucket) {
  const byKey = new Map<string, Totals>()
  for (const row of rows) {
    const key = bucketKey(row.fecha, bucket)
    const prev = byKey.get(key) ?? { costoUsd: 0, tokens: 0, requests: 0 }
    byKey.set(key, {
      costoUsd: prev.costoUsd + row.costoUsd,
      tokens: prev.tokens + row.tokens,
      requests: prev.requests + row.requests,
    })
  }
  return Array.from(byKey.entries())
    .map(([key, totals]) => ({ key, ...totals }))
    .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
}

export function formatUsd(value: number): string {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value)
}

export function formatInt(value: number): string {
  return new Intl.NumberFormat('es-AR').format(Math.round(value))
}
