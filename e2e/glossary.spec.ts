import { expect, signIn, test } from './fixtures'

test('glossary: a week term needs her own explanation; add and edit an own word', async ({ page }) => {
  await signIn(page, 'student')
  await page.goto('/glossary')

  await page.getByRole('button', { name: 'Додати «MVP» у словник' }).click()
  await expect(page.getByLabel('Термін')).toHaveValue('MVP')
  await page.getByRole('button', { name: 'Зберегти' }).click()
  await expect(page.getByRole('alert')).toHaveText('Напиши пояснення своїми словами')
  await page.getByLabel('Пояснення своїми словами').fill('Перша версія, з якою вже можна працювати.')
  await page.getByRole('button', { name: 'Зберегти' }).click()
  await expect(page.getByRole('button', { name: 'Змінити «MVP»' })).toBeVisible()

  await page.getByRole('button', { name: 'Додати слово' }).click()
  await page.getByLabel('Термін').fill('Дедлайн')
  await page.getByLabel('Переклад').fill('deadline')
  await page.getByLabel('Пояснення своїми словами').fill('Строк.')
  await page.getByRole('button', { name: 'Зберегти' }).click()
  await page.getByRole('button', { name: 'Змінити «Дедлайн»' }).click()
  await page.getByLabel('Пояснення своїми словами').fill('Крайній строк.')
  await page.getByRole('button', { name: 'Зберегти' }).click()
  await expect(page.getByText('Крайній строк.')).toBeVisible()
  await expect(page.getByText('— deadline')).toBeVisible()
})
