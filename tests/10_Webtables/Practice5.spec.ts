import {test,expect,Locator} from '@playwright/test';

test("Verify Luca Greco in Page 2 and print his Role and email_id",async({page})=>{

    await page.goto("https://app.thetestingacademy.com/playwright/tables/webtable");

    await page.waitForTimeout(3000);

    const nextPage=await page.locator("//button[@data-testid='page-2']").click();

});