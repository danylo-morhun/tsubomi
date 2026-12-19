import { describe, expect, it } from 'vitest'
import { canRead, canRecordMeeting, canReview, canWrite, checkSource, homePath, isMentorPath, startPath, needsSession, type Viewer } from '../shared/utils/access'

const student: Viewer = { id: 'student-1', role: 'STUDENT' }
const otherStudent: Viewer = { id: 'student-2', role: 'STUDENT' }
const mentor: Viewer = { id: 'mentor-1', role: 'MENTOR' }

describe('access rules', () => {
  it('student reads and writes only her own data', () => {
    expect(canRead(student, 'student-1')).toBe(true)
    expect(canWrite(student, 'student-1')).toBe(true)
    expect(canRead(otherStudent, 'student-1')).toBe(false)
    expect(canWrite(otherStudent, 'student-1')).toBe(false)
  })

  it('mentor reads student data but does not write it', () => {
    expect(canRead(mentor, 'student-1')).toBe(true)
    expect(canWrite(mentor, 'student-1')).toBe(false)
  })

  it('only the mentor reviews', () => {
    expect(canReview(mentor)).toBe(true)
    expect(canReview(student)).toBe(false)
  })

  it('records rubric ticks for the right person', () => {
    expect(checkSource(mentor, 'SELF')).toBe('MENTOR')
    expect(checkSource(student)).toBe('SELF')
    expect(checkSource(student, 'AI')).toBe('AI')
  })

  it('only the mentor records the meeting', () => {
    expect(canRecordMeeting(mentor)).toBe(true)
    expect(canRecordMeeting(student)).toBe(false)
  })

  it('sends each role to its start page', () => {
    expect(homePath('STUDENT')).toBe('/')
    expect(homePath('MENTOR')).toBe('/mentor')
    expect(startPath({ role: 'STUDENT', onboarded: false })).toBe('/welcome')
    expect(startPath({ role: 'STUDENT', onboarded: true })).toBe('/')
    expect(startPath({ role: 'STUDENT' })).toBe('/')
    expect(startPath({ role: 'MENTOR', onboarded: false })).toBe('/mentor')
  })

  it('detects mentor pages', () => {
    expect(isMentorPath('/mentor')).toBe(true)
    expect(isMentorPath('/mentor/submissions/abc')).toBe(true)
    expect(isMentorPath('/mentorship')).toBe(false)
    expect(isMentorPath('/')).toBe(false)
  })

  it('closes every API route except the public ones, and all content endpoints', () => {
    for (const open of ['/api/health', '/api/auth/login', '/api/_auth/session', '/login', '/weeks/1', '/sw.js']) {
      expect(needsSession(open), open).toBe(false)
    }
    for (const closed of ['/api/progress', '/api/auth/logout', '/__nuxt_content/days/sql_dump.txt', '/__nuxt_content/weeks/query']) {
      expect(needsSession(closed), closed).toBe(true)
    }
  })
})
