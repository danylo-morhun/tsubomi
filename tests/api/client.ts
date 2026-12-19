/* eslint-disable @typescript-eslint/no-explicit-any -- response bodies are checked by the tests' assertions, not by types */
import { inject } from 'vitest'
import { MENTOR, STUDENT } from '../support/test-db'

export interface Response<T = unknown> { status: number, body: T }

/** A signed-in (or anonymous) API client that keeps its session cookie. */
export class ApiClient {
  private cookie = ''
  private readonly baseURL = inject('baseURL')

  async request<T = any>(method: string, path: string, body?: unknown): Promise<Response<T>> {
    const res = await fetch(this.baseURL + path, {
      method,
      headers: { 'content-type': 'application/json', ...(this.cookie ? { cookie: this.cookie } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: 'manual',
    })
    const setCookie = res.headers.get('set-cookie')
    if (setCookie) this.cookie = setCookie.split(';')[0]!
    const text = await res.text()
    let parsed: unknown = text
    try {
      parsed = text ? JSON.parse(text) : null
    }
    catch { /* keep text */ }
    return { status: res.status, body: parsed as T }
  }

  get<T = any>(path: string) {
    return this.request<T>('GET', path)
  }

  post<T = any>(path: string, body: unknown) {
    return this.request<T>('POST', path, body)
  }

  put<T = any>(path: string, body: unknown) {
    return this.request<T>('PUT', path, body)
  }

  patch<T = any>(path: string, body: unknown) {
    return this.request<T>('PATCH', path, body)
  }

  delete<T = any>(path: string) {
    return this.request<T>('DELETE', path)
  }
}

export async function signIn(who: 'student' | 'mentor') {
  const client = new ApiClient()
  const { email, password } = who === 'student' ? STUDENT : MENTOR
  const res = await client.post('/api/auth/login', { email, password })
  if (res.status !== 200) throw new Error(`Login as ${who} failed: ${res.status}`)
  return client
}
