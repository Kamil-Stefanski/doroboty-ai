import { expect, test } from "@playwright/test";
import { createServer, type ViteDevServer } from "vite";
import { gunzipSync } from "node:zlib";

let server: ViteDevServer;
let origin: string;

test.beforeAll(async () => {
  server = await createServer({ server: { host: "127.0.0.1", port: 0, strictPort: false } });
  await server.listen();
  origin = server.resolvedUrls!.local[0];
});

test.afterAll(async () => {
  await server?.close();
});

test("installed SDK masks autocapture and real replay before transport", async ({ page }) => {
  const payloads: { path: string; body: string }[] = [];
  const unexpected: string[] = [];
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "posthog.invalid") {
      const request = route.request();
      const bytes = request.postDataBuffer();
      const raw =
        bytes?.[0] === 0x1f && bytes[1] === 0x8b
          ? gunzipSync(bytes).toString("utf8")
          : (bytes?.toString("utf8") ?? "");
      let body = raw;
      if (!raw.startsWith("{") && !raw.startsWith("[")) {
        const data = new URLSearchParams(raw).get("data");
        if (data) body = Buffer.from(data, "base64").toString("utf8");
      }
      payloads.push({ path: url.pathname, body });
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({
          sessionRecording: { endpoint: "/s/", sampleRate: 1, minimumDurationMilliseconds: 0 },
          autocapture_opt_out: false,
          featureFlags: {},
          supportedCompression: [],
        }),
      });
    } else if (url.origin === new URL(origin).origin) {
      await route.continue();
    } else {
      unexpected.push(url.origin);
      await route.abort();
    }
  });
  await page.goto(
    `${origin}tests/fixtures/analytics.html?PRIVATE_CANARY_QUERY#/PRIVATE_CANARY_HASH`,
  );
  await expect.poll(() => page.evaluate(() => document.readyState)).toBe("complete");
  expect(errors).toEqual([]);
  await expect
    .poll(() =>
      page.evaluate(() =>
        (
          window as unknown as {
            analyticsFixture?: { recording: () => boolean };
          }
        ).analyticsFixture?.recording(),
      ),
    )
    .toBe(true);
  await page.getByRole("textbox", { name: "Answer", exact: true }).fill("PRIVATE_CANARY_TYPED");
  await page.getByRole("textbox", { name: "Note", exact: true }).fill("PRIVATE_CANARY_NEW_NOTE");
  await page.getByRole("button", { name: "PRIVATE_CANARY_CLICK", exact: true }).click();
  await page.getByLabel("CV", { exact: true }).setInputFiles({
    name: "PRIVATE_CANARY_CV.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("PRIVATE_CANARY_CV_BODY"),
  });
  await page.evaluate(() => {
    document.querySelector("p")!.textContent = "PRIVATE_CANARY_RENDERED";
    console.log("PRIVATE_CANARY_CONSOLE");
  });
  await expect.poll(() => payloads.some(({ body }) => body.includes('"$autocapture"'))).toBe(true);
  await page.evaluate(() =>
    (window as unknown as { analyticsFixture: { stop: () => void } }).analyticsFixture.stop(),
  );
  await expect.poll(() => payloads.some(({ body }) => body.includes('"$snapshot"'))).toBe(true);
  const events = payloads.filter(({ body }) => /\$autocapture|\$snapshot|\$pageview/.test(body));
  expect(events.length).toBeGreaterThan(2);
  expect(events.map(({ body }) => body).join("\n")).not.toContain("PRIVATE_CANARY");
  expect(events.map(({ body }) => body).join("\n")).toContain("phc_offline_masked_only");
  expect(events.some(({ body }) => body.includes('"tag_name":"button"'))).toBe(true);
  expect(events.some(({ body }) => body.includes('"type":2'))).toBe(true);
  expect(events.some(({ body }) => body.includes('"source":5'))).toBe(true);
  expect(events.some(({ body }) => body.includes('"$pageview"'))).toBe(true);
  expect(events.some(({ body }) => body.includes("[ukryte]"))).toBe(true);
  expect(unexpected).toEqual([]);
});
