import { Given, When, Then, After, Before } from '@cucumber/cucumber';
import { chromium, Browser, Page, expect } from '@playwright/test';

let browser: Browser;
let page: Page;

Before(async () => {
    browser = await chromium.launch({ headless: true });
    page = await browser.newPage();
});

After(async () => {
    if (browser) {
        await browser.close();
    }
});

Given('I open the browser', async () => {
    // Browser is already opened in Before hook
});

When('I navigate to {string}', async (url: string) => {
    await page.goto(url);
});

Then('the page title should verify {string}', async (title: string) => {
    await expect(page).toHaveTitle(title);
});
