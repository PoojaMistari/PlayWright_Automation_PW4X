import { test, expect} from '@playwright/test';

test.use({
    screenshot: 'on',   // attach a PNG for every test, pass or fail
    video: 'on',        // record a .webm for every test
    trace: 'on',        // attach a trace.zip for every test
});


test("TTA Cart locked_out_user @epic", async ({ page }) => {

            await page.goto("https://app.thetestingacademy.com/playwright/ttacart/");

           await test.step('step 1 -  enter username', async()=>{

            let username = page.getByPlaceholder("Username",{exact :true});
            await username.fill("locked_out_user");

           });

            let password = page.getByRole("textbox",{name: "Password"});
            await password.fill("tta_secret");

            let button = page.getByRole('button', { name : "Login"});
            await button.click();

            let error_msg = await page.getByRole("alert").textContent();
            console.log(error_msg);

            expect(error_msg).toEqual('Epic sadface: Sorry, this user has been locked out.');


            // await page.pause();





});