import { mkdir, readdir } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import config from './config.ts';

export async function waitForPopup(page: Page, action: () => Promise<void>) {
  let popup: Page | null = null;

  // Race condition prevents the popup from being opened
  // so brute forcing the action will do the trick
  for (let i = 0; i < 5; i++) {
    if (popup) {
      break;
    }

    await page.waitForTimeout(500);
    const popupPromise = page.waitForEvent('popup');

    await action().catch(() => null);

    popup = await popupPromise.catch(() => null);
  }

  return popup;
}

export async function takeScreenshot(page: Page) {
  const user = config.auth.googleLogin.email.split('@')[0];
  const folderPath = `${config.screenshotsPath}/notion/${user}`;

  const folderExists = await readdir(folderPath)
    .then((files) => files.length > 0)
    .catch(() => false);

  if (!folderExists) {
    await mkdir(folderPath, { recursive: true });
  }

  await page
    .getByRole('tabpanel', { name: 'People' })
    .screenshot({ path: `${folderPath}/${Date.now()}.png` });
}
