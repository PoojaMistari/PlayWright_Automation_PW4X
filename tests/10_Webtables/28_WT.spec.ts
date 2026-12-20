import {test , expect} from '@playwright/test';

test('Verify the TestCase',async({page})=>{

    await page.goto("https://awesomeqa.com/webtable1.html");

    const row=page.locator('table[summary="Sample Table"] tbody tr');
    const rowCount= await row.count();

    for(let i=0;i<rowCount;i++){
        const rowsData = await row.nth(i).locator('td').allInnerTexts();
        console.log(`Row ${i + 1}:`, rowsData);
    }

});