// Content rows can arrive with numbers and booleans as strings (server-side SQLite),
// so content fields are coerced once before use.

export function toInt(value: unknown): number {
  const n = typeof value === 'number' ? value : Number.parseInt(String(value), 10)
  return Number.isFinite(n) ? n : 0
}

export function toBool(value: unknown): boolean {
  return value === true || value === 1 || value === '1' || value === 'true'
}

/** Arrays of content data may arrive as JSON text on the server. */
export function toList<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[]
  if (typeof value !== 'string') return []
  try {
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed) ? parsed as T[] : []
  }
  catch {
    return []
  }
}
