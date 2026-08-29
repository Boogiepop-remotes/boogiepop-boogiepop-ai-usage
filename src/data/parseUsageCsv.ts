import type { UsageRow } from './usage'

const EXPECTED_COLUMNS = ['fecha', 'equipo', 'proveedor', 'modelo', 'tokens', 'requests', 'costo_usd'] as const

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export type ParseResult = {
  rows: UsageRow[]
  skippedCount: number
  missingColumns: string[]
}

/** Splits one CSV line respecting double-quoted fields (so a quoted value can contain a comma). */
function splitLine(line: string): string[] {
  const cells: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        current += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      cells.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  cells.push(current)
  return cells
}

/**
 * Parses a CSV built around the resolved schema (fecha, equipo, proveedor, modelo, tokens,
 * requests, costo_usd). Header matching is case/whitespace-insensitive. A row that fails to parse
 * a required field (bad date, non-numeric metric) is skipped and counted, never silently dropped
 * without a trace and never a crash.
 */
export function parseUsageCsv(text: string): ParseResult {
  const lines = text.split(/\r\n|\n|\r/).filter((l) => l.trim().length > 0)
  if (lines.length === 0) return { rows: [], skippedCount: 0, missingColumns: [...EXPECTED_COLUMNS] }

  const header = splitLine(lines[0]).map((h) => h.trim().toLowerCase())
  const columnIndex = new Map<string, number>()
  for (const col of EXPECTED_COLUMNS) {
    const idx = header.indexOf(col)
    if (idx >= 0) columnIndex.set(col, idx)
  }
  const missingColumns = EXPECTED_COLUMNS.filter((c) => !columnIndex.has(c))
  if (missingColumns.length > 0) {
    return { rows: [], skippedCount: 0, missingColumns }
  }

  const rows: UsageRow[] = []
  let skippedCount = 0

  for (let i = 1; i < lines.length; i++) {
    const cells = splitLine(lines[i])
    const fecha = cells[columnIndex.get('fecha')!]?.trim() ?? ''
    const equipo = cells[columnIndex.get('equipo')!]?.trim() ?? ''
    const proveedor = cells[columnIndex.get('proveedor')!]?.trim() ?? ''
    const modelo = cells[columnIndex.get('modelo')!]?.trim() ?? ''
    const tokens = Number(cells[columnIndex.get('tokens')!])
    const requests = Number(cells[columnIndex.get('requests')!])
    const costoUsd = Number(cells[columnIndex.get('costo_usd')!])

    const valid =
      DATE_RE.test(fecha) &&
      equipo.length > 0 &&
      proveedor.length > 0 &&
      modelo.length > 0 &&
      Number.isFinite(tokens) &&
      Number.isFinite(requests) &&
      Number.isFinite(costoUsd)

    if (!valid) {
      skippedCount++
      continue
    }

    rows.push({ id: rows.length, fecha, equipo, proveedor, modelo, tokens, requests, costoUsd })
  }

  return { rows, skippedCount, missingColumns: [] }
}
