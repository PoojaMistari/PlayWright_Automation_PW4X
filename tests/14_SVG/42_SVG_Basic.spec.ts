import {test,expect ,Locator} from '@playwright/test';

const URL = 'https://www.flipkart.com/search';

test("Verify the SVG elements",async({page})=>{
    await page.goto(URL);
    await page.locator("//input[@name='q']").fill("macmini");

    const svgElement:Locator=await page.locator('svg');
    await svgElement.first().click();

    await page.waitForTimeout(5000);

    const titleResult:Locator=page.locator("//div[contains(@data-id,'CPU') or contains(@data-id,'ACC') or contains(@data-id,'COM') or contains(@data-id,'MP')]/div/a[2]");

    for(let i=0;i<await titleResult.count();i++){
         const title: string | null = await titleResult.nth(i).textContent();
            console.log(title);

    }




})