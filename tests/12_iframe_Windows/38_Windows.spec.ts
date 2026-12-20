//Test Scenario
// Practice URL: https://the-internet.herokuapp.com/windows
// 1. Open the application.
// 2. Click on Click Here.
// 3. A new window opens.
// 4. Verify the text New Window.
// 5. Close the child window.
// 6. Return to the parent window.
// 7. Verify the text Opening a new window.


import { test, expect } from '@playwright/test';

test('Window Switching in Playwright', async ({ page }) => {

    // Step 1 - Open the parent window
    await page.goto('https://the-internet.herokuapp.com/windows');

      // Step 2 - Listen for the new window
    const newPagePromise = page.waitForEvent('popup');


    // Step 3 - Click the link
    await page.getByText('Click Here').click();

    // Step 4 - Capture the child window
    const newPage = await newPagePromise;

       // Step 5 - Print child window URL and title
    console.log(await newPage.title());
    console.log(newPage.url());

      // Step 6 - Verify child window text
    await expect(newPage.locator('h3')).toHaveText('New Window');

    // Step 7 - Close the child window
    await newPage.close();

      // Step 8 - Verify parent window text
    await expect(page.locator('h3')).toHaveText('Opening a new window');



});