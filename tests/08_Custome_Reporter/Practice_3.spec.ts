import { test, expect } from '@playwright/test';

test('Verify Browserstack add to cart success', async ({ page }) => {
  await page.goto('https://bstackdemo.com/signin');
  await page.locator('#react-select-2-input').fill('demouser');
  await page.locator('#react-select-2-option-0-0').click();

  await page.locator('#react-select-3-input').fill('testingisfun99');
  await page.locator('#react-select-3-option-0-0').click();

  await page.getByRole('button', { name: 'Log In' }).click();

  await page.goto('https://bstackdemo.com/?signin=true');

  await page.locator('[id="1"]').getByText('Add to cart').click();
  await page.getByText('Checkout').click();

  await page.getByRole('textbox', { name: 'First Name' }).click();
  await page.getByRole('textbox', { name: 'First Name' }).fill('pooja');

  await page.getByRole('textbox', { name: 'Last Name' }).click();
  await page.getByRole('textbox', { name: 'Last Name' }).fill('varma');

  await page.getByRole('textbox', { name: 'Address' }).click();
  await page.getByRole('textbox', { name: 'Address' }).fill('abc street,india');

  await page.getByRole('textbox', { name: 'Postal Code' }).click();
  await page.getByRole('textbox', { name: 'Postal Code' }).fill('234543');

  await page.getByRole('textbox', { name: 'State/Province' }).click();
  await page.getByRole('textbox', { name: 'State/Province' }).fill('pune');

  await page.getByRole('button', { name: 'Submit' }).click();
  await page.locator('[data-test="shipping-address-heading"]').click();

  await page.waitForTimeout(2000);
  
  await expect(page.locator('[data-test="shipping-address-heading"]')).toContainText('Your Order has been successfully placed.');
});