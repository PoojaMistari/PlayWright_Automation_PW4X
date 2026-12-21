import {test , expect , Locator} from '@playwright/test';

const URL = 'https://app.thetestingacademy.com/playwright/widgets/svg';

test("'Verify the SVG elements",async({page})=>{
    await page.goto(URL);

    const circleShape:Locator=page.locator('#circle-blue');
    await circleShape.click();

    const output=await page.locator('#shapes-output').innerText();
     expect(output).toContain('Blue circle');

    await page.pause();

});
