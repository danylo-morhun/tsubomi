export type Role = 'STUDENT' | 'MENTOR'

export interface Viewer {
  id: string
  role: Role
}

/** Start page for each role. */
/** Where a signed-in user goes: a student who has not seen the intro goes there first. */
export function startPath(user: { role: Role, onboarded?: boolean }): string {
  return user.role === 'STUDENT' && user.onboarded === false ? '/welcome' : homePath(user.role)
}

export function homePath(role: Role): string {
  return role === 'MENTOR' ? '/mentor' : '/'
}

/** Student reads only her own data; mentor reads the student's data. */
export function canRead(viewer: Viewer, ownerId: string): boolean {
  return viewer.role === 'MENTOR' || viewer.id === ownerId
}

/** Student writes only her own data; mentor never writes student data directly. */
export function canWrite(viewer: Viewer, ownerId: string): boolean {
  return viewer.role === 'STUDENT' && viewer.id === ownerId
}

/** Only the mentor sets review status and review comment. */
export function canReview(viewer: Viewer): boolean {
  return viewer.role === 'MENTOR'
}

export type CheckSource = 'SELF' | 'AI' | 'MENTOR'

/**
 * Who a rubric tick is recorded for: the mentor always ticks as MENTOR;
 * the student ticks her own view (SELF) or what the AI said (AI), never as the mentor.
 */
export function checkSource(viewer: Viewer, requested?: 'SELF' | 'AI'): CheckSource {
  return viewer.role === 'MENTOR' ? 'MENTOR' : (requested ?? 'SELF')
}

/** Only the mentor records the weekly meeting. */
export function canRecordMeeting(viewer: Viewer): boolean {
  return viewer.role === 'MENTOR'
}

/** Pages only the mentor opens. */
export function isMentorPath(path: string): boolean {
  return path === '/mentor' || path.startsWith('/mentor/')
}

const PUBLIC_API = new Set(['/api/health', '/api/auth/login', '/api/_auth/session'])

/** Server paths that need a session: every API route except the public ones, and all content endpoints (the course is private). */
export function needsSession(path: string): boolean {
  if (path.startsWith('/__nuxt_content/')) return true
  return path.startsWith('/api/') && !PUBLIC_API.has(path)
}
