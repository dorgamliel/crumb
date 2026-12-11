import { expect, test } from "@playwright/test";
import { openAt, MORNING } from "./helpers";

// The magazine home screen: logo bar, lead story card, selected stories and the season banner.

test("the lead story sits in a card with its text beside the photo", async ({ page }) => {
  const errors = await openAt(page, MORNING);
  const hero = page.locator(".cover--hero");
  await expect(hero.getByRole("link", { name: "לחם טוב צריך זמן." })).toBeVisible();
  const [body, media] = await Promise.all([hero.locator(".cover__body").boundingBox(), hero.locator(".cover__media").boundingBox()]);
  // Right to left: the text column is on the right, the photo on the left, side by side.
  expect(body!.x).toBeGreaterThan(media!.x);
  expect(Math.abs(body!.y - media!.y)).toBeLessThan(2);
  expect(errors).toEqual([]);
});

test("selected stories are rows with a category chip", async ({ page }) => {
  await openAt(page, MORNING);
  const list = page.getByRole("region", { name: "כתבות נבחרות" });
  await expect(list.getByRole("heading", { level: 2, name: "כתבות נבחרות" })).toBeVisible();
  const rows = list.locator(".card--row");
  await expect(rows).toHaveCount(2);
  await expect(rows.first().locator(".card__chip")).not.toBeEmpty();
});

test("the logo bar opens search and saved stories", async ({ page }) => {
  await openAt(page, MORNING);
  await page.locator(".appbar").getByRole("button", { name: "חיפוש" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "אטלס" })).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "חיפוש נושאים" })).toBeFocused();
  await page.getByRole("navigation", { name: "ניווט ראשי" }).getByRole("link", { name: "היום" }).click();
  await page.locator(".appbar").getByRole("button", { name: "שמורים" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "שמורים" })).toBeVisible();
});

test("the season banner opens the atlas on what is in season this month", async ({ page, request }) => {
  await openAt(page, MORNING);
  const { topics } = await (await request.get("/content/index.json")).json();
  // MORNING is in October.
  const inSeason = topics.filter((t: { season?: number[] }) => t.season?.includes(10));
  expect(inSeason.length).toBeGreaterThan(0);

  const banner = page.getByRole("region", { name: "מה בשיא העונה עכשיו?" });
  await banner.getByRole("button", { name: "לכל המלצות העונה" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "אטלס" })).toBeVisible();
  await expect(page.getByRole("button", { name: "בעונה עכשיו" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { level: 2, name: "בעונה עכשיו" })).toBeVisible();
  await expect(page.locator(".atlas__list .row")).toHaveCount(inSeason.length);
});
