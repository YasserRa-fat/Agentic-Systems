import { test, expect } from '@playwright/test'

test.describe('Onboarding flow', () => {
  test('renders the onboarding page', async ({ page }) => {
    await page.goto('/onboard')
    await expect(page.locator('text=Tell us about your business')).toBeVisible()
    // Progress indicator should show step 1
    await expect(page.locator('text=Your business')).toBeVisible()
  })

  test('validates step 1 required fields', async ({ page }) => {
    await page.goto('/onboard')

    // Submit without filling anything
    await page.getByRole('button', { name: /continue/i }).click()

    // Should show validation errors
    await expect(
      page.locator('text=/required|at least|valid/i').first()
    ).toBeVisible()
  })

  test('progresses from step 1 to step 2 with valid input', async ({ page }) => {
    await page.goto('/onboard')

    // Fill step 1
    await page.getByLabel(/business name/i).fill('Test Dental Practice')
    // Select niche
    await page.getByRole('combobox').click()
    await page.getByRole('option', { name: 'Dental' }).click()

    await page.getByLabel(/your name/i).fill('Dr. Test')
    await page.getByLabel(/business email/i).fill('test@testdental.com')

    await page.getByRole('button', { name: /continue/i }).click()

    // Wait for step 2
    await expect(page.locator('text=Your services and hours')).toBeVisible({ timeout: 8_000 })
  })

  test('can go back from step 2 to step 1', async ({ page }) => {
    await page.goto('/onboard')

    // Get to step 2 first
    await page.getByLabel(/business name/i).fill('Test Business')
    await page.getByRole('combobox').click()
    await page.getByRole('option', { name: 'Dental' }).click()
    await page.getByLabel(/your name/i).fill('Test Owner')
    await page.getByLabel(/business email/i).fill('owner@test.com')
    await page.getByRole('button', { name: /continue/i }).click()

    await expect(page.locator('text=Your services')).toBeVisible({ timeout: 8_000 })

    // Go back
    await page.getByRole('button', { name: /back/i }).click()
    await expect(page.locator('text=Tell us about your business')).toBeVisible()
  })

  test('step 2 validates services field', async ({ page }) => {
    await page.goto('/onboard')

    // Skip to step 2 by filling step 1
    await page.getByLabel(/business name/i).fill('Test Business')
    await page.getByRole('combobox').click()
    await page.getByRole('option', { name: 'Dental' }).click()
    await page.getByLabel(/your name/i).fill('Test Owner')
    await page.getByLabel(/business email/i).fill('owner@test.com')
    await page.getByRole('button', { name: /continue/i }).click()
    await expect(page.locator('text=Your services')).toBeVisible({ timeout: 8_000 })

    // Try to continue without services
    await page.getByRole('button', { name: /continue/i }).click()
    await expect(page.locator('text=/at least one service|required/i').first()).toBeVisible()
  })
})
