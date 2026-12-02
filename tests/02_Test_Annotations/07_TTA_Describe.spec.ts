import{test,expect}from '@playwright/test';

test.describe('Login scenario of TTA Cart',()=>{

    test('Valid Credentials',async({page})=>{
        await page.goto("https://app.thetestingacademy.com/playwright/");
    });
    


test('Invalid Password',async({page})=>{
     await page.goto("https://app.thetestingacademy.com/playwright/");

});

test.fixme('1checkout with Paypal',async({page})=>{
    //never execute this test case;
});

test.skip('checkout with Paypal',async({page})=>{
    //never execute this test case;
});

});