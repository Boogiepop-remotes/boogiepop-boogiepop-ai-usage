import { Text } from '../ui'
import { formatUsd, type Totals } from '../data/usage'

type Point = Totals & { key: string }

/** Vertical bar chart of costoUsd per time bucket — hand-rolled, no charting library (PLAN.md). */
export function TimeBarChart({ points }: { points: Point[] }) {
  if (points.length === 0) return null
  const max = Math.max(...points.map((p) => p.costoUsd), 1)

  return (
    <div className="flex items-end gap-1 overflow-x-auto pb-2" style={{ minHeight: '10rem' }}>
      {points.map((p) => (
        <div key={p.key} className="flex min-w-[2rem] flex-1 flex-col items-center gap-1" title={`${p.key}: ${formatUsd(p.costoUsd)}`}>
          <div
            className="w-full rounded-t bg-bp-accent"
            style={{ height: `${Math.max((p.costoUsd / max) * 8, 0.15)}rem` }}
          />
          <Text muted className="w-full truncate text-center text-[0.65rem]">
            {p.key}
          </Text>
        </div>
      ))}
    </div>
  )
}
