import { test, expect } from '@playwright/test';

test('dashboard renders the SONORA learning ecosystem', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Understand sound/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /Textbook Library/i }).first()).toBeVisible();
  await expect(page.getByText('12', { exact: true }).first()).toBeVisible();
});

test('language selector localizes navigation', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Language').selectOption('si');
  await expect(page.getByRole('link', { name: 'පාඨ පොත් පුස්තකාලය' }).first()).toBeVisible();
  await page.getByLabel('Language').selectOption('ta');
  await expect(page.getByRole('link', { name: 'பாடப்புத்தக நூலகம்' }).first()).toBeVisible();
});

test('library search and chapter progress work', async ({ page }) => {
  await page.goto('/library/');
  await page.getByPlaceholder('Search pitch, EQ, LUFS, modes…').fill('EQ');
  await expect(page.getByRole('link', { name: /Equalization and Parametric Filters/i })).toBeVisible();
  await page.getByRole('link', { name: /Equalization and Parametric Filters/i }).click();
  await expect(page.getByRole('heading', { name: /Equalization and Parametric Filters/i })).toBeVisible();
  await page.getByRole('button', { name: /Mark complete/i }).click();
  await expect(page.getByRole('button', { name: /Completed/i })).toBeVisible();
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem('sonora.state.v1') || '{}'));
  expect(state.progress['eq-fundamentals'].percent).toBe(100);
});

test('theory studio and audio lab controls render and respond', async ({ page }) => {
  await page.goto('/theory/');
  await expect(page.getByRole('heading', { name: /Music Theory Studio/i })).toBeVisible();
  await page.getByRole('button', { name: 'Play C4' }).click();
  await page.getByLabel('Root note').selectOption('D');
  await page.getByRole('button', { name: /Play scale/i }).click();
  await page.goto('/lab/');
  await expect(page.getByRole('heading', { name: /Audio Engineering Lab/i })).toBeVisible();
  await page.getByLabel('Frequency', { exact: true }).fill('1200');
  await expect(page.getByLabel('Frequency', { exact: true })).toHaveValue('1200');
  await page.getByRole('button', { name: /Analysis & Metering/i }).click();
  await expect(page.getByText('Sample peak', { exact: true })).toBeVisible();
});

test('grounded tutor returns a chapter citation', async ({ page }) => {
  await page.goto('/tutor/');
  await page.getByLabel('Your question').fill('How does compression work?');
  await page.getByRole('button', { name: /Ask tutor/i }).click();
  await expect(page.getByText(/Based on the approved SONORA textbook/i)).toBeVisible();
  await expect(page.getByRole('link', { name: /Compression and Dynamics Control/i })).toBeVisible();
});

test('audio graph starts, stops, and restarts without browser errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/lab/');
  const start = page.getByRole('button', { name: /Start EQ demo/i });
  await start.click();
  await expect(page.getByText('Graph running', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: /Stop audio/i }).click();
  await start.click();
  await expect(page.getByText('Graph running', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: /Stop audio/i }).click();
  expect(errors).toEqual([]);
});

test('signed-out admin is protected and account form is available', async ({ page }) => {
  await page.goto('/admin/');
  await expect(page.getByRole('heading', { name: /Sign in to continue/i })).toBeVisible();
  await page.goto('/account/');
  await expect(page.getByLabel('Email')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
});
