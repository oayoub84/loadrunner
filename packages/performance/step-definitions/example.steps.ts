import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { page, transaction } from './fixtures';

Given('I open the browser', async () => {
    // Browser is already opened in Before hook in fixtures.ts
});

When('I navigate to {string}', async (url: string) => {
    await transaction(`I navigate to ${url}`, async () => {
        await page.goto(url);
    });
});

Then('the page title should verify {string}', async (title: string) => {
    await transaction(`Verify title ${title}`, async () => {
        await expect(page).toHaveTitle(title);
    });
});
