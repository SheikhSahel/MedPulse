import { test, expect } from '@playwright/test';

test('sidebar navigation moves between sections', async ({ page }) => {
  await page.goto('/admin');

  await page.getByRole('link', { name: /patients/i }).click();
  await expect(page).toHaveURL(/\/admin\/patients/);
  await expect(page.getByRole('heading', { name: /patient management/i })).toBeVisible();

  await page.getByRole('link', { name: /analytics/i }).click();
  await expect(page).toHaveURL(/\/admin\/analytics/);
  await expect(page.getByRole('heading', { name: /analytics center/i })).toBeVisible();
});
