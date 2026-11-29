import { test, expect } from "@playwright/test";

test("gallery density control and removed Universe/Flow nav at 390 / 1280", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: "age_confirmed", value: "1", url: baseURL! }, { name: "locale", value: "ru", url: baseURL! }]);
  const noOverflow = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect((await page.goto("/"))?.status()).toBe(200);
    await noOverflow();
    // Universe and Flow are gone from the header.
    await expect(page.locator("body>header").getByRole("link", { name: "Universe", exact: true })).toHaveCount(0);
    await expect(page.locator("body>header").getByRole("link", { name: "Flow", exact: true })).toHaveCount(0);
    // Density toggle still works and persists.
    await page.getByTestId("density-comfortable").click();
    const before = await page.locator(".masonry").evaluate(n => getComputedStyle(n).columnCount);
    await page.getByTestId("density-compact").click();
    await expect(page.locator(".gallery-density")).toHaveAttribute("data-density", "compact");
    const after = await page.locator(".masonry").evaluate(n => getComputedStyle(n).columnCount);
    expect(after).not.toBe(before);
    await noOverflow();
    await page.reload();
    await expect(page.locator(".gallery-density")).toHaveAttribute("data-density", "compact");
    await expect(page.getByTestId("density-compact")).toHaveAttribute("aria-pressed", "true");
  }
});

test("removed routes return 404", async ({ request }) => {
  expect((await request.get("/universe")).status()).toBe(404);
  expect((await request.get("/flow")).status()).toBe(404);
});
