import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, Field, Input, SearchSelect, Section, Skeleton, Stack, Table } from '../ui'
import { PageHeader } from '../components/PageHeader'
import { UsageUpload } from '../components/UsageUpload'
import { useUsageData } from '../data/useUsageData'
import { formatInt, formatUsd, type UsageRow } from '../data/usage'

function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b))
}

const EMPTY_FILTERS = { equipo: '', proveedor: '', modelo: '', from: '', to: '', search: '' }

export function DetallePage() {
  const { rows, loading } = useUsageData()
  const [filters, setFilters] = useState(EMPTY_FILTERS)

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

  const columns = [
    { header: 'Fecha', cell: (r: UsageRow) => r.fecha, sortKey: 'fecha' },
    { header: 'Equipo', cell: (r: UsageRow) => r.equipo, sortKey: 'equipo' },
    { header: 'Proveedor', cell: (r: UsageRow) => r.proveedor, sortKey: 'proveedor' },
    { header: 'Modelo', cell: (r: UsageRow) => r.modelo, sortKey: 'modelo' },
    { header: 'Tokens', cell: (r: UsageRow) => formatInt(r.tokens), align: 'right' as const },
    { header: 'Requests', cell: (r: UsageRow) => formatInt(r.requests), align: 'right' as const },
    { header: 'Costo', cell: (r: UsageRow) => formatUsd(r.costoUsd), align: 'right' as const },
  ]

  return (
    <Stack gap="lg">
      <PageHeader title="Detalle de consumo" actions={<UsageUpload />} />

      {loading ? (
        <Card>
          <Skeleton lines={6} />
        </Card>
      ) : rows.length === 0 ? (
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
            rows={filteredRows}
            rowKey={(r) => r.id}
            empty="Ninguna fila coincide con los filtros actuales."
          />
        </>
      )}
    </Stack>
  )
}
