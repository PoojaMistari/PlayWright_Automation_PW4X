import {test , expect, Locator} from '@playwright/test';

test('Verify cura healthcare service by wrong credentials ', async({page}) => {

    await page.goto('https://katalon-demo-cura.herokuapp.com/');

    await page.getByRole('link',{name: 'Make Appointment'}).click();

    let userName:Locator = page.getByLabel("Username",{exact :true});
    await userName.fill("hkhghjjb");

    let password:Locator = page.getByLabel("Password",{exact :true});
    await password.fill("Thissword");

    let button:Locator = page.getByRole('button', { name : "Login"});
    await button.click();

    await expect(
        page.getByText('Login failed! Please ensure the username and password are valid.', { exact: true })
    ).toBeVisible();

});