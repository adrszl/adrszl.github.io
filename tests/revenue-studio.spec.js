const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const pages = [
  { path: '/revenue-studio/', lang: 'pl', alternate: '/revenue-studio/en.html' },
  { path: '/revenue-studio/en.html', lang: 'en', alternate: '/revenue-studio/' },
  { path: '/revenue-studio/restaurants/', lang: 'pl', alternate: '/revenue-studio/restaurants/en.html' },
  { path: '/revenue-studio/restaurants/en.html', lang: 'en', alternate: '/revenue-studio/restaurants/' }
];
for (const item of pages) {
  test(`renders ${item.path} with language and SEO metadata`, async ({ page }) => {
    await page.goto(item.path);
    await expect(page.locator('html')).toHaveAttribute('lang', item.lang);
    await expect(page).toHaveTitle(/Revenue Studio|Restaurant/i);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="pl"]')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
    const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
    for (const block of jsonLd) expect(() => JSON.parse(block)).not.toThrow();
  });
  test(`switches language from ${item.path}`, async ({ page, isMobile }) => {
    await page.goto(item.path);
    const targetLang = item.lang === 'pl' ? 'en' : 'pl';
    if (isMobile && item.path.includes('/restaurants/')) {
      await page.locator(`.header-actions .language-switch [data-lang="${targetLang}"]`).click();
    } else if (isMobile) {
      await page.locator('.menu-toggle, .hamb').first().click();
      await page.locator(`.mobile-language-switch [data-lang="${targetLang}"]`).click();
    } else {
      await page.locator(`.langs [data-lang="${targetLang}"], .language-switch [data-lang="${targetLang}"]`).first().click();
    }
    await expect.poll(() => new URL(page.url()).pathname).toBe(item.alternate);
    await expect(page.locator('html')).toHaveAttribute('lang', targetLang);
  });
  test(`has no horizontal overflow on mobile: ${item.path}`, async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Mobile viewport check');
    await page.goto(item.path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
  test(`passes WCAG automated scan: ${item.path}`, async ({ page }) => {
    await page.goto(item.path);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
}
test('restaurant configurator is reachable and advances to step two', async ({ page }) => {
  await page.goto('/revenue-studio/restaurants/');
  await page.locator('#offer-builder').scrollIntoViewIfNeeded();
  await expect(page.locator('#offer-builder')).toBeVisible();
  await page.locator('#wizard-next').scrollIntoViewIfNeeded();
  await expect(page.locator('#wizard-next')).toBeVisible();
  await page.locator('#wizard-next').click({ force: true });
  await expect(page.locator('#wizard-step-count')).toContainText('02');
});

test('local Poznań and Luboń landing pages expose city-specific SEO', async ({ page }) => {
  for (const city of ['poznan', 'lubon']) {
    await page.goto(`/revenue-studio/${city}/`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(city));
    const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
    expect(() => JSON.parse(jsonLd)).not.toThrow();
    await expect(page.locator('main')).toContainText(city === 'poznan' ? 'Poznań' : 'Luboń');
  }
});

test('local landing pages pass automated accessibility scan', async ({ page }) => {
  for (const city of ['poznan', 'lubon']) {
    await page.goto(`/revenue-studio/${city}/`);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  }
});
