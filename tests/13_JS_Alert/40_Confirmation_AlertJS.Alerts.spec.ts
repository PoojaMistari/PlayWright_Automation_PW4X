import { test, expect } from '@playwright/test';

test('Handle JS Alert', async ({ page }) => {

    await page.goto('https://the-internet.herokuapp.com/javascript_alerts');


    // Register for the dialog listner
    page.once('dialog', async dialog => {
        console.log(dialog.type());
        console.log(dialog.message());
        await dialog.accept();
        //    await dialog.dismiss();
    });

    // Trigger the alert
        await page.getByText('Click for JS Confirm').click();


      // Verify the result
      await expect(page.locator('#result'))
        .toHaveText('You clicked: Ok');

        //    await expect(page.locator('#result'))
      //  .toHaveText('You clicked: Cancel');


});
