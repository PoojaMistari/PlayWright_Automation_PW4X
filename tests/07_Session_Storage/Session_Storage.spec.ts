import { test, expect } from "@playwright/test";
import dotenv from "dotenv";
import { resolve } from "path";

dotenv.config({ path: resolve(__dirname, "../../.env") });

function requireEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }
    return value;
}

test("save authenticated Wingify session", async ({ page, context }) => {
    await page.goto("https://app.wingify.com/#/login");

    await page.fill("#login-username", requireEnv("VWO_USER"));
    await page.fill("#login-password", requireEnv("VWO_PASS"));
    await page.click("#js-login-btn");
    await expect(page).toHaveURL(/#\/(dashboard|home)/, { timeout: 15000 });

    await context.storageState({
        path: resolve(__dirname, "../../user-session.json"),
    });
    console.log("Session saved to user-session.json");
});
