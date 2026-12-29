import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { initialState } from "../../src/features/prototype/model";
import { STORAGE_KEY, parseState } from "../../src/features/prototype/storage";

test("a second tab cannot overwrite edits, import or reset and can recover after the writer closes", async ({
  page,
  context,
}) => {
  await page.goto("/#/auth/sign-in");
  await page.getByRole("button", { name: "Wejdź jako Anna Kowalska", exact: true }).click();
  await page.goto("/#/app/profil");
  const other = await context.newPage();
  await other.goto("/#/app/profil");
  await expect(other.getByRole("status")).toContainText("Inna karta ma prawo zapisu");
  await other.getByLabel("Imię i nazwisko").fill("Niewysłana praca drugiej karty");
  await expect(page.locator(".prototype-notice")).toHaveCount(0);
  await page.getByLabel("Imię i nazwisko").fill("Zapis pierwszej karty");
  await page.getByRole("button", { name: "Zapisz profil", exact: true }).click();
  await expect(page.getByText("Profil został zapisany.", { exact: true })).toBeVisible();
  const saved = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
  await other.getByRole("button", { name: "Zapisz profil", exact: true }).click();
  await expect(other.getByLabel("Imię i nazwisko")).toHaveValue("Niewysłana praca drugiej karty");
  expect(await other.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBe(saved);
  await other.goto("/#/app/settings");
  await other.getByRole("button", { name: "Resetuj scenariusz", exact: true }).click();
  await other.getByRole("button", { name: "Resetuj", exact: true }).click();
  await expect(other.getByText("Przywrócono scenariusz początkowy.")).toHaveCount(0);
  await other.getByLabel("Importuj plik scenariusza").setInputFiles({
    name: "synthetic.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(initialState())),
  });
  await other.getByRole("button", { name: "Importuj", exact: true }).click();
  await expect(other.getByText("Dane zostały zaimportowane.")).toHaveCount(0);
  expect(await other.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBe(saved);
  const download = other.waitForEvent("download");
  await other.getByRole("button", { name: "Eksportuj dane", exact: true }).click();
  expect(parseState(await readFile((await (await download).path())!, "utf8")).version).toBe(1);
  await page.close();
  await other.reload();
  await other.goto("/#/app/profil");
  await expect(other.getByLabel("Imię i nazwisko")).toHaveValue("Zapis pierwszej karty");
  // Rendering the form does not mean the asynchronous writer lock is ready.
  await expect(other.locator(".prototype-notice")).toHaveCount(0);
  await other.getByLabel("Imię i nazwisko").fill("Nowy zapis po przekazaniu karty");
  await other.getByRole("button", { name: "Zapisz profil", exact: true }).click();
  await expect(other.getByText("Profil został zapisany.", { exact: true })).toBeVisible();
  expect(
    await other.evaluate(
      (key) =>
        JSON.parse(localStorage.getItem(key)!).people.find(
          (person: { id: string }) => person.id === "candidate-anna",
        ).name,
      STORAGE_KEY,
    ),
  ).toBe("Nowy zapis po przekazaniu karty");
  await other.reload();
  await expect(other.getByLabel("Imię i nazwisko")).toHaveValue("Nowy zapis po przekazaniu karty");
});

test("missing Web Locks permits bounded in-memory work without touching browser storage", async ({
  page,
}) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "locks", { value: undefined }));
  await page.goto("/#/auth/sign-in");
  await page.getByRole("button", { name: "Wejdź jako Anna Kowalska", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Automatyczny zapis jest wyłączony");
  await page.goto("/#/app/settings");
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBeNull();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Eksportuj dane", exact: true }).click();
  expect(parseState(await readFile((await (await download).path())!, "utf8")).activePersonId).toBe(
    "candidate-anna",
  );
});

test("oversized edits preserve the accepted scenario and its importable backup", async ({
  page,
}) => {
  const state = initialState();
  state.activePersonId = "candidate-anna";
  for (let n = 0; n < 180; n++)
    state.jobs.push({
      ...state.jobs[0],
      id: `size-${n}`,
      slug: `size-${n}`,
      description: "x".repeat(9000),
    });
  let available = 1_999_980 - Buffer.byteLength(JSON.stringify(state, null, 2));
  for (const job of state.jobs) {
    const fill = Math.min(available, 12000 - job.description.length);
    if (fill > 0) {
      job.description += "x".repeat(fill);
      available -= fill;
    }
  }
  expect(available).toBe(0);
  const before = JSON.stringify(state, null, 2);
  expect(parseState(before)).toEqual(state);
  await page.addInitScript(({ key, raw }) => localStorage.setItem(key, raw), {
    key: STORAGE_KEY,
    raw: before,
  });
  await page.goto("/#/app/profil");
  const name = "Długi syntetyczny profil ".repeat(7);
  await page.getByLabel("Imię i nazwisko").fill(name);
  await page.getByRole("button", { name: "Zapisz profil", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("limit 2 MB");
  await expect(page.getByLabel("Imię i nazwisko")).toHaveValue(name);
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBe(before);
  await page.goto("/#/app/settings");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Eksportuj dane", exact: true }).click();
  expect(parseState(await readFile((await (await download).path())!, "utf8"))).toEqual(state);
});

test("unexpected render failure preserves the raw save and exposes only fixed diagnostics", async ({
  page,
}) => {
  const original = JSON.stringify(initialState());
  await page.addInitScript(
    ({ key, raw }) => {
      localStorage.setItem(key, raw);
      const find = Array.prototype.find;
      Array.prototype.find = function (...args: Parameters<typeof find>) {
        if (this.some((entry: { id?: string }) => entry?.id === "candidate-anna"))
          throw new Error("PRIVATE-FREE-TEXT-MUST-NOT-APPEAR");
        return find.apply(this, args);
      };
    },
    { key: STORAGE_KEY, raw: original },
  );
  const logs: string[] = [];
  page.on("console", (msg) => logs.push(msg.text()));
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Nie udało się wyświetlić ekranu" }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("render-failed");
  await page.getByText("Bezpieczna diagnostyka tej karty", { exact: true }).click();
  await expect(page.locator("pre")).toContainText("render-failed");
  await expect(page.locator("body")).not.toContainText("PRIVATE-FREE-TEXT");
  expect(logs.join("\n")).not.toContain("PRIVATE-FREE-TEXT");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz zapis do odzyskania", exact: true }).focus();
  await page.keyboard.press("Enter");
  expect(await readFile((await (await download).path())!, "utf8")).toBe(original);
  await expect(
    page.getByRole("button", { name: "Pobierz zapis do odzyskania", exact: true }),
  ).toBeFocused();
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBe(original);
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({ path: `artifacts/readiness/recovery-${width}.png`, fullPage: true });
  }
});

test("help is reachable from the public footer and fits narrow screens", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Pomoc", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Pomoc podczas ćwiczeń" })).toBeVisible();
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({ path: `artifacts/readiness/settings-${width}.png`, fullPage: true });
  }
});
