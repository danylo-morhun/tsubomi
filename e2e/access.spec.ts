import { expect, signIn, test } from './fixtures'

test('a visitor without a session lands on the login page', async ({ page }) => {
  await page.goto('/weeks/1')
  await expect(page).toHaveURL('/login')
})

test('a wrong password shows an error next to the fields', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill('student@example.com')
  await page.getByLabel('Пароль').fill('wrong-password')
  await page.getByRole('button', { name: 'Увійти' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page).toHaveURL('/login')
})

test('the student cannot open mentor pages', async ({ page }) => {
  await signIn(page, 'student')
  await page.goto('/mentor')
  await expect(page).toHaveURL('/')
})
