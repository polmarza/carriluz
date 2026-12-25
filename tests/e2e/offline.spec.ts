import { expect, test } from '@playwright/test';

test('M-07: el manifiesto permite instalarla', async ({ request }) => {
  const manifest = await (await request.get('/manifest.webmanifest')).json();
  expect(manifest.display).toBe('standalone');
  expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toEqual(
    expect.arrayContaining(['192x192', '512x512']),
  );
  for (const icon of manifest.icons) expect((await request.get(icon.src)).ok()).toBe(true);
});

test('M-07: tras la primera visita funciona sin conexión', async ({ page, context, browserName }) => {
  // Playwright solo deja cortar la red de un service worker en Chromium.
  test.skip(browserName !== 'chromium', 'No se puede simular fuera de Chromium');
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  expect(errors).toEqual([]); // Incluye cualquier bloqueo de la CSP de producción.

  await context.setOffline(true);
  await page.reload();
  await page.locator('#text').fill('sin red');
  await expect(page.locator('#count')).toHaveText('2 palabras');
  expect(await page.evaluate(() => document.fonts.check('20px "Courier Prime"'))).toBe(true);
  await page.reload();
  await expect(page.locator('#text')).toHaveValue('sin red');
});
