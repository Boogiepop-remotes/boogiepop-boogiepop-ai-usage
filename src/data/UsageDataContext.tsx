import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { s3PublicBaseUrl, s3PublicObjectUrl } from '../lib/s3PublicUrl'
import { parseUsageCsv } from './parseUsageCsv'
import { UsageDataContext, type UsageDataSource } from './usageDataContextBase'
import type { UsageRow } from './usage'

/** Object key of the default CSV to auto-load from the bucket on startup, if S3 is configured. */
const DEFAULT_CSV_KEY = String(import.meta.env.VITE_DEFAULT_CSV_KEY || '').trim()

/**
 * In-memory only — no localStorage. One CSV per browser session, per PLAN.md.
 * On mount, tries to auto-load `VITE_DEFAULT_CSV_KEY` from the app's S3 bucket (see
 * `front/src/lib/s3PublicUrl.ts`, written by the panel's "Enable S3"); if that's not configured or
 * the fetch fails, the screen falls back to the manual upload control untouched.
 */
export function UsageDataProvider({ children }: { children: ReactNode }) {
  const [rows, setRows] = useState<UsageRow[]>([])
  const [fileName, setFileName] = useState<string | null>(null)
  const [source, setSource] = useState<UsageDataSource>(null)
  const [skippedCount, setSkippedCount] = useState(0)
  const [missingColumns, setMissingColumns] = useState<string[]>([])
  const [loading, setLoading] = useState(() => Boolean(DEFAULT_CSV_KEY && s3PublicBaseUrl()))
  const [autoLoadError, setAutoLoadError] = useState<string | null>(null)

  const loadFile = async (file: File) => {
    setAutoLoadError(null)
    const text = await file.text()
    const result = parseUsageCsv(text)
    setRows(result.rows)
    setSkippedCount(result.skippedCount)
    setMissingColumns(result.missingColumns)
    setFileName(file.name)
    setSource('upload')
  }

  useEffect(() => {
    if (!DEFAULT_CSV_KEY || !s3PublicBaseUrl()) return
    let cancelled = false
    fetch(s3PublicObjectUrl(DEFAULT_CSV_KEY))
      .then((res) => {
        if (!res.ok) throw new Error(`El bucket respondió ${res.status}`)
        return res.text()
      })
      .then((text) => {
        if (cancelled) return
        const result = parseUsageCsv(text)
        setRows(result.rows)
        setSkippedCount(result.skippedCount)
        setMissingColumns(result.missingColumns)
        setFileName(DEFAULT_CSV_KEY)
        setSource('bucket')
      })
      .catch((err) => {
        if (cancelled) return
        setAutoLoadError(err instanceof Error ? err.message : 'No se pudo cargar el CSV del bucket')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo(
    () => ({ rows, fileName, source, skippedCount, missingColumns, loading, autoLoadError, loadFile }),
    [rows, fileName, source, skippedCount, missingColumns, loading, autoLoadError],
  )

  return <UsageDataContext.Provider value={value}>{children}</UsageDataContext.Provider>
}
