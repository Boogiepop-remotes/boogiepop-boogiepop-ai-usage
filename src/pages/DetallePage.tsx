import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, Field, Input, SearchSelect, Section, Select, Skeleton, Stack, Table, Text } from '../ui'
import { PageHeader } from '../components/PageHeader'
import { UsageUpload } from '../components/UsageUpload'
import { useUsageData } from '../data/useUsageData'
import { formatInt, formatUsd, type UsageRow } from '../data/usage'

function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b))
}

const EMPTY_FILTERS = { equipo: '', proveedor: '', modelo: '', from: '', to: '', search: '' }
const PAGE_SIZE_OPTIONS = [10, 20]

type SortKey = 'fecha' | 'equipo' | 'proveedor' | 'modelo' | 'tokens' | 'requests' | 'costoUsd'
type Sort = { key: SortKey; dir: 'asc' | 'desc' }

export function DetallePage() {
  const { rows, fileName, loading } = useUsageData()
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0])
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<Sort | null>(null)

  const options = useMemo(
    () => ({
      equipo: uniqueSorted(rows.map((r) => r.equipo)),
      proveedor: uniqueSorted(rows.map((r) => r.proveedor)),
      modelo: uniqueSorted(rows.map((r) => r.modelo)),
    }),
    [rows],
  )

  const filteredRows = useMemo(() => {
    const search = filters.search.trim().toLowerCase()
    return rows.filter((r) => {
      if (filters.equipo && r.equipo !== filters.equipo) return false
      if (filters.proveedor && r.proveedor !== filters.proveedor) return false
      if (filters.modelo && r.modelo !== filters.modelo) return false
      if (filters.from && r.fecha < filters.from) return false
      if (filters.to && r.fecha > filters.to) return false
      if (search) {
        const haystack = `${r.equipo} ${r.proveedor} ${r.modelo}`.toLowerCase()
        if (!haystack.includes(search)) return false
      }
      return true
    })
  }, [rows, filters])

  const hasActiveFilters = Object.values(filters).some((v) => v !== '')

  const sortedRows = useMemo(() => {
    if (!sort) return filteredRows
    const { key, dir } = sort
    const factor = dir === 'asc' ? 1 : -1
    return [...filteredRows].sort((a, b) => {
      const av = a[key]
      const bv = b[key]
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * factor
      return String(av).localeCompare(String(bv)) * factor
    })
  }, [filteredRows, sort])

  const handleSort = (key: string) => {
    setSort((prev) => (prev?.key === key ? { key: key as SortKey, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key: key as SortKey, dir: 'asc' }))
  }

  // Volver a la página 1 cuando cambian los filtros, el orden o el tamaño de
  // página — si no, se puede quedar viendo una página que ya no tiene filas.
  // Ajuste durante el render (no un Effect): React recomienda este patrón
  // para derivar estado a partir de otro estado que cambió en este render.
  const filtersKey = `${JSON.stringify(filters)}|${pageSize}|${sort ? `${sort.key}-${sort.dir}` : ''}`
  const [prevFiltersKey, setPrevFiltersKey] = useState(filtersKey)
  if (filtersKey !== prevFiltersKey) {
    setPrevFiltersKey(filtersKey)
    setPage(1)
  }

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize))
  const currentPage = Math.min(filtersKey !== prevFiltersKey ? 1 : page, totalPages)
  const pageStart = (currentPage - 1) * pageSize
  const pageRows = sortedRows.slice(pageStart, pageStart + pageSize)

  const columns = [
    { header: 'Fecha', cell: (r: UsageRow) => r.fecha, sortKey: 'fecha' },
    { header: 'Equipo', cell: (r: UsageRow) => r.equipo, sortKey: 'equipo' },
    { header: 'Proveedor', cell: (r: UsageRow) => r.proveedor, sortKey: 'proveedor' },
    { header: 'Modelo', cell: (r: UsageRow) => r.modelo, sortKey: 'modelo' },
    { header: 'Tokens', cell: (r: UsageRow) => formatInt(r.tokens), align: 'right' as const, sortKey: 'tokens' },
    { header: 'Requests', cell: (r: UsageRow) => formatInt(r.requests), align: 'right' as const, sortKey: 'requests' },
    { header: 'Costo', cell: (r: UsageRow) => formatUsd(r.costoUsd), align: 'right' as const, sortKey: 'costoUsd' },
  ]

  return (
    <Stack gap="lg">
      <PageHeader title="Detalle de consumo" actions={<UsageUpload />} />

      {loading ? (
        <Card>
          <Skeleton lines={6} />
        </Card>
      ) : rows.length === 0 && fileName === null ? (
        <Table
          columns={columns}
          rows={[]}
          rowKey={() => ''}
          empty={
            <>
              Todavía no subiste ningún CSV. Volvé a <Link to="/" className="bp-inline-code">Resumen</Link> para subirlo.
            </>
          }
        />
      ) : rows.length === 0 ? (
        <Table
          columns={columns}
          rows={[]}
          rowKey={() => ''}
          empty="El archivo subido no tiene filas para el área a la que tenés acceso."
        />
      ) : (
        <>
          <Section
            title="Filtros"
            actions={
              hasActiveFilters ? (
                <Button type="button" variant="secondary" size="sm" onClick={() => setFilters(EMPTY_FILTERS)}>
                  Limpiar filtros
                </Button>
              ) : undefined
            }
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Field label="Equipo" htmlFor="filtro-equipo">
                <SearchSelect id="filtro-equipo" options={options.equipo} value={filters.equipo} onChange={(v) => setFilters((f) => ({ ...f, equipo: v }))} />
              </Field>
              <Field label="Proveedor" htmlFor="filtro-proveedor">
                <SearchSelect id="filtro-proveedor" options={options.proveedor} value={filters.proveedor} onChange={(v) => setFilters((f) => ({ ...f, proveedor: v }))} />
              </Field>
              <Field label="Modelo" htmlFor="filtro-modelo">
                <SearchSelect id="filtro-modelo" options={options.modelo} value={filters.modelo} onChange={(v) => setFilters((f) => ({ ...f, modelo: v }))} />
              </Field>
              <Field label="Desde" htmlFor="filtro-desde">
                <Input id="filtro-desde" type="date" value={filters.from} onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))} />
              </Field>
              <Field label="Hasta" htmlFor="filtro-hasta">
                <Input id="filtro-hasta" type="date" value={filters.to} onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))} />
              </Field>
            </div>
            <Input
              className="mt-4"
              placeholder="Buscar por equipo, proveedor o modelo…"
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            />
          </Section>

          <Table
            columns={columns}
            rows={pageRows}
            rowKey={(r) => r.id}
            empty="Ninguna fila coincide con los filtros actuales."
            sort={sort ?? undefined}
            onSort={handleSort}
          />

          {sortedRows.length > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Text muted className="text-sm">
                Mostrando {pageStart + 1}–{Math.min(pageStart + pageSize, sortedRows.length)} de{' '}
                {sortedRows.length}
              </Text>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Text as="span" muted className="text-sm">
                    Por página
                  </Text>
                  <Select
                    id="detalle-page-size"
                    aria-label="Registros por página"
                    className="w-20"
                    value={String(pageSize)}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    options={PAGE_SIZE_OPTIONS.map((n) => ({ value: String(n), label: String(n) }))}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage <= 1}
                  >
                    Anterior
                  </Button>
                  <Text muted className="text-sm">
                    Página {currentPage} de {totalPages}
                  </Text>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage >= totalPages}
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
        </>
      )}
    </Stack>
  )
}
