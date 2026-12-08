import {test,expect} from '@playwright/test';

test('Verify the make appointment functionality',async({page})=>{

    page.goto("https://katalon-demo-cura.herokuapp.com/",{
        referer:"https://www.google.com/",
        waitUntil:"load"

    });
    //make appontment
    await page.locator('#btn-make-appointment').click();

    //username
    let username=page.locator('#txt-username');
    await username.fill("John Doe");

    //password
    let password=page.locator('#txt-password');
    await password.fill("ThisIsNotAPassword");

    //login
    await page.locator('#btn-login').click();
    //page.waitForTimeout(3000);

    const makeAppintmentHeading=page.locator('h2');
    await expect(makeAppintmentHeading).toBeVisible();
    await expect(makeAppintmentHeading).toHaveText("Make Appointment");
})
