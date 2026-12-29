import { test, expect } from '@playwright/test';

test.describe('Browser renders 390x844', () => {
  for (const projectName of ['light', 'dark']) {
    test(`Library ${projectName} — browser render`, async ({ page }) => {
      await page.goto('/');
      await expect(page.getByText(/Search spoken/)).toBeVisible();
      await page.screenshot({ path: `playwright-renders/library-${projectName}-390x844.png`, fullPage: true });
    });

    test(`Bins ${projectName} — browser render`, async ({ page }) => {
      await page.goto('/bins');
      await expect(page.getByText(/Project Bins/)).toBeVisible();
      await page.screenshot({ path: `playwright-renders/bins-${projectName}-390x844.png`, fullPage: true });
    });

    test(`Settings ${projectName} — browser render`, async ({ page }) => {
      await page.goto('/settings');
      await expect(page.getByText(/Appearance/)).toBeVisible();
      await page.screenshot({ path: `playwright-renders/settings-${projectName}-390x844.png`, fullPage: true });
    });
  }
});
