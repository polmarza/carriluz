import { expect, test, type Page } from '@playwright/test';
import { expectCaretAt, geometry, start } from './helpers';

test('M-01 M-02: el carrito sigue al cursor y la línea actual se apoya en el carril', async ({ page }) => {
  await start(page);
  await expectCaretAt(page, 0, 0);
  await page.keyboard.type('Llovía');
  await expectCaretAt(page, 0, 6);
  await page.keyboard.press('Enter');
  await expectCaretAt(page, 1, 0);
  await page.keyboard.type('Año');
  await page.keyboard.press('Backspace');
  await expectCaretAt(page, 1, 2);
  await page.keyboard.press('ArrowUp');
  await expectCaretAt(page, 0, 2);
  await page.keyboard.press('ArrowLeft');
  await expectCaretAt(page, 0, 1);
});

test('M-01: las líneas partidas por el margen miden lo mismo que en el campo de texto', async ({ page }) => {
  await start(page);
  // Palabras de 9 letras y espacio: caben enteras y la columna se puede calcular.
  await page.keyboard.insertText('palabras1 '.repeat(20) + 'palabras1');
  const g = await geometry(page);
  const width = await page.locator('#text').evaluate((e) => e.clientWidth);
  const perLine = Math.floor((Math.floor(width / g.char + 0.01) + 1) / 10);
  const row = Math.floor(20 / perLine);
  await expectCaretAt(page, row, (20 % perLine) * 10 + 9);
});

test('M-01: tildes, emojis y pegar varias líneas no descolocan el papel', async ({ page }) => {
  await start(page);
  await page.keyboard.insertText('ñandú 🙂 café\n\n\nuna línea larguísima '.repeat(12) + '\nfin');
  const rows = await page.locator('#text').evaluate((e) => e.clientHeight / parseFloat(getComputedStyle(e).lineHeight));
  expect(rows % 1).toBeLessThan(0.05);
  await expectCaretAt(page, Math.round(rows) - 1, 3);
});

test('M-02: el carrito sigue en su sitio al cambiar el tamaño', async ({ page }) => {
  await start(page);
  await page.keyboard.type('Uno dos');
  await page.setViewportSize({ width: 700, height: 420 });
  await expectCaretAt(page, 0, 7);
  await page.setViewportSize({ width: 360, height: 640 });
  await expectCaretAt(page, 0, 7);
});

test('releer suelta el papel y escribir lo devuelve al carril', async ({ page, isMobile }) => {
  test.skip(isMobile, 'La rueda del ratón no existe en móvil');
  await start(page);
  await page.keyboard.insertText('línea\n'.repeat(60));
  await expectCaretAt(page, 60, 0);
  await page.mouse.move(300, 200);
  await page.mouse.wheel(0, -900);
  await expect(page.locator('#app')).toHaveClass(/reading/);
  await expect.poll(async () => (await geometry(page)).field.top).toBeGreaterThan(-1500);
  await page.keyboard.type('a');
  await expect(page.locator('#app')).not.toHaveClass(/reading/);
  await expectCaretAt(page, 60, 1);
});

test('M-03: la lámpara se ve, se apaga y se recuerda', async ({ page }) => {
  await start(page);
  const beam = page.locator('.beam');
  await expect(beam).toHaveCSS('opacity', '1');
  await expect(beam).toHaveCSS('background-image', /radial-gradient/);
  await page.getByRole('button', { name: 'Lámpara' }).click();
  await expect(beam).toHaveCSS('opacity', '0');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Lámpara' })).toHaveAttribute('aria-pressed', 'false');
  await expect(beam).toHaveCSS('opacity', '0');
});

/** Cuenta los ruidos lanzados: es lo que se oye, sin depender de que haya altavoces. */
async function spySound(page: Page) {
  await page.addInitScript(() => {
    (window as any).hits = 0;
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      (window as any).hits++;
      return start.apply(this, args);
    };
  });
}

test('M-04: cada tipo de tecla suena distinto y en silencio no suena nada', async ({ page }) => {
  await spySound(page);
  await start(page);
  const hits = async (key: string) => {
    const before = await page.evaluate(() => (window as any).hits);
    await page.keyboard.press(key);
    return (await page.evaluate(() => (window as any).hits)) - before;
  };
  const counts = [await hits('a'), await hits('Space'), await hits('Backspace'), await hits('Enter')];
  expect(counts).toEqual([3, 1, 2, 8]);
  await page.getByRole('button', { name: 'Sonido' }).click();
  await page.locator('#text').focus();
  expect(await hits('a')).toBe(0);
  expect(await hits('Enter')).toBe(0);
});

test('S-01: el contador coincide con el texto', async ({ page }) => {
  await start(page);
  await expect(page.locator('#count')).toHaveText('0 palabras');
  await page.keyboard.type('Hola');
  await expect(page.locator('#count')).toHaveText('1 palabra');
  await page.keyboard.type(' otra vez');
  await expect(page.locator('#count')).toHaveText('3 palabras');
});

test('M-08: en pantallas estrechas no hay desplazamiento horizontal ni zoom', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Solo en móvil');
  await start(page);
  // Altura que queda con el teclado abierto.
  await page.setViewportSize({ width: 393, height: 380 });
  await page.keyboard.insertText('una línea que da la vuelta en el móvil '.repeat(6));
  // El navegador avisa del cambio de altura con un poco de retraso.
  const bottom = () => page.evaluate(() => document.querySelector('.body')!.getBoundingClientRect().bottom);
  await expect.poll(bottom).toBeLessThan(380);
  const m = await page.evaluate(() => ({
    wide: document.documentElement.scrollWidth - innerWidth,
    font: parseFloat(getComputedStyle(document.querySelector('#text')!).fontSize),
    bar: document.querySelector('.bar')!.getBoundingClientRect(),
  }));
  expect(m.wide).toBeLessThanOrEqual(0);
  expect(m.font).toBeGreaterThanOrEqual(16);
  expect(m.bar.top).toBeGreaterThanOrEqual(0);
  expect(m.bar.left).toBeGreaterThanOrEqual(0);
});

test('un texto de 20.000 palabras sigue respondiendo al teclear', async ({ page }) => {
  await start(page);
  // Más allá, el límite lo pone el textarea del navegador: ver docs/architecture.md.
  await page.keyboard.insertText(('palabra '.repeat(100).trim() + '\n').repeat(200));
  const ms = await page.evaluate(() => {
    const field = document.querySelector<HTMLTextAreaElement>('#text')!;
    const t = performance.now();
    for (let i = 0; i < 10; i++) {
      field.setRangeText('a', field.value.length, field.value.length, 'end');
      field.dispatchEvent(new InputEvent('input'));
    }
    return (performance.now() - t) / 10;
  });
  expect(ms).toBeLessThan(100);
});
