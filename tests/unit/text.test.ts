import { describe, expect, it } from 'vitest';
import { classify, countWords, fileName, titleOf } from '../../src/text';

describe('countWords', () => {
  it.each([
    ['', 0],
    ['  \n ', 0],
    ['Llovía más de lo que recordaba.', 6],
    ["don't well-known l·lusió", 3],
    ['Pagó 3.500 euros', 3],
    ['Fin.Empieza', 2],
    ['— ¿Sí? — 🙂', 1],
    ['cafe\u0301 solo', 2],
  ])('%j tiene %i', (text, n) => expect(countWords(text)).toBe(n));
});

describe('classify', () => {
  it.each([
    ['ho', 'hol', 'key'],
    ['hola', 'hola ', 'space'],
    ['hola', 'hola\n', 'return'],
    ['ab', 'a\nb', 'return'],
    ['hola', 'hol', 'erase'],
    ['a´', 'aé', 'key'],
    ['aa', 'aaa', 'key'],
    ['igual', 'igual', null],
  ])('%j → %j es %s', (a, b, kind) => expect(classify(a, b)).toBe(kind));
});

describe('título y nombre de archivo', () => {
  it('usa la primera línea con texto, sin almohadillas', () => {
    expect(titleOf('\n\n## La lluvia\nmás')).toBe('La lluvia');
    expect(titleOf('  \n')).toBe('');
    expect(titleOf('x'.repeat(80))).toHaveLength(60);
  });
  it('limpia acentos y signos', () => {
    expect(fileName('¿Qué pasó ayer? / Año', 'txt')).toBe('que-paso-ayer-ano.txt');
    expect(fileName('', 'md')).toBe('carriluz.md');
  });
});
