import {test , expect, Locator} from '@playwright/test';

test('Verify the error message in wingify login page', async ({page}) => {

    await page.goto('https://app.wingify.com/#/login');

    let userName:Locator = page.getByRole('textbox',{name:'Email address'});
    await userName.fill('hsdddsdshgdsfds');

    let password:Locator = page.getByRole('textbox',{name:'Password'});
    await password.fill('sdsdsdsdsdsd');

    await page.getByRole('button', { name: 'Sign in', exact: true });

    await page.pause();

});