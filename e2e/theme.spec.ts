import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/products', (route) => route.fulfill({ json: [] }));
  await page.goto('/');
});

test('toggle theme updates data-theme on html', async ({ page }) => {
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');

  await page.getByRole('button', { name: /switch to dark theme/i }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page.getByRole('button', { name: /switch to light theme/i }).click();
  await expect(html).toHaveAttribute('data-theme', 'light');
});

test('theme persists across reload', async ({ page }) => {
  await page.getByRole('button', { name: /switch to dark theme/i }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
