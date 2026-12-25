import { expect, test } from '@playwright/test';

test.describe('FileSure CIN & LLPIN Checker E2E', () => {
  test('validates mixed sample, expands details, filters, downloads CSV, and has no horizontal overflow', async ({
    page,
  }, testInfo) => {
    await page.goto('/');

    // Header & Hero visible
    await expect(
      page.getByRole('heading', { name: 'CIN & LLPIN Checker' })
    ).toBeVisible();

    // Load Sample & Validate
    await page.getByRole('button', { name: /Load Sample/i }).click();
    await page.getByRole('button', { name: /Validate Identifiers/i }).click();

    await expect(
      page.getByRole('heading', { name: 'Validation Results' })
    ).toBeVisible();

    // Zero horizontal overflow at current viewport width (desktop, 390px, 375px)
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1);

    // Expand first row/card to verify component breakdown renders
    if (testInfo.project.name === 'desktop-chrome') {
      await page
        .getByRole('button', { name: /Expand details for L17110MH1973PLC019786/i })
        .click();
      await expect(page.getByText(/Decoded Breakdown & Validation Checks/i)).toBeVisible();
    } else {
      await page
        .getByRole('button', { name: /View detailed checks/i })
        .first()
        .click();
      await expect(page.locator('text=Total Length >> visible=true').first()).toBeVisible();
    }

    // Re-check horizontal overflow with expanded panel open
    const expandedOverflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(expandedOverflow.scrollWidth).toBeLessThanOrEqual(
      expandedOverflow.innerWidth + 1
    );

    // Filter to Companies (scope to visible table on desktop vs visible cards on mobile)
    await page.getByRole('tab', { name: /Companies/i }).click();
    const visibleCompany = page.locator('text=L17110MH1973PLC019786 >> visible=true').first();
    await expect(visibleCompany).toBeVisible();

    // Test real CSV download trigger
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /Download CSV/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(
      /^filesure-cin-llpin-validation-\d{4}-\d{2}-\d{2}\.csv$/
    );

    // Optional visual verification screenshot when running audit
    if (process.env.SAVE_SCREENSHOTS) {
      await page.getByRole('tab', { name: /^All/i }).click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(250);
      await page.screenshot({
        path: `${process.env.SAVE_SCREENSHOTS}/${testInfo.project.name}.png`,
        fullPage: true,
      });
    }
  });
});
