import { expect, test } from "@playwright/test";
import { calculators, toolPath } from "../src/calculators/directory";

test.beforeEach(async ({ context }) => {
  await context.route("https://pagead2.googlesyndication.com/**", (route) =>
    route.abort(),
  );
});

test("the homepage links to all calculator routes and sitemap lists them", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const sitemap = await request.get("/sitemap-0.xml");
  expect(sitemap.ok()).toBeTruthy();
  const xml = await sitemap.text();
  for (const tool of calculators) {
    const path = toolPath(tool.id);
    expect(await page.locator(`a[href="${path}"]`).count()).toBeGreaterThan(0);
    expect(xml).toContain(`https://mathmyproject.com${path}`);
    const response = await request.get(path);
    expect(response.ok()).toBeTruthy();
    expect(await response.text()).toContain(tool.name);
  }
  await page.getByRole("searchbox").fill("raised bed");
  await page.getByRole("link", { name: /Soil Calculator/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Soil Calculator",
  );
});

test("mulch compares bulk and bags and restores shared estimates on mobile", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/calculators/mulch/");
  await page.getByLabel("Bulk price (USD/yd³)").fill("45");
  await page.getByLabel("Price per bag (USD)").fill("4");
  await expect(page.locator("[data-bulk]")).toContainText("$50.00");
  await expect(page.locator("[data-bagged]")).toContainText("$60.00");
  await page.getByRole("button", { name: "Copy link" }).click();
  await expect(page.getByRole("status")).toHaveText("Link copied.");
  await page.goto(await page.evaluate(() => navigator.clipboard.readText()));
  await expect(page.locator("[data-primary]")).toHaveText("1.11 yd³");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://mathmyproject.com/calculators/mulch/",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await expect(page.locator(".calculator-ad")).toHaveCount(0);
});

test("fence estimates show endpoint counts and reject holes too small for the post", async ({
  page,
}) => {
  await page.goto("/calculators/fence-post/");
  await expect(page.locator("[data-primary]")).toHaveText("5 posts");
  const diameter = page.getByLabel("Hole diameter", { exact: true });
  await diameter.fill("8");
  await expect(diameter).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("[data-primary]")).toHaveText("—");
});

test("directory filters and links to a working gravel estimator", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("searchbox").fill("gravel");
  await expect(
    page.getByRole("link", { name: /Square Footage Calculator/ }),
  ).toHaveCount(0);
  await page.getByRole("link", { name: /Gravel Calculator/ }).click();
  await page.getByLabel("Extra material (%)").fill("10");
  await page.getByLabel("Price (USD)").fill("50");
  await page.getByLabel("Price per").selectOption("ton");
  const cost = page.getByText("$79.75", { exact: true });
  await expect(cost).toBeVisible();
  await page.getByLabel("Length unit").selectOption("m");
  await expect(cost).toBeVisible();
  await page.getByLabel("Length", { exact: true }).fill("-1");
  await expect(cost).toHaveCount(0);
});

test("multi-area share links round-trip at a narrow viewport", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/calculators/square-footage/");
  await page.getByRole("button", { name: "Add area" }).click();
  const second = page.getByRole("group", { name: "Area 2" });
  await second.getByLabel("Shape").selectOption("circle");
  await second.getByLabel("Diameter", { exact: true }).fill("6");
  await expect(page.locator("[data-primary]")).toHaveText("109.27 ft²");
  await page.getByRole("button", { name: "Copy link" }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  await page.goto(link);
  await expect(page.locator("[data-primary]")).toHaveText("109.27 ft²");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://mathmyproject.com/calculators/square-footage/",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await page.getByRole("button", { name: "Remove area 2" }).click();
  await expect(page.locator("[data-primary]")).toHaveText("81 ft²");
});

test("all tools render their default estimates and missing paths return 404", async ({
  page,
}) => {
  for (const [slug, result] of [
    ["cubic-yard", "1 yd³"],
    ["gravel", "1 yd³"],
    ["concrete-slab", "1 yd³"],
    ["square-footage", "81 ft²"],
    ["mulch", "1.11 yd³"],
    ["soil", "3.7 yd³"],
    ["board-foot", "8 bd ft"],
    ["concrete-cost", "1.48 yd³"],
    ["paver-base", "120 ft²"],
    ["fence-post", "5 posts"],
  ]) {
    await page.goto(`/calculators/${slug}/`);
    await expect(page.locator("[data-primary]")).toHaveText(result);
  }
  expect((await page.goto("/missing-page/"))?.status()).toBe(404);
});

test("invalid shares restore the example and print keeps the measurements", async ({
  page,
}) => {
  await page.goto("/calculators/concrete-slab/?v=1&area=invalid");
  await expect(page.getByRole("status")).toContainText("could not be loaded");
  await expect(page.locator("[data-primary]")).toHaveText("1 yd³");
  await page.getByLabel("Length", { exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Length unit")).toBeFocused();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("button", { name: "Copy results" })).toBeHidden();
  await expect(page.getByLabel("Length", { exact: true })).toHaveValue("9");
  await expect(
    page.getByText("Will every bag yield the volume listed here?"),
  ).toBeVisible();
});
