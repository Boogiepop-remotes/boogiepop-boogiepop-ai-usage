import { useContext, useMemo } from 'react'
import { useAppAuth } from '../auth/AuthGate'
import { filterRowsForRoles } from './usage'
import { UsageDataContext, type UsageDataState } from './usageDataContextBase'

/**
 * Rows are scoped by role here (not in the pages) so Resumen and Detalle — including Detalle's
 * "Equipo" filter options, derived from these same rows — stay in sync automatically. See
 * DECISIONS.md for the AI_ENGINEERING / AI_ALL rule.
 */
export function useUsageData(): UsageDataState {
  const ctx = useContext(UsageDataContext)
  if (!ctx) throw new Error('useUsageData must be used inside UsageDataProvider')
  const { snapshot } = useAppAuth()
  const roleNamesKey = snapshot.roles.map((r) => r.name).join(',')
  const rows = useMemo(
    () => filterRowsForRoles(ctx.rows, roleNamesKey ? roleNamesKey.split(',') : []),
    [ctx.rows, roleNamesKey],
  )
  return { ...ctx, rows }
}
