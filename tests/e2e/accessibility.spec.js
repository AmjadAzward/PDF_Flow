import { PDFDocument } from 'pdf-lib';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('login is keyboard accessible and has no serious accessibility violations', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expect(page.getByLabel('Email')).toBeVisible();
  await expect(page.getByLabel('Email')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#password')).toBeFocused();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter(({ impact }) => ['critical', 'serious'].includes(impact))).toEqual([]);
});

test('visitors can open tools while account pages require login', async ({ page }) => {
  await page.goto('/merge');
  await expect(page.getByText('Drop PDFs here')).toBeVisible();
  for (const path of ['/admin', '/profile']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login$/);
  }
});

test('an edited PDF draft survives a browser refresh', async ({ page }) => {
  await page.goto('/');
  const pdf = await PDFDocument.create();
  pdf.addPage([612, 792]);
  await page.locator('input[type="file"]').first().setInputFiles({ name: 'recovery-test.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await pdf.save()) });
  await expect(page).toHaveURL(/\/editor\//);
  await expect(page.getByText('Draft saved')).toBeAttached();
  await page.reload();
  await expect(page.getByText('recovery-test.pdf')).toBeVisible();
  await expect(page.getByText('Draft saved')).toBeAttached();
  await page.goto('/drafts');
  await expect(page.getByRole('heading', { name: 'Recent drafts' })).toBeVisible();
  await expect(page.getByText('recovery-test.pdf')).toBeVisible();
  await page.getByRole('button', { name: 'Reopen' }).click();
  await expect(page).toHaveURL(/\/editor\//);
});

test('invalid login announces an accessible error', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('invalid@example.com');
  await page.locator('#password').fill('Wrong123!');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.locator('[role="alert"]')).toBeVisible();
});

test('private mode opens PDFs without creating a persistent draft', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('checkbox', { name: 'Private mode for this tab' }).check();
  const pdf = await PDFDocument.create();
  pdf.addPage();
  await page.locator('input[type=file]').first().setInputFiles({
    name: 'private.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await pdf.save()),
  });
  await expect(page.getByText('Private · not saved')).toBeAttached();
  await expect(page.getByText('private.pdf')).toBeVisible();
  await page.waitForTimeout(1000);
  expect(await page.evaluate(async () => (await indexedDB.databases()).map(item => item.name)))
    .not.toContain('pdfflow-guest-drafts');
  await page.goto('/drafts');
  await expect(page.getByText('No recent drafts')).toBeVisible();
});
