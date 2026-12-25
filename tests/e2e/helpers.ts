import { expect, type Page } from '@playwright/test';

export async function start(page: Page) {
  await page.goto('/');
  // fonts.ready puede resolverse antes de que el navegador pida la fuente.
  await page.evaluate(() => document.fonts.load('20px "Courier Prime"').then(() => undefined));
  await page.locator('#text').focus();
}

/** Distancias en píxeles entre lo que se ve y dónde debería estar. */
export function geometry(page: Page) {
  return page.evaluate(() => {
    const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
    const field = document.querySelector<HTMLTextAreaElement>('#text')!;
    const style = getComputedStyle(field);
    const canvas = document.createElement('canvas').getContext('2d')!;
    canvas.font = `${style.fontSize} "Courier Prime"`;
    const body = box('.body');
    return {
      char: canvas.measureText('n').width,
      line: parseFloat(style.lineHeight),
      field: { left: box('#text').left, top: box('#text').top, bottom: box('#text').bottom },
      overflow: field.scrollHeight - field.clientHeight,
      rail: box('.rail').top,
      carriage: body.left + body.width / 2,
      beam: box('.beam').left + box('.beam').width / 2,
      height: visualViewport!.height,
    };
  });
}

/** El cursor está en la fila y columna dadas (desde 0) y esa fila se apoya en el carril. */
export async function expectCaretAt(page: Page, row: number, column: number) {
  await expect(async () => {
    const g = await geometry(page);
    expect(Math.abs(g.carriage - (g.field.left + (column + 0.5) * g.char))).toBeLessThan(3);
    expect(Math.abs(g.beam - g.carriage)).toBeLessThan(1);
    expect(Math.abs(g.field.top + (row + 1) * g.line - g.rail)).toBeLessThan(1.5);
    expect(g.overflow).toBeLessThanOrEqual(0);
  }).toPass({ timeout: 4000 });
}
