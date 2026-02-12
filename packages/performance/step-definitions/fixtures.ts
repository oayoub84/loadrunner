import { Before, After, setDefaultTimeout, ITestCaseHookParameter } from '@cucumber/cucumber';
import { chromium, Browser, BrowserContext, Page } from '@playwright/test';
import { execSync } from 'child_process';
import * as path from 'path';

setDefaultTimeout(60 * 1000);

export let browser: Browser;
export let context: BrowserContext;
export let page: Page;

let currentFeatureName: string;

Before(async function (this: any, { pickle, gherkinDocument }: ITestCaseHookParameter) {
    // Extract feature file name without extension for per-feature output
    const featureUri = gherkinDocument?.uri || pickle.uri;
    currentFeatureName = path.basename(featureUri, '.feature');

    const harRelativePath = `dist/har/${currentFeatureName}.har`;

    browser = await chromium.launch({ headless: true });
    context = await browser.newContext({
        recordHar: {
            path: harRelativePath,
        }
    });

    page = await context.newPage();
});

export async function transaction<T>(name: string, action: () => Promise<T>): Promise<T> {
    if (page) {
        await page.request.get(`http://transaction-marker/start?name=${encodeURIComponent(name)}`, { timeout: 500 }).catch(() => { });
    }
    try {
        return await action();
    } finally {
        if (page) {
            await page.request.get(`http://transaction-marker/end?name=${encodeURIComponent(name)}`, { timeout: 500 }).catch(() => { });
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

    const harRelativePath = `dist/har/${currentFeatureName}.har`;
    const outputDir = `dist/loadrunner/${currentFeatureName}`;

    // We pass relative path to the generator as it runs from workspace root
    try {
        console.log(`Generating LoadRunner script for "${currentFeatureName}"...`);
        execSync(`npx nx g @nx-workspace/devkit:loadrunner --harPath="${harRelativePath}" --outputDir="${outputDir}"`, { stdio: 'inherit' });
    } catch (e) {
        console.error('Failed to generate LoadRunner script:', e);
    }
});
