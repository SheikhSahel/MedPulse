import { test, expect } from '@playwright/test';

test('role switching updates the dashboard route', async ({ page }) => {
  await page.goto('/admin');

  await page.getByRole('button', { name: /open user menu/i }).click();
  await page.getByRole('menuitem', { name: /doctor dashboard/i }).click();

  await expect(page).toHaveURL(/\/doctor$/);
  await expect(
    page.getByRole('heading', { name: /doctor command center/i })
  ).toBeVisible();
});
