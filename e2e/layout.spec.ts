import { expect, signIn, test } from './fixtures'

test('desktop: a step\'s example sits beside the steps; on the phone it sits under the lobe', async ({ page, isMobile }) => {
  await signIn(page, 'student')
  await page.goto('/weeks/1/1')
  const example = page.getByRole('region', { name: 'Приклад' })
  const steps = page.getByRole('heading', { name: 'Кроки заняття' })
  const exampleBox = (await example.boundingBox())!
  const stepsBox = (await steps.boundingBox())!

  if (isMobile) {
    expect(exampleBox.y).toBeLessThan(stepsBox.y)
  }
  else {
    expect(exampleBox.x).toBeGreaterThan(stepsBox.x + 300)
    await expect(page.getByText('праворуч', { exact: true })).toBeVisible()
  }
})
