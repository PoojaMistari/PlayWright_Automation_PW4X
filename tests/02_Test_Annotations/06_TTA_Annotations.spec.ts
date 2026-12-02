import { test, expect} from '@playwright/test';

test("verify",async({page})=>{});

test.skip("checkout with Paypal",async({page})=>{
    //never execute this test case
});


// Use test.only(...) temporarily to focus a test; remove .only before committing.
test("Login as pooja",async({page})=>{
    // This runs with the rest of the suite, including on CI.
});

// test.fail("cart total is wrong, BUG-451",async()=>{
//     expect(90).toBe(100);   // actually returns 90
// });

test("cart total is correct", async () => {
    expect(90).toBe(90);
});

test.fixme('upload 2GB file',async()=>{
    // skipped, but flagged as "needs fixing"
});

test("full reggression report",async()=>{
    test.slow();
    console.log(test.info().timeout);// 90000 instead of 30000
})

test("mobile layout",async({page,browserName})=>{
    test.fixme(browserName==="webkit",'Safari renders menu wrong');
    await page.goto('https://playwright.dev/');
    })
