# Primera versión

**Estado:** Verificada
**Requisitos que cierra:** M-01, M-02, M-03, M-04, M-05, M-06, M-07, M-08, S-01, S-02, S-03, S-04, S-05
**Fecha de acuerdo:** 2026-12-25

## Qué se construye

Una web para escribir con un carrito luminoso que sigue al cursor, usable en ordenador y móvil,
instalable y sin conexión.

## Decisiones tomadas

- Se escribe en un `<textarea>` nativo: es lo que mejor funciona con teclados móviles y acentos.
- Al desplazarse para releer, el papel se suelta del carril; al volver a escribir, regresa.
- El texto posterior al cursor se ve atenuado bajo el carril, para poder corregir en medio.

## Cobertura

| Requisito | Se implementa en | Se valida con |
|-----------|------------------|---------------|
| M-01 | `src/editor.ts` | `tests/e2e/editor.spec.ts` |
| M-02 | `src/editor.ts` | `tests/e2e/editor.spec.ts` |
| M-03 | `src/main.ts`, `src/styles.css` | `tests/e2e/editor.spec.ts` |
| M-04 | `src/sound.ts`, `src/text.ts` | `tests/unit/text.test.ts`, `tests/e2e/editor.spec.ts` |
| M-05 | `src/store.ts` | `tests/unit/store.test.ts`, `tests/e2e/documents.spec.ts` |
| M-06 | `src/main.ts` | `tests/e2e/documents.spec.ts` |
| M-07 | `vite.config.ts`, `public/` | `tests/e2e/offline.spec.ts` |
| M-08 | `src/editor.ts`, `src/styles.css` | revisión humana: la app en un iPhone (o su simulador) con el teclado abierto; la línea actual, el carrito y los botones se ven por encima del teclado |
| S-01 | `src/text.ts` | `tests/unit/text.test.ts`, `tests/e2e/editor.spec.ts` |
| S-02 | `src/main.ts` | `tests/e2e/documents.spec.ts` |
| S-03 | `src/main.ts`, `src/store.ts` | `tests/e2e/documents.spec.ts` |
| S-04 | `src/main.ts`, `src/styles.css` | `tests/e2e/documents.spec.ts` |
| S-05 | `src/i18n.ts` | `tests/e2e/documents.spec.ts` |

## Fuera de esta feature

C-01 (solo hacia delante) y C-02 (meta de palabras), y todo lo que el PRD lista como WON'T.
