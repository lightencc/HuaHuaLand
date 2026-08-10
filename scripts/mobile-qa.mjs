import { chromium } from "playwright";

const url = process.argv[2] || "http://127.0.0.1:8080/";
const out = process.argv[3] || "/workspace/screenshots/garden-mobile.png";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});

const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});

await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(3000);

await page.screenshot({ path: out, fullPage: false });

// Try night via evaluate store if button hard to find
const buttons = await page.locator("header button").count();
const labels = await page.evaluate(() =>
  [...document.querySelectorAll("button")].map((b) => b.getAttribute("aria-label")).filter(Boolean),
);

// Click by position top-right if needed
try {
  const btn = page.locator('button[aria-label*="夜间"], button[aria-label*="日间"]').first();
  if (await btn.count()) {
    await btn.click({ timeout: 5000 });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: "/workspace/screenshots/garden-night.png", fullPage: false });
  }
} catch (e) {
  errors.push("night click: " + String(e));
}

const overflow = await page.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  clientWidth: document.documentElement.clientWidth,
  bodyScroll: document.body.scrollWidth,
}));

console.log(JSON.stringify({ errors, overflow, buttons, labels, screenshot: out }, null, 2));
await browser.close();
