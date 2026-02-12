import { Given, When, Then, After, Before, BeforeStep, AfterStep } from '@cucumber/cucumber';
import { chromium, Browser, BrowserContext, Page, expect } from '@playwright/test';
import * as path from 'path';
import { execSync } from 'child_process';

let browser: Browser;
let context: BrowserContext;
let page: Page;

Before(async () => {
    const harRelativePath = 'dist/har/example.har';

    browser = await chromium.launch({ headless: true });
    context = await browser.newContext({
        recordHar: {
            path: harRelativePath,
        }
    });

    page = await context.newPage();
});


async function transaction<T>(name: string, action: () => Promise<T>): Promise<T> {
    if (page) {
        await page.request.get(`http://transaction-marker/start?name=${encodeURIComponent(name)}`).catch(() => { });
    }
    try {
        return await action();
    } finally {
        if (page) {
            await page.request.get(`http://transaction-marker/end?name=${encodeURIComponent(name)}`).catch(() => { });
        }
    }
}

After(async () => {
    if (context) {
        await context.close();
    }
    if (browser) {
        await browser.close();
    }

    const harRelativePath = 'dist/har/example.har';
    // We pass relative path to the generator as it runs from workspace root
    try {
        console.log('Generating LoadRunner script...');
        // Ensure we pass the flag --verbose to see failure details if any
        execSync(`npx nx g @nx-workspace/devkit:loadrunner --harPath="${harRelativePath}" --outputDir="dist/loadrunner"`, { stdio: 'inherit' });
    } catch (e) {
        console.error('Failed to generate LoadRunner script:', e);
    }
});

Given('I open the browser', async () => {
    // Browser is already opened in Before hook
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
