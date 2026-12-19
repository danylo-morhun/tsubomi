import { expect, signIn, test } from './fixtures'

test('self-check: a test answer opens the explanation', async ({ page }) => {
  await signIn(page, 'student')
  await page.goto('/weeks/1')
  await page.getByRole('link', { name: 'Пройти самоперевірку' }).click()

  await page.getByRole('button', { name: /^Збирають вимоги/ }).click()
  await expect(page.getByText('Розбір').first()).toBeVisible()
  await expect(page.getByText('Твоя відповідь, правильно')).toBeVisible()

  await expect(page.getByText(/1 з 4 відповідей/)).toBeVisible()
})
