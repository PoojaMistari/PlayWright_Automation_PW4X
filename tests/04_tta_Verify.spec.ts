import { test, expect} from '@playwright/test'

test('Verify the TheTestingAcademy works',async ({ page }) => {
      await page.goto("https://sdet.live");
});