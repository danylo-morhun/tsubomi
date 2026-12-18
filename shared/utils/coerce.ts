// Content rows can arrive with numbers and booleans as strings (server-side SQLite),
// so content fields are coerced once before use.

export function toInt(value: unknown): number {
  const n = typeof value === 'number' ? value : Number.parseInt(String(value), 10)
  return Number.isFinite(n) ? n : 0
}

export function toBool(value: unknown): boolean {
  return value === true || value === 1 || value === '1' || value === 'true'
}
