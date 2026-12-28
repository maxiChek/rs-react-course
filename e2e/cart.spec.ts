import { test, expect } from '@playwright/test';

const products = [
  { id: 1, title: 'Backpack', price: 100, image: 'a.png' },
  { id: 2, title: 'Shirt', price: 20, image: 'b.png' },
];

test.beforeEach(async ({ page }) => {
  await page.route('**/products', (route) => route.fulfill({ json: products }));
  await page.goto('/');
  await expect(page.getByText('Backpack')).toBeVisible();
});

test('add a product to the cart and see the flyout update', async ({ page }) => {
  await page.getByRole('button', { name: /add backpack to cart/i }).click();
  const flyout = page.getByRole('complementary', { name: /cart summary/i });
  await expect(flyout.getByText(/Cart: 1 item\b/)).toBeVisible();
  await expect(flyout.getByText('$100.00')).toBeVisible();
});

test('change quantity with +/- buttons', async ({ page }) => {
  await page.getByRole('button', { name: /add backpack to cart/i }).click();
  await page.getByRole('button', { name: /increase backpack/i }).click();
  const flyout = page.getByRole('complementary', { name: /cart summary/i });
  await expect(flyout.getByText(/Cart: 2 items/)).toBeVisible();
  await expect(flyout.getByText('$200.00')).toBeVisible();

  await page.getByRole('button', { name: /decrease backpack/i }).click();
  await expect(flyout.getByText(/Cart: 1 item\b/)).toBeVisible();
});

test('cart persists across a page reload', async ({ page }) => {
  await page.getByRole('button', { name: /add backpack to cart/i }).click();
  const flyout = page.getByRole('complementary', { name: /cart summary/i });
  await expect(flyout.getByText(/Cart: 1 item\b/)).toBeVisible();

  await page.reload();

  await expect(flyout.getByText(/Cart: 1 item\b/)).toBeVisible();
  await expect(flyout.getByText('$100.00')).toBeVisible();
});

test('remove an item empties the cart', async ({ page }) => {
  await page.getByRole('button', { name: /add backpack to cart/i }).click();
  await page.getByRole('button', { name: /remove backpack/i }).click();
  await expect(page.getByText('Cart is empty.')).toBeVisible();
});
