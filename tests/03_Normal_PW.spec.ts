import { chromium, Browser, BrowserContext, Page } from "playwright";
import { expect, test } from "@playwright/test";

test("opens example.com", async ({ page }) => {
  await page.goto("https://example.com");
  await expect(page).toHaveTitle("Example Domain");
});


async function run() {
        let browser: Browser = await chromium.launch( {headless :false});
        let context: BrowserContext = await browser.newContext();
        let page = await context.newPage();

         await page.goto("https://example.com");
         console.log("Title:", await page.title());

        // Cleanup — reverse order
        await page.close();
        await context.close();
        await browser.close();

    

}

run();


// Browser launched
// Context created
// Page opened
// Title: Example Domain