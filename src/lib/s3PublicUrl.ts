/**
 * Public S3 object URLs for this app (GetObject only — no AWS keys in the browser).
 * Bucket/prefix come from Vite env (panel Enable S3). Restart `npm run dev` after Enable.
 */
const bucket = String(import.meta.env.VITE_S3_BUCKET || '').trim()
const region = String(import.meta.env.VITE_AWS_REGION || 'us-east-1').trim()
const prefix = String(import.meta.env.VITE_S3_PREFIX || '').replace(/^\/+/, '')
const configuredBase = String(import.meta.env.VITE_S3_PUBLIC_BASE_URL || '').replace(/\/+$/, '')

export function s3PublicBaseUrl(): string {
  if (configuredBase) return configuredBase
  if (!bucket) return ''
  if (region === 'us-east-1') return `https://${bucket}.s3.amazonaws.com`
  return `https://${bucket}.s3.${region}.amazonaws.com`
}

/** Absolute HTTPS URL for a key relative to VITE_S3_PREFIX (or a full key under that prefix). */
export function s3PublicObjectUrl(relativeOrFullKey: string): string {
  const base = s3PublicBaseUrl()
  if (!base) {
    throw new Error('VITE_S3_BUCKET / VITE_S3_PUBLIC_BASE_URL not set — Enable S3 in the panel')
  }
  let key = String(relativeOrFullKey || '')
    .trim()
    .replace(/^\/+/, '')
  if (!key) throw new Error('S3 object key required')
  if (prefix && !key.startsWith(prefix)) key = `${prefix}${key}`
  return `${base}/${key}`
}
