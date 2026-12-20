import {test} from '@playwright/test';

test("Navigate to above URL and check the checkbox before Kabir Khan",async({page})=>{

    await page.goto("https://app.thetestingacademy.com/playwright/webtable");
    await page.waitForTimeout(3000);

    const kabirKhan= page.locator('table tr').filter({
        hasText : "Kabir.Khan"
    });
      await kabirKhan.locator('//td[1]/input').check();
      await page.pause();
});
