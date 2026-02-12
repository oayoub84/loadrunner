import { Given, When, Then } from '@cucumber/cucumber';
import { page, transaction } from './fixtures';

Given('I am on the home page', async () => {
    await transaction('Open Home Page', async () => {
        await page.goto('http://localhost:4200');
    });
});

When('I click on properties', async () => {
    await transaction('Click Properties', async () => {
        await Promise.all([
            page.waitForNavigation({ waitUntil: 'load' }),
            page.click('[data-testid="properties-link"]'),
        ]);
    });
});

Then('I click on contact', async () => {
    await transaction('Click Contact', async () => {
        await Promise.all([
            page.waitForNavigation({ waitUntil: 'load' }),
            page.click('[data-testid="contact-link"]'),
        ]);
    });
});
