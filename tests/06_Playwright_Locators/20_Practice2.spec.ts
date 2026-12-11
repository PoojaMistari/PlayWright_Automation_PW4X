import {test , expect, Locator } from '@playwright/test';

test('Verify salesforce login with wrong credentials', async({page}) => {

    await page.goto('https://login.salesforce.com/?login=1');

    //await page.getByRole('link', { name: 'Log In with Username' }).click();

    let userName:Locator=page.getByRole('textbox',{name: "Username", exact: true});
    await userName.fill("hkhghjjb");

    let loginButton:Locator=page.getByRole('button',{name: "Log In", exact: true});
    await loginButton.click();

    expect(await page.getByText('Error: Please enter your password.').textContent()).toEqual('Error: Please enter your password.');

});