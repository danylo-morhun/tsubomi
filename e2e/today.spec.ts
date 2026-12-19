import { expect, signIn, test } from './fixtures'

test('today: copy the prompt, mark the day done, go on to the next day', async ({ page, browserName, context }) => {
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await signIn(page, 'student')

  const title = page.locator('h1').first()
  const first = await title.textContent()
  await page.getByRole('button', { name: 'Скопіювати промпт' }).click()
  await expect(page.getByText('Скопійовано')).toBeVisible()
  if (browserName === 'chromium') {
    const clip = await page.evaluate(() => navigator.clipboard.readText())
    expect(clip.length).toBeGreaterThan(100)
  }

  await page.getByRole('button', { name: 'Позначити як зроблено' }).click()
  await expect(page.getByRole('button', { name: 'Зроблено' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: /^Далі:/ }).click()
  await expect(title).not.toHaveText(first ?? '')

  await page.goto('/progress')
  await expect(page.getByText(/1 з 40 днів/)).toBeVisible()
})
