import { expect, signIn, test } from './fixtures'

test('the student hands in work, the mentor reviews it, the student sees the feedback', async ({ page, browser }) => {
  await signIn(page, 'student')
  await page.goto('/weeks/1/2')
  await page.getByRole('button', { name: 'Здати роботу' }).click()
  await page.getByLabel('Посилання').fill('docs.google.com/x')
  await page.getByRole('button', { name: 'Здати', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveText(/https:\/\//)
  await page.getByLabel('Посилання').fill('https://docs.google.com/document/d/abc')
  await page.getByRole('button', { name: 'Здати', exact: true }).click()
  await expect(page.getByText('На перевірці')).toBeVisible()

  const mentorContext = await browser.newContext()
  const mentor = await mentorContext.newPage()
  await signIn(mentor, 'mentor')
  await mentor.getByRole('link', { name: 'Переглянути роботу' }).click()
  await mentor.locator('label', { hasText: 'Треба доробити' }).click()
  await mentor.getByLabel('Відгук').fill('Додай рядок про акаунт.')
  await mentor.getByRole('button', { name: 'Зберегти рев’ю' }).click()
  await expect(mentor.getByRole('status')).toHaveText(/Збережено/)
  await mentorContext.close()

  await page.reload()
  await expect(page.getByText('Треба доробити')).toBeVisible()
  await expect(page.getByText('Додай рядок про акаунт.')).toBeVisible()
})
