import { useRef } from 'react'
import { Button, Text } from '../ui'
import { useUsageData } from '../data/useUsageData'

const EXPECTED_HEADER = 'fecha, equipo, proveedor, modelo, tokens, requests, costo_usd'

/** Upload control shared by both screens: shows current file state and lets the user swap files. */
export function UsageUpload() {
  const { fileName, source, rows, skippedCount, missingColumns, loading, autoLoadError, loadFile } = useUsageData()
  const inputRef = useRef<HTMLInputElement>(null)

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) await loadFile(file)
    e.target.value = ''
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={handleChange}
      />
      <Button
        type="button"
        variant={fileName ? 'secondary' : 'primary'}
        disabled={loading}
        onClick={() => inputRef.current?.click()}
      >
        {fileName ? 'Cambiar archivo' : 'Subir CSV'}
      </Button>
      {loading ? (
        <Text muted className="text-sm">
          Cargando el CSV del bucket…
        </Text>
      ) : fileName ? (
        <Text muted className="text-sm">
          {fileName}
          {source === 'bucket' ? ' (desde el bucket)' : ''} · {rows.length} filas
          {skippedCount > 0 ? ` · ${skippedCount} filas ignoradas` : ''}
        </Text>
      ) : (
        <Text muted className="text-sm">
          Columnas esperadas: <span className="bp-inline-code">{EXPECTED_HEADER}</span>
        </Text>
      )}
      {autoLoadError && !fileName ? (
        <Text className="text-sm text-bp-error">
          {autoLoadError} — subí el archivo a mano.
        </Text>
      ) : null}
      {missingColumns.length > 0 ? (
        <Text className="text-sm text-bp-error">
          Faltan columnas: {missingColumns.join(', ')}
        </Text>
      ) : null}
    </div>
  )
}
