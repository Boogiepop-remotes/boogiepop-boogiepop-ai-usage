import { createContext } from 'react'
import type { UsageRow } from './usage'

export type UsageDataSource = 'bucket' | 'upload' | null

export type UsageDataState = {
  rows: UsageRow[]
  fileName: string | null
  source: UsageDataSource
  skippedCount: number
  missingColumns: string[]
  /** True while the default CSV is being fetched from the bucket on load. */
  loading: boolean
  /** Set if the bucket fetch failed — the upload control still works as a fallback. */
  autoLoadError: string | null
  loadFile: (file: File) => Promise<void>
}

export const UsageDataContext = createContext<UsageDataState | null>(null)
