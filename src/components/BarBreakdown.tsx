import { Text } from '../ui'
import { formatInt, formatUsd, type Totals } from '../data/usage'

type Group = Totals & { key: string }

/** Horizontal bars, one per group key found in the loaded file — keys are never a fixed list. */
export function BarBreakdown({ groups }: { groups: Group[] }) {
  if (groups.length === 0) return null
  const max = Math.max(...groups.map((g) => g.costoUsd), 1)

  return (
    <div className="flex flex-col gap-3">
      {groups.map((g) => (
        <div key={g.key} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2">
            <Text className="text-sm font-medium text-bp-body">{g.key}</Text>
            <Text muted className="text-xs">
              {formatUsd(g.costoUsd)} · {formatInt(g.tokens)} tokens · {formatInt(g.requests)} req
            </Text>
          </div>
          <div className="h-2 w-full rounded-full bg-bp-muted-bg">
            <div
              className="h-2 rounded-full bg-bp-primary"
              style={{ width: `${Math.max((g.costoUsd / max) * 100, 2)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
