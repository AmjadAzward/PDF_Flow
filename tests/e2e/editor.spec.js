import fs from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { test, expect } from '@playwright/test';

const { headers } = JSON.parse(fs.readFileSync(new URL('../../vercel.json', import.meta.url)));
const productionPolicy = headers.find(({ source }) => source === '/(.*)').headers
  .find(({ key }) => key === 'Content-Security-Policy').value
  .replace('; upgrade-insecure-requests', '');

async function openPdf(page, name) {
  const pdf = await PDFDocument.create();
  for (let number = 1; number <= 3; number += 1) pdf.addPage([612, 792]).drawRectangle({ x: 50, y: 50, width: 400, height: 400 });
  await page.goto('/');
  await page.locator('input[type="file"]').first().setInputFiles({ name, mimeType: 'application/pdf', buffer: Buffer.from(await pdf.save()) });
  await expect(page).toHaveURL(/\/editor\//);
  await expect(page.getByText('Draft saved')).toBeAttached();
}

test('preview shows the pages under the production security policy', async ({ page, isMobile }) => {
  test.skip(isMobile || page.viewportSize().width < 640, 'Preview is not offered on small screens');
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    return route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': productionPolicy } });
  });
  await openPdf(page, 'preview.pdf');
  await page.getByRole('button', { name: 'Preview' }).click();
  const preview = page.getByRole('region', { name: 'PDF preview' });
  await expect(preview.getByRole('img', { name: 'Page 1 of 3' })).toBeVisible();
  await expect.poll(() => preview.locator('canvas').first().evaluate((canvas) => {
    const [red, green, blue, alpha] = canvas.getContext('2d').getImageData(canvas.width * 0.3, canvas.height * 0.7, 1, 1).data;
    return alpha === 255 && red + green + blue < 60;
  })).toBe(true);
  await page.getByRole('button', { name: 'Close' }).first().click();
  await expect(preview).toBeHidden();
});

test('a reopened draft leads back to the drafts list and then home', async ({ page }) => {
  await openPdf(page, 'navigation.pdf');
  await expect(page.getByRole('link', { name: 'Back to home' })).toBeVisible();
  await page.goto('/drafts');
  await page.getByRole('button', { name: 'Reopen' }).click();
  await page.getByRole('link', { name: 'Back to drafts' }).click();
  await expect(page).toHaveURL(/\/drafts$/);
  await page.locator('header').getByRole('link', { name: 'PDF Flow home' }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('leaving the editor right after an edit keeps the edit', async ({ page }) => {
  await openPdf(page, 'quick-exit.pdf');
  await page.goto('/drafts');
  await expect(page.getByText('3 pages')).toBeVisible();
  await page.getByRole('button', { name: 'Reopen' }).click();
  await expect(page.getByText('Draft saved')).toBeAttached();
  // Leave straight after the edit, before the delayed autosave.
  const insert = page.getByRole('button', { name: /insert blank page/i }).locator('visible=true').first();
  if (!(await insert.count())) await page.getByRole('button', { name: 'Pages', exact: true }).click();
  await insert.click();
  await page.locator('a[aria-label="Back to drafts"]').evaluate((link) => link.click());
  await expect(page.getByText('4 pages')).toBeVisible();
});
