import {test , expect} from '@playwright/test';

test('Verify page loaded',async({page})=>{
    await page.goto('https://app.thetestingacademy.com/playwright/multiple_element_filter',{
        timeout:8000,
        waitUntil:'load',
        referer:'www.google.com'

    }
)

});