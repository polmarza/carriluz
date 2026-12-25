# Arquitectura técnica

## Stack seleccionado

| Capa | Tecnología | Justificación |
|------|-----------|---------------|
| App | TypeScript sin framework | Una sola pantalla: un framework pesaría más que la app |
| Compilación | Vite | Servidor de desarrollo y salida estática |
| Datos | `localStorage` | Guardado síncrono, fiable al cerrar la pestaña. Sin servidor |
| Sonido | Web Audio | Sonidos generados por código, sin archivos ni licencias |
| Sin conexión | Service worker propio | Unas 30 líneas; se genera al compilar |
| Tests | Vitest y Playwright | Lógica pura por un lado; navegador real por otro |
| Despliegue | Vercel | Sitio estático en un subdominio propio |

No hay autenticación, base de datos, integraciones externas ni variables de entorno.

## Cómo funciona el editor

```mermaid
graph TD
  T[textarea nativo] -->|input / selectionchange| E[editor.ts]
  E --> M[espejo invisible por párrafos]
  M -->|posición exacta del cursor| E
  E -->|scrollTop| P[papel]
  E -->|transform| C[carrito y haz]
  T -->|input| S[sound.ts]
  T -->|input| G[store.ts]
```

- Se escribe en un `<textarea>` nativo: teclados móviles, acentos, dictado, deshacer y corrector
  funcionan como en cualquier campo.
- Un espejo con la misma tipografía y ancho sirve para medir dónde está el cursor. Va dividido en
  párrafos y solo se actualizan los que cambian, para que los textos largos no se arrastren.
- El sonido sale del evento `input`, no de `keydown`: los teclados de Android no informan de la tecla.
- La altura útil se toma de `visualViewport`, porque en iOS el teclado tapa la página sin encogerla.

## Estructura de carpetas

```
index.html          → estructura de la pantalla
src/main.ts         → conecta las piezas y la interfaz
src/editor.ts       → medición del cursor, papel y carrito
src/text.ts         → lógica pura: palabras, tipo de pulsación, título, nombre de archivo
src/store.ts        → documentos y ajustes en localStorage
src/sound.ts        → sintetizador de tecleo
src/i18n.ts         → textos en español e inglés
src/styles.css      → estilos y temas
public/             → iconos y manifiesto de instalación
tests/unit/         → Vitest
tests/e2e/          → Playwright
```

## MCPs del proyecto

Ninguno.

## Estrategia de despliegue

`vercel.json` define la compilación, la carpeta `dist/` y las cabeceras de seguridad. `pnpm preview`
aplica esas mismas cabeceras, así que los tests las comprueban. El despliegue y el subdominio los
lanza una persona; los pasos están en el `README.md`.

## Decisiones técnicas relevantes

### 2026-12-25 — Web instalable en lugar de app nativa
**Decisión:** una sola base para ordenador y móvil, instalable desde el navegador.
**Consecuencias:** sin tiendas ni firmas. Los textos dependen del almacenamiento del navegador: Safari
puede borrarlo tras siete días de uso del navegador sin abrir el sitio si no está instalado. La app
pide almacenamiento persistente, y el README recomienda instalarla y descargar los textos importantes.

### 2026-12-25 — Límite de longitud por documento
**Contexto:** el navegador recalcula el textarea entero en cada tecla; el código propio añade menos de
1 ms. Medido en un Mac, por tecla: con 20.000 palabras, 28 ms en Chromium y 9 en WebKit; con 50.000,
65 y 20; con 100.000, 170 y 57.
**Decisión:** aceptarlo y recomendar un documento por capítulo.
**Consecuencias:** para manuscritos enteros en un solo documento habría que trocear el campo de texto, a
costa de complicar deshacer y seleccionar.
