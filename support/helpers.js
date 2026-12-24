import { expect } from '@playwright/test';

export const ascending = (list) => [...list].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
export const descending = (list) => ascending(list).reverse();
export const money = (number) => `$${number.toFixed(2)}`;

// Reads the list again until it is in the wanted order or the time is over.
export async function expectOrder(read, order, timeout = 10_000) {
  await expect(async () => {
    const list = await read();
    expect(list.length).toBeGreaterThan(1);
    expect(list).toEqual(order(list));
  }).toPass({ timeout });
}

// For a bug that is already reported and still open.
// The check inside describes the CORRECT behaviour, so today it must fail.
// - It fails:  the bug is still there, and the test passes.
// - It passes: the bug looks fixed, and the test fails to tell us.
// - Any other error (for example a button that is gone) is a real problem.
export async function expectStillBroken(check) {
  try {
    await check();
  } catch (error) {
    if (/expect\(/.test(String(error.message))) return;
    throw error;
  }
  throw new Error('This bug looks fixed. Re-test it by hand and close the bug report.');
}
