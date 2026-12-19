import { expect, signIn, test } from './fixtures'

test('today: go through the steps, copy the prompt, close the day with a ticket, warm up on the next day', async ({ page, browserName, context }) => {
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await signIn(page, 'student')
  const title = page.locator('h1').first()
  await expect(title).toHaveText('Розібраний приклад')

  await page.getByRole('button', { name: 'Готово, далі' }).first().click()
  await expect(title).toHaveText('Першоджерело')
  await page.getByRole('button', { name: 'Готово, далі' }).click()
  await expect(title).toHaveText('Нова тема з ШІ')

  await page.getByRole('button', { name: 'Скопіювати для чату ШІ' }).click()
  await expect(page.getByText('Встав у новий чат ШІ й повернися сюди')).toBeVisible()
  if (browserName === 'chromium') {
    const clip = await page.evaluate(() => navigator.clipboard.readText())
    expect(clip.length).toBeGreaterThan(100)
  }
  await page.getByRole('button', { name: 'Готово, далі' }).click()

  await page.getByRole('button', { name: 'Записати й закрити заняття' }).click()
  await page.getByRole('button', { name: 'Зберегти й закрити заняття' }).click()
  await expect(page.getByRole('alert')).toHaveText(/речення/)
  await page.getByLabel(/Назви їх своїми словами/).fill('Вимоги, дизайн, розробка, тестування, запуск.')
  await page.getByRole('button', { name: 'Зберегти й закрити заняття' }).click()
  await expect(page.getByText('Заняття зроблено.')).toBeVisible()

  await page.getByRole('button', { name: /^Далі:/ }).click()
  await expect(title).toHaveText('Розминка')
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Показати відповідь' }).click()
    await page.getByRole('button', { name: 'Знала' }).click()
  }
  await expect(title).toHaveText('Критерії')
  await expect(page.getByRole('list', { name: 'Критерії документа тижня' })).toBeVisible()
})
