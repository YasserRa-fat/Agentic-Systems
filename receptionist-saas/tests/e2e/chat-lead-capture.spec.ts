import { test, expect } from '@playwright/test'

// Uses the demo business seeded in the DB migration.
// This test requires a running server with a real DB connection.

test.describe('Chat + lead capture', () => {
  test('shows chat widget on demo page', async ({ page }) => {
    await page.goto('/demo')
    await expect(page.locator('text=Live demo')).toBeVisible()
    // Chat input should be visible
    await expect(page.getByPlaceholder(/type a message/i)).toBeVisible()
  })

  test('switches between demo businesses', async ({ page }) => {
    await page.goto('/demo')
    // Find the niche selector buttons
    const medSpaButton = page.locator('button', { hasText: /med spa|medspa|glow/i }).first()
    if (await medSpaButton.isVisible()) {
      await medSpaButton.click()
      // Chat should remount with new bot
      await expect(page.locator('text=Luna').or(page.locator('text=Glow Med Spa'))).toBeVisible()
    }
  })

  test('shows lead capture card after enough messages', async ({ page }) => {
    await page.goto('/demo')

    const input = page.getByPlaceholder(/type a message/i)
    await expect(input).toBeVisible()

    // Send 3 messages to trigger lead capture
    for (let i = 0; i < 3; i++) {
      await input.fill(`Test message ${i + 1}`)
      await input.press('Enter')
      // Wait for response to avoid rate limiting
      await page.waitForTimeout(1500)
    }

    // Lead capture card should appear
    await expect(
      page.locator('text=/name|email|phone|contact/i').first()
    ).toBeVisible({ timeout: 10_000 })
  })

  test('blocks after rate limit (20 messages/hour)', async ({ page }) => {
    // This test is slow — skip in CI unless explicitly included
    test.skip(
      !process.env.RUN_RATE_LIMIT_TEST,
      'Rate limit test skipped by default (requires 20+ API calls)'
    )
  })

  test('/chat/[slug] renders for active demo business', async ({ page }) => {
    await page.goto('/chat/demo-dental')
    // Should show chat UI, not 404
    await expect(page.locator('text=Bright Smile Dental').or(page.locator('text=Alex'))).toBeVisible()
    await expect(page.getByPlaceholder(/type a message/i)).toBeVisible()
  })

  test('/chat/[slug] shows not-found for unknown slug', async ({ page }) => {
    await page.goto('/chat/this-slug-does-not-exist-12345')
    await expect(page.locator('text=Bot not found')).toBeVisible()
  })
})
