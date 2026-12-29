import { test, expect, type Page } from "@playwright/test";
import { contributionPackets } from "../../src/features/prototype/contribution";
import { STORAGE_KEY } from "../../src/features/prototype/storage";

async function prepare(page: Page, variant: "card" | "sources") {
  await page.goto("/#/auth/sign-in?audience=employer");
  await page.getByRole("button", { name: "Wejdź jako Karolina Wiśniewska", exact: true }).click();
  await page.goto("/#/app/kandydaci");
  await page.getByRole("link", { name: "Scenariusz karty wkładu" }).click();
  await page.getByRole("button", { name: "Przygotuj przykładowe zgłoszenia" }).click();
  await page.getByLabel("Identyfikator uczestnika", { exact: true }).fill(`PROBA-${variant}`);
  await page.getByRole("combobox", { name: "Wariant", exact: true }).click();
  await page
    .getByRole("option", {
      name: variant === "card" ? "Z kartą wkładu" : "Same materiały",
      exact: true,
    })
    .click();
}

async function fillReview(page: Page, packetIndex: number) {
  for (const [index, activity] of contributionPackets[packetIndex].activities.entries()) {
    await page
      .getByRole("combobox", { name: `Przypisanie: ${activity.text}`, exact: true })
      .click();
    await page
      .getByRole("option", {
        name: ["Kandydat / kandydatka", "Inna osoba / zespół", "Nie da się ustalić"][index],
        exact: true,
      })
      .click();
    await page
      .getByRole("textbox", { name: `Podstawa: ${activity.text}`, exact: true })
      .fill(
        "Podstawa: fragment odpowiedzi opisuje zakres; brakujące autorstwo pozostaje nieustalone.",
      );
  }
}

test("card sources, keyboard tabs and saved attribution survive reload and completion", async ({
  page,
}) => {
  // This journey includes nine responsive checks, screenshots and two reloads.
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 1280, height: 900 });
  await prepare(page, "card");
  await page.getByRole("button", { name: "Oceń zgłoszenie · Lena Mazur", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Karta wkładu", exact: true })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByText("Match Score:", { exact: false })).toHaveCount(0);
  await page.getByRole("button", { name: "Zakończ ocenę", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Oceń każde działanie");
  await expect(page.locator(".contribution-evidence").first().locator("blockquote")).toBeVisible();
  await fillReview(page, 0);
  await page.getByRole("tab", { name: "Karta wkładu", exact: true }).press("End");
  await expect(page.getByRole("tab", { name: "Portfolio", exact: true })).toBeFocused();
  await expect(page.getByRole("tabpanel", { name: "Portfolio", exact: true })).toContainText(
    contributionPackets[0].portfolio,
  );
  await page.getByRole("tab", { name: "Portfolio", exact: true }).press("Home");
  await expect(page.getByRole("tab", { name: "Karta wkładu", exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Zapisz szkic oceny", exact: true }).click();
  const started = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!).contributionTrials[0].startedAt,
    STORAGE_KEY,
  );
  await page.reload();
  await expect(page.getByRole("textbox").first()).toHaveValue(/Podstawa:/);
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).contributionTrials[0].startedAt,
      STORAGE_KEY,
    ),
  ).toBe(started);
  await page.screenshot({ path: "artifacts/contribution-x06/desktop.png", fullPage: true });
  for (const width of [1100, 951, 950, 850, 701, 700, 600, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const tabs = await page.locator(".record-tabs").boundingBox();
    const lastTab = await page.getByRole("tab", { name: "Portfolio", exact: true }).boundingBox();
    expect(lastTab!.x + lastTab!.width).toBeLessThanOrEqual(tabs!.x + tabs!.width + 1);
  }
  await page.screenshot({ path: "artifacts/contribution-x06/mobile-320.png", fullPage: true });
  const headingStyle = await page
    .getByRole("heading", { name: "Karta własnego wkładu", exact: true })
    .evaluate((element) => {
      const style = getComputedStyle(element);
      return { font: style.fontFamily, weight: style.fontWeight, size: style.fontSize };
    });
  expect(headingStyle).toMatchObject({ weight: "400", size: "26px" });
  expect(headingStyle.font).toContain("Geist Serif");
  await page.getByRole("button", { name: "Zakończ ocenę", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Ocena zakończona", exact: true })).toBeFocused();
  await page.reload();
  await expect(page.getByRole("textbox").first()).toBeDisabled();
  await expect(
    page.getByText("Czas od rozpoczęcia do zakończenia:", { exact: false }),
  ).toBeVisible();
});

test("full sources stay beside the card or in a focused mobile reader without losing work", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await prepare(page, "card");
  await page.getByRole("button", { name: "Oceń zgłoszenie · Lena Mazur", exact: true }).click();
  const note = page.getByRole("textbox", {
    name: `Podstawa: ${contributionPackets[0].activities[0].text}`,
    exact: true,
  });
  await note.fill("Niezapisane uzasadnienie powinno przetrwać czytanie źródeł.");
  const openAnswer = page.getByRole("button", {
    name: "Otwórz pełną odpowiedź — Własny wkład",
    exact: true,
  });
  await openAnswer.press("Enter");
  const reader = page.getByRole("complementary", { name: "Źródło: Odpowiedź", exact: true });
  await expect(reader).toBeVisible();
  await expect(reader.locator(".contribution-reader-text")).toHaveText(
    contributionPackets[0].answer,
  );
  await expect(reader.locator("mark")).toHaveText(contributionPackets[0].sources[0].quote);
  await expect(
    reader.getByRole("heading", { name: "Źródło: Odpowiedź", exact: true }),
  ).toBeFocused();
  const sheet = await page.locator(".record-sheet").boundingBox();
  const dock = await reader.boundingBox();
  expect(dock!.x).toBeGreaterThanOrEqual(sheet!.x + sheet!.width);
  await page.screenshot({
    path: "artifacts/contribution-source-access/desktop.png",
    fullPage: true,
  });
  await page.getByRole("tab", { name: "Odpowiedź", exact: true }).click();
  await reader.getByRole("button", { name: "Zamknij źródło", exact: true }).click();
  await expect(page.locator(".record-stage")).toBeFocused();
  await expect(page.getByRole("tab", { name: "Odpowiedź", exact: true })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(note).toHaveValue("Niezapisane uzasadnienie powinno przetrwać czytanie źródeł.");
  await page.getByRole("tab", { name: "Karta wkładu", exact: true }).click();
  await openAnswer.click();
  const openPortfolio = page.getByRole("button", {
    name: "Otwórz całe portfolio — Nie da się ustalić",
    exact: true,
  });
  await openPortfolio.click();
  const portfolio = page.getByRole("complementary", { name: "Źródło: Portfolio", exact: true });
  await expect(portfolio.locator(".contribution-reader-text")).toHaveText(
    contributionPackets[0].portfolio,
  );
  await expect(portfolio.locator("mark")).toHaveText(contributionPackets[0].sources[3].quote);
  await page.keyboard.press("Escape");
  await expect(openPortfolio).toBeFocused();
  for (const width of [1199, 850, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await openPortfolio.click();
    const dialog = page.getByRole("dialog", { name: "Źródło: Portfolio", exact: true });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator(".contribution-reader-text")).toHaveText(
      contributionPackets[0].portfolio,
    );
    await expect(
      dialog.getByRole("heading", { name: "Źródło: Portfolio", exact: true }),
    ).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const bounds = await dialog.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    if (width === 390)
      await page.screenshot({
        path: "artifacts/contribution-source-access/mobile-390.png",
        fullPage: true,
      });
    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("button", { name: "Zamknij źródło", exact: true })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(openPortfolio).toBeFocused();
    await expect(note).toHaveValue("Niezapisane uzasadnienie powinno przetrwać czytanie źródeł.");
  }
});

test("source-only task omits the card, exports answers and blocks another company", async ({
  page,
}) => {
  await prepare(page, "sources");
  await page.getByRole("button", { name: "Oceń zgłoszenie · Adam Lis", exact: true }).click();
  const trialUrl = page.url();
  await expect(page.getByRole("tab", { name: "Karta wkładu", exact: true })).toHaveCount(0);
  await expect(page.locator(".contribution-card")).toHaveCount(0);
  await page.getByRole("tab", { name: "Portfolio", exact: true }).click();
  await expect(page.getByRole("tabpanel", { name: "Portfolio", exact: true })).toContainText(
    contributionPackets[1].portfolio,
  );
  await fillReview(page, 1);
  await page.getByRole("button", { name: "Zakończ ocenę", exact: true }).click();
  await page.getByRole("link", { name: "Wróć do scenariusza", exact: true }).click();
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz zapisane oceny", exact: true }).click();
  expect((await downloadEvent).suggestedFilename()).toBe("oceny-wkladu.json");
  await page.goto("/#/auth/sign-in?audience=employer");
  await page.getByRole("button", { name: "Wejdź jako Tomasz Zieliński", exact: true }).click();
  await page.goto(trialUrl);
  await expect(
    page.getByRole("heading", { name: "Nie znaleziono strony", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".contribution-review")).toHaveCount(0);
});
