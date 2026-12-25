# Estrategia de testing

El valor está en que el carrito, el papel y el guardado se comporten bien en un navegador de verdad,
así que casi todo se prueba de principio a fin. La lógica pura tiene tests unitarios.

| Tipo | Herramienta | Dónde |
|------|-------------|-------|
| Unitario | Vitest | `tests/unit/` |
| De principio a fin | Playwright: Chromium, Firefox, WebKit, iPhone y Pixel emulados | `tests/e2e/` |

- Los tests se escriben después de implementar y nunca se les quitan aserciones para que pasen.
- Cada criterio de aceptación del PRD tiene al menos una aserción; cada caso negativo, su test.
- Corren contra la versión compilada en `localhost`, con las cabeceras de producción.
- La emulación no abre un teclado táctil real: M-08 exige además mirarlo en un teléfono o simulador.

```bash
pnpm test                       # unitarios
pnpm build && pnpm test:e2e     # de principio a fin
```
