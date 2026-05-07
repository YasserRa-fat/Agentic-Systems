import { test, expect } from '@playwright/test'

test.describe('Admin dashboard', () => {
  test('redirects unauthenticated users to /login', async ({ page }) => {
    await page.goto('/admin')
    // Should end up at /login, not /admin
    await expect(page).toHaveURL(/\/login/)
  })

  test('login page renders correctly', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByLabel(/email/i)).toBeVisible()
    await expect(page.getByLabel(/password/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
  })

  test('login shows error for invalid credentials', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel(/email/i).fill('nobody@nowhere.com')
    await page.getByLabel(/password/i).fill('wrongpassword123')
    await page.getByRole('button', { name: /sign in/i }).click()

    await expect(
      page.locator('text=/invalid|credentials|wrong|email/i').first()
    ).toBeVisible({ timeout: 5_000 })
  })

  // The following tests require valid admin credentials.
  // In CI, set ADMIN_EMAIL and ADMIN_PASSWORD environment variables.
  const adminEmail = process.env.ADMIN_EMAIL
  const adminPassword = process.env.ADMIN_PASSWORD

  test.describe('authenticated', () => {
    test.skip(!adminEmail || !adminPassword, 'Admin credentials not set in environment')

    test.beforeEach(async ({ page }) => {
      await page.goto('/login')
      await page.getByLabel(/email/i).fill(adminEmail!)
      await page.getByLabel(/password/i).fill(adminPassword!)
      await page.getByRole('button', { name: /sign in/i }).click()
      await expect(page).toHaveURL(/\/admin/, { timeout: 10_000 })
    })

    test('shows dashboard with metrics panel', async ({ page }) => {
      await expect(page.locator('text=Dashboard')).toBeVisible()
      // Metrics panel should have at least one card
      await expect(page.locator('text=Total clients').or(page.locator('text=Leads captured'))).toBeVisible()
    })

    test('shows cost badge on business cards', async ({ page }) => {
      // If there are businesses, at least one CostBadge should appear
      const businessCards = page.locator('[data-testid="business-card"], .business-card').first()
      if (await businessCards.isVisible()) {
        // CostBadge should be rendered somewhere on the card
        await expect(page.locator('text=/\\$|free|0%/i').first()).toBeVisible()
      }
    })

    test('navigates to business detail page', async ({ page }) => {
      // Click any "View" button on a business card
      const viewButton = page.getByRole('link', { name: 'View' }).first()
      if (await viewButton.isVisible()) {
        await viewButton.click()
        await expect(page).toHaveURL(/\/admin\/business\//)
        await expect(page.locator('text=Total leads').or(page.locator('text=Conversations'))).toBeVisible()
      }
    })
  })
})
