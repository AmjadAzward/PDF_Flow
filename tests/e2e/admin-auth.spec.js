import { test, expect } from '@playwright/test';

const adminEmail = process.env.E2E_ADMIN_EMAIL;
const adminPassword = process.env.E2E_ADMIN_PASSWORD;
test.skip(!adminEmail || !adminPassword, 'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run production-backed admin journeys.');

async function login(page, email, password) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
}

test('admin can inspect creation, edit, password reset and device controls without mutating data', async ({ page }) => {
  await login(page, adminEmail, adminPassword);
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole('heading', { name: 'User management' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'User management' })).toBeVisible();
  await page.getByText('Deployment licenses', { exact: true }).click();
  await expect(page.getByRole('button', { name: 'Issue key' })).toBeEnabled();
  await expect(page.getByRole('heading', { name: 'Create account' })).toBeVisible();
  const edit = page.getByRole('button', { name: /^Edit / }).first();
  if (await edit.count()) {
    await edit.click();
    await expect(page.getByRole('dialog', { name: 'Edit user account' })).toBeVisible();
    await page.getByRole('button', { name: 'Generate new password' }).click();
    await expect(page.getByRole('button', { name: /Reset device access|Device not yet linked/ })).toBeVisible();
    await page.getByRole('button', { name: 'Cancel' }).click();
  }
});

test('logout confirmation ends the session in one action', async ({ page }) => {
  await login(page, adminEmail, adminPassword);
  await page.getByRole('button', { name: 'My profile' }).click();
  await page.getByRole('menuitem', { name: 'Log out' }).click();
  await page.getByRole('button', { name: 'Log out' }).last().click();
  await expect(page).toHaveURL(/\/login$/);
});

test('expired account is refused with the expiry reason', async ({ page }) => {
  test.skip(!process.env.E2E_EXPIRED_EMAIL || !process.env.E2E_EXPIRED_PASSWORD, 'Dedicated expired test account not configured.');
  await login(page, process.env.E2E_EXPIRED_EMAIL, process.env.E2E_EXPIRED_PASSWORD);
  await expect(page.getByRole('alert')).toContainText(/expired|no longer active/i);
});

test('account linked to another device is refused', async ({ page }) => {
  test.skip(!process.env.E2E_DEVICE_BLOCKED_EMAIL || !process.env.E2E_DEVICE_BLOCKED_PASSWORD, 'Dedicated device-blocked account not configured.');
  await login(page, process.env.E2E_DEVICE_BLOCKED_EMAIL, process.env.E2E_DEVICE_BLOCKED_PASSWORD);
  await expect(page.getByRole('alert')).toContainText(/linked to another device|device/i);
});
