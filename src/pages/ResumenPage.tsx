import { useMemo, useState } from 'react'
import { Card, EmptyState, Grid, Section, Skeleton, Stack, Text, ToggleGroup } from '../ui'
import { PageHeader } from '../components/PageHeader'
import { BarBreakdown } from '../components/BarBreakdown'
import { TimeBarChart } from '../components/TimeBarChart'
import { UsageUpload } from '../components/UsageUpload'
import { useUsageData } from '../data/useUsageData'
import { formatInt, formatUsd, groupByField, groupByTime, sumTotals, type UsageBucket } from '../data/usage'

const BUCKET_OPTIONS = [
  { value: 'day' as UsageBucket, label: 'Día' },
  { value: 'week' as UsageBucket, label: 'Semana' },
  { value: 'month' as UsageBucket, label: 'Mes' },
]

export function ResumenPage() {
  const { rows, fileName, loading } = useUsageData()
  const [bucket, setBucket] = useState<UsageBucket>('day')

  const totals = useMemo(() => sumTotals(rows), [rows])
  const byEquipo = useMemo(() => groupByField(rows, 'equipo'), [rows])
  const byProveedor = useMemo(() => groupByField(rows, 'proveedor'), [rows])
  const byModelo = useMemo(() => groupByField(rows, 'modelo'), [rows])
  const overTime = useMemo(() => groupByTime(rows, bucket), [rows, bucket])
  const dateRange = useMemo(() => {
    if (rows.length === 0) return null
    const sorted = [...rows].map((r) => r.fecha).sort()
    return { from: sorted[0], to: sorted[sorted.length - 1] }
  }, [rows])

  return (
    <Stack gap="lg">
      <PageHeader title="Uso de IA por equipo" actions={<UsageUpload />} />

      {loading ? (
        <>
          <Grid cols={4} gap="md">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <Skeleton lines={2} />
              </Card>
            ))}
          </Grid>
          <Grid cols={3} gap="md">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <Skeleton lines={4} />
              </Card>
            ))}
          </Grid>
          <Card>
            <Skeleton lines={4} />
          </Card>
        </>
      ) : rows.length === 0 && fileName === null ? (
        <EmptyState
          title="Todavía no subiste ningún CSV"
          hint="Subí el archivo con las columnas fecha, equipo, proveedor, modelo, tokens, requests, costo_usd para ver el consumo."
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title="Sin datos para tu equipo"
          hint="El archivo subido no tiene filas para el área a la que tenés acceso."
        />
      ) : (
        <>
          <Grid cols={4} gap="md">
            <Card>
              <Text muted className="text-xs">Costo total</Text>
              <Text as="h2" className="text-2xl font-semibold">{formatUsd(totals.costoUsd)}</Text>
            </Card>
            <Card>
              <Text muted className="text-xs">Tokens</Text>
              <Text as="h2" className="text-2xl font-semibold">{formatInt(totals.tokens)}</Text>
            </Card>
            <Card>
              <Text muted className="text-xs">Requests</Text>
              <Text as="h2" className="text-2xl font-semibold">{formatInt(totals.requests)}</Text>
            </Card>
            <Card>
              <Text muted className="text-xs">Filas / Rango</Text>
              <Text as="h2" className="text-lg font-semibold">
                {rows.length}
              </Text>
              {dateRange ? (
                <Text muted className="text-xs">{dateRange.from} → {dateRange.to}</Text>
              ) : null}
            </Card>
          </Grid>

          <Grid cols={3} gap="md">
            <Card>
              <Section title="Por equipo">
                <BarBreakdown groups={byEquipo} />
              </Section>
            </Card>
            <Card>
              <Section title="Por proveedor">
                <BarBreakdown groups={byProveedor} />
              </Section>
            </Card>
            <Card>
              <Section title="Por modelo">
                <BarBreakdown groups={byModelo} />
              </Section>
            </Card>
          </Grid>

          <Card>
            <Section
              title="En el tiempo"
              actions={
                <ToggleGroup label="Granularidad" options={BUCKET_OPTIONS} value={bucket} onChange={setBucket} />
              }
            >
              <TimeBarChart points={overTime} />
            </Section>
          </Card>
        </>
      )}
    </Stack>
  )
}
