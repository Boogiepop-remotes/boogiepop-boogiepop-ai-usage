import { useContext } from 'react'
import { UsageDataContext, type UsageDataState } from './usageDataContextBase'

export function useUsageData(): UsageDataState {
  const ctx = useContext(UsageDataContext)
  if (!ctx) throw new Error('useUsageData must be used inside UsageDataProvider')
  return ctx
}
