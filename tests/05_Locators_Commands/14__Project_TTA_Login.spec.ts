import {test,expect} from '@playwright/test';

test('Verify the Student Login Page',async({page})=>{

    page.goto("https://app.thetestingacademy.com/playwright/multiple_element_filter",{
        referer:"https://www.google.com/",
        waitUntil:"load"

    });

    let studentEmail=page.locator('#email');
    await studentEmail.fill("pujawagh01@gmail.com");

    let studentPassword=page.locator('#password');
    await studentPassword.fill("puja@123");

    await page.locator('input[type="checkbox"]').check();

    let loginButton=page.locator('button[type="submit"]');
    await loginButton.click();

    await page.waitForTimeout(3000);
})