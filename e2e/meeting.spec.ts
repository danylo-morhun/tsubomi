import { expect, signIn, test } from './fixtures'

test('the mentor records a meeting with fixes, the student sees them first and hands in a final version', async ({ page, browser }) => {
  await signIn(page, 'student')
  const draft = await page.request.post('/api/submissions', {
    data: { dayId: 'w1-d2', url: 'https://docs.google.com/document/d/abc', checks: [{ criterionId: 'w1-r1', met: true }] },
  })
  expect(draft.status()).toBe(201)

  const mentorContext = await browser.newContext()
  const mentor = await mentorContext.newPage()
  await signIn(mentor, 'mentor')
  await mentor.goto('/mentor/weeks/1')
  await mentor.getByRole('checkbox', { name: 'Терміни вжито правильно' }).click()
  await mentor.getByRole('checkbox', { name: /^Виконано: Етапи/ }).click()
  await mentor.locator('label', { hasText: 'Доробити частину' }).click()
  await mentor.getByRole('group', { name: 'Що доробити' }).getByRole('checkbox', { name: /Незручність описано/ }).click()
  await mentor.getByLabel(/Нотатка для неї/).fill('Додай, що ти бачиш на екрані.')
  await mentor.getByRole('button', { name: 'Зберегти зустріч' }).click()
  await expect(mentor.getByRole('status')).toHaveText(/Зустріч збережено/)
  await mentorContext.close()

  await page.goto('/')
  await expect(page.locator('h1').first()).toHaveText('Правки після зустрічі')
  await expect(page.getByText(/Незручність описано/)).toBeVisible()
  await expect(page.getByText('Додай, що ти бачиш на екрані.')).toBeVisible()
  await page.getByRole('button', { name: 'Здати фінальну версію' }).click()
  await expect(page.getByLabel('Посилання')).toHaveValue('https://docs.google.com/document/d/abc')
  await page.getByRole('button', { name: 'Здати', exact: true }).click()
  await expect(page.locator('h1').first()).not.toHaveText('Правки після зустрічі')
})
