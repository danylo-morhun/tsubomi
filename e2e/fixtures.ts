import { test as base, expect, type Page } from '@playwright/test'
import { MENTOR, resetTestDatabase, STUDENT, testDatabaseUrl } from '../tests/support/test-db'

// Every test starts from an empty course: only the two accounts exist.
export const test = base.extend<{ fresh: undefined }>({
  fresh: [async ({ baseURL: _baseURL }, use) => {
    await resetTestDatabase(testDatabaseUrl())
    await use(undefined)
  }, { auto: true }],
})

export { expect }

export async function signIn(page: Page, who: 'student' | 'mentor') {
  const { email, password } = who === 'student' ? STUDENT : MENTOR
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Пароль').fill(password)
  await page.getByRole('button', { name: 'Увійти' }).click()
  await expect(page).toHaveURL(who === 'student' ? '/' : '/mentor')
}
