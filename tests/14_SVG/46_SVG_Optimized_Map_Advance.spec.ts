import { test, expect, Locator } from '@playwright/test';

const URL = "https://simplemaps.com/svg/country/in";


test('Verify the SVG elements', async ({ page }) => {
    await page.goto(URL);

    let allStates = await page.locator('path').all();
    for (const state of allStates) {
        const className = await state.getAttribute('class');
            if (className?.endsWith('UP')) { // checks if stateEnd ends with 'UP'
                await state.click();
                console.log("Clicked on UP");
            }

    }


});