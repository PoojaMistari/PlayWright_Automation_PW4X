import {test , expect , Locator} from '@playwright/test';

const URL = 'https://app.thetestingacademy.com/playwright/widgets/svg';

test("Verify the SVG element ",async({page})=>{
    await page.goto(URL);

   // await page.getByRole('button',{name:'Amber rectangle',exact : true}).click();

    // await page.getByRole('button',{name : /Q3 bar/}).click();
    // await page.getByTestId('bar-q3').click();
    await page.getByLabel(/Q3 bar/).click();

    await page.getByRole('radio', { name: '4 stars' }).click();

    await page.pause();

});
