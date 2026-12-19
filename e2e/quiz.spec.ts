import { expect, signIn, test } from './fixtures'

test('self-check: a test answer opens the explanation, an open answer is saved', async ({ page }) => {
  await signIn(page, 'student')
  await page.goto('/weeks/1')
  await page.getByRole('link', { name: 'Пройти самоперевірку' }).click()

  await page.getByRole('button', { name: /^Збирають вимоги/ }).click()
  await expect(page.getByText('Розбір').first()).toBeVisible()
  await expect(page.getByText('Твоя відповідь, правильно')).toBeVisible()

  const open = page.getByRole('textbox').first()
  await open.fill('Вимоги, дизайн, розробка, тестування, запуск.')
  await page.getByRole('button', { name: 'Зберегти відповідь' }).first().click()
  await expect(page.getByText('Збережено. Ментор побачить відповідь.')).toBeVisible()
  await expect(page.getByText(/2 з 6 відповідей/)).toBeVisible()
})
