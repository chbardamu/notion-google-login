import type { Locator } from '@playwright/test';
import { chromium, selectors } from 'playwright';
import config from './config.ts';
import { takeScreenshot, waitForPopup } from './functions.ts';

// Part of a hack that enables scraping the user list rows
selectors.setTestIdAttribute('data-index');

const browser = await chromium.launch({
  args: ['--disable-blink-features=AutomationControlled'],
  headless: false
});

const context = await browser.newContext({
  locale: 'en-US'
});

const page = await context.newPage();

console.log(`> Open Notion's login page: https://app.notion.com/login`);

await page.goto('https://app.notion.com/login', {
  waitUntil: 'domcontentloaded'
});

console.log('> Sign in with Google...');

const popup = await waitForPopup(page, () =>
  page.getByRole('button').filter({ hasText: 'Google' }).click()
);

// Fill the email
await popup?.getByRole('textbox').fill(config.auth.googleLogin.email);

// Submit the email
await popup?.getByRole('button').filter({ hasText: 'Next' }).click();

console.log('> Check for login methods...');

// Google could show the passkey screen (like in my case)
const tryAnother = popup?.getByText('Try another way');

const needsAnotherWay = await tryAnother
  ?.waitFor({ state: 'visible', timeout: 5000 })
  .then(
    () => true,
    () => false
  );

if (needsAnotherWay) {
  console.log('> Select the password login method...');
  await tryAnother?.first().click();
  await popup?.getByText('Enter your password').click();
}

console.log('> Login with password...');

// Fill the password
await popup
  ?.getByRole('textbox', { name: /pass/ })
  .fill(config.auth.googleLogin.password);

// Submit the password
await popup?.getByRole('button').filter({ hasText: 'Next' }).click();

// Redirect to the Notion login popup
await popup
  ?.getByRole('button')
  .filter({ hasText: 'Continue' })
  .click()
  .catch(() => null);

console.log('> Open user account...');

// Open user account
await page.getByRole('button').filter({ hasText: /Space/ }).click();

// Open settings modal
await page
  .getByRole('button')
  .filter({ hasText: /Settings/ })
  .click();

// Open people tab
await page.getByRole('tab').filter({ hasText: 'People' }).click();

console.log('> Access the user list...');

// Open members tab
await page.getByRole('tab').filter({ hasText: 'Members' }).click();

// Wait for all rows to be visible
await page.getByTestId(/[0-9]+/).waitFor({ state: 'visible' });

// Notion's user list rows use the 'data-index' attribute
const members = await page.getByTestId(/[0-9]+/).all();

const membersData = await Promise.all(
  members.map(async (member: Locator) => {
    const [name, email, ...rest] = (await member.innerText()).split('\n');
    return { name, email, role: rest.at(-1) };
  })
);

console.log(`> Found ${membersData.length} user(s)`);
console.table(membersData);

await page.waitForTimeout(2000);

console.log('> Take a screenshot of the page... 📸');
await takeScreenshot(page);

console.log('> Done! 🎉');
await browser.close();
