import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { expectCaretAt, start } from './helpers';

const menu = 'Menú';

test('M-05: el texto y el cursor siguen ahí al recargar', async ({ page }) => {
  await start(page);
  await page.keyboard.type('Primera\nSegunda');
  await page.keyboard.press('ArrowLeft');
  await page.reload(); // Sin esperar al guardado diferido.
  await expect(page.locator('#text')).toHaveValue('Primera\nSegunda');
  await expectCaretAt(page, 1, 6);
});

test('M-05: si el navegador no guarda, se avisa', async ({ page }) => {
  await start(page);
  await expect(page.getByRole('alert')).toBeHidden();
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('lleno', 'QuotaExceededError');
    };
  });
  await page.keyboard.type('a');
  await expect(page.getByRole('alert')).toContainText('no está guardando');
});

test('M-06 S-02: la descarga lleva el texto exacto y no las notas', async ({ page }) => {
  // En móvil se abre la hoja de compartir del sistema, que aquí no existe: se prueba la descarga.
  await page.addInitScript(() => Object.defineProperty(navigator, 'canShare', { value: undefined }));
  await start(page);
  const text = 'Lluvia de otoño\n\n  Sangría, «comillas» y 🙂\n';
  await page.keyboard.insertText(text);
  await page.getByRole('button', { name: 'Notas' }).click();
  await page.getByRole('textbox', { name: 'Notas' }).fill('secreto');
  await page.getByRole('button', { name: 'Cerrar' }).click();
  for (const ext of ['.txt', '.md']) {
    await page.getByRole('button', { name: menu }).click();
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: ext }).click(),
    ]);
    expect(file.suggestedFilename()).toBe(`lluvia-de-otono${ext}`);
    expect(await readFile(await file.path(), 'utf8')).toBe(text);
    await page.getByRole('button', { name: 'Cerrar' }).click();
  }
});

test('S-02 S-03: cada documento conserva su texto y sus notas', async ({ page }) => {
  await start(page);
  await page.keyboard.type('Cuento');
  await page.getByRole('button', { name: 'Notas' }).click();
  await page.getByRole('textbox', { name: 'Notas' }).fill('nota del cuento');
  await page.getByRole('textbox', { name: 'Notas' }).press('Escape');
  await page.getByRole('button', { name: menu }).click();
  await page.getByRole('button', { name: 'Nuevo documento' }).click();
  await expect(page.locator('#text')).toHaveValue('');
  await expect(page.locator('#text')).toBeFocused();
  await expect(page.locator('#notes-text')).toHaveValue('');
  await page.keyboard.type('Diario');
  await page.getByRole('button', { name: menu }).click();
  await page.getByRole('button', { name: 'Cuento', exact: true }).click();
  await expect(page.locator('#text')).toHaveValue('Cuento');
  await expect(page.locator('#notes-text')).toHaveValue('nota del cuento');
  await page.reload();
  await expect(page.locator('#text')).toHaveValue('Cuento');
});

test('S-03: borrar pide confirmación', async ({ page }) => {
  await start(page);
  await page.keyboard.type('Borrador');
  await page.getByRole('button', { name: menu }).click();
  await page.getByRole('button', { name: 'Borrar «Borrador»' }).click();
  await page.getByRole('button', { name: 'Conservar' }).click();
  await expect(page.locator('#text')).toHaveValue('Borrador');
  await page.getByRole('button', { name: 'Borrar «Borrador»' }).click();
  await page.getByRole('button', { name: 'Borrar', exact: true }).click();
  await expect(page.locator('#text')).toHaveValue('');
  await page.reload();
  await expect(page.locator('#text')).toHaveValue('');
});

test('S-04 S-05: tema e idioma se cambian y se recuerdan', async ({ page }) => {
  await start(page);
  await page.getByRole('button', { name: menu }).click();
  await page.getByRole('radio', { name: 'Oscuro' }).check();
  await page.getByRole('radio', { name: 'English' }).check();
  await expect(page.getByRole('button', { name: 'New document' })).toBeVisible();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#count')).toHaveText('0 words');
});

test.describe('S-05: otros idiomas', () => {
  test.use({ locale: 'fr-FR' });
  test('salen en inglés', async ({ page }) => {
    await start(page);
    await expect(page.locator('#text')).toHaveAttribute('placeholder', 'Start writing');
  });
});

test('dos pestañas con el mismo documento no se pisan', async ({ page, context }) => {
  await start(page);
  await page.keyboard.type('uno');
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage).length)).toBe(2);
  const other = await context.newPage();
  await start(other);
  await other.keyboard.press('End');
  await other.keyboard.type(' dos');
  await expect(page.locator('#text')).toHaveValue('uno dos');
});
