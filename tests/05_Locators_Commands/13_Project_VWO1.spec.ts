import { test, expect, Locator } from '@playwright/test';

test('test', async ({ page }) => {
       await page.goto('https://wingify.com/free-trial/');

        let inputEmail:Locator=page.locator("#free-trial-step1-email");
        await inputEmail.fill("abc@gmail.com");

        let checkBox1:Locator=page.locator("#free-trial-step1-gdpr-consent-checkboxcu-marketing-consent-checkbox");
        await checkBox1.check();

        let checkBox2:Locator=page.locator("#free-trial-step1-gdpr-consent-checkboxcu-gdpr-consent-checkbox");
        await checkBox2.check();

        let submitButton:Locator=page.locator("//span[contains(text(),'Create a Free Trial Account')]");
        await submitButton.click();

        //await page.waitForTimeout(3000);

        let error_element = page.locator('form[name="free-trial-step1"] div.invalid-reason');
        let error_msg_text = await error_element.innerText();
        console.log(error_msg_text);

        expect(error_element).toContainText("gmail.com doesn't look like a business domain. Please use your business email.");

});