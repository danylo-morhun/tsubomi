import { expect, signIn, test } from './fixtures'

test('portfolio and week page show the document stage and criteria, without percentages', async ({ page }) => {
  await signIn(page, 'student')
  await page.goto('/portfolio')
  await expect(page.getByText(/Тут збиратимуться твої 8 документів/)).toBeVisible()

  const draft = await page.request.post('/api/submissions', {
    data: { dayId: 'w1-d2', url: 'https://docs.google.com/document/d/abc', checks: [{ criterionId: 'w1-r1', met: true }] },
  })
  expect(draft.status()).toBe(201)
  await page.reload()
  await expect(page.getByText('Тиждень 1 · Чернетка')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Відкрити документ' })).toHaveAttribute('href', 'https://docs.google.com/document/d/abc')
  await expect(page.locator('body')).not.toContainText('%')

  await page.goto('/weeks/1')
  await expect(page.getByText('Документ тижня · Чернетка')).toBeVisible()
  await expect(page.getByText('Вона: виконано · ШІ: не оцінено')).toBeVisible()

  await page.goto('/progress')
  await expect(page).toHaveURL('/portfolio')
})
