import { test, expect } from "@playwright/test";
import { argosScreenshot } from "@argos-ci/playwright";

const pages = [
  { path: "/revenue-studio/", name: "revenue-studio-home" },
  { path: "/revenue-studio/restaurants/", name: "revenue-studio-restaurants" },
];

for (const item of pages) {
  test(`4K visual baseline — ${item.name} (3840x2160)`, async ({ page }) => {
    await page.setViewportSize({ width: 3840, height: 2160 });
    await page.goto(item.path, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      if (document.fonts?.ready) await document.fonts.ready;
    });
    await argosScreenshot(page, `${item.name}-desktop-4k-3840x2160`);
  });

  test(`mobile visual baseline — ${item.name} (390x844)`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(item.path, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      if (document.fonts?.ready) await document.fonts.ready;
    });
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }));
    expect(
      Math.max(dimensions.document, dimensions.body),
      `Unexpected horizontal overflow: ${JSON.stringify(dimensions)}`,
    ).toBeLessThanOrEqual(dimensions.viewport + 1);
    await argosScreenshot(page, `${item.name}-mobile-390x844`);
  });
}

test("mobile narrow viewport has no horizontal overflow — 360x800", async ({ page }) => {
  for (const item of pages) {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(item.path, { waitUntil: "networkidle" });
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }));
    expect(
      Math.max(dimensions.document, dimensions.body),
      `${item.path} overflows horizontally: ${JSON.stringify(dimensions)}`,
    ).toBeLessThanOrEqual(dimensions.viewport + 1);
  }
});
