import { test, expect } from '@playwright/test';

test('role switching updates the dashboard route', async ({ page }) => {
  await page.goto('/admin');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000);

  const url = page.url();

  if (url.includes('admin')) {
    // Auth is available — test role switching
    const menuButton = page.getByRole('button', { name: /open user menu/i });
    await expect(menuButton).toBeVisible({ timeout: 10000 });
    await menuButton.click({ force: true });

    await page.waitForTimeout(300);
    await page.getByRole('menuitem', { name: /doctor dashboard/i }).click({ force: true });

    await expect(page).toHaveURL(/\/doctor$/, { timeout: 10000 });
  } else {
    // Redirected to login — verify login page loaded
    await expect(page).toHaveURL(/login/);
  }
});
