# Design System

## Idea

Una habitación en penumbra, un papel frío y una lámpara cálida que viaja con el texto. El elemento
que se recuerda es el haz de luz; todo lo demás se queda callado.

## Paleta de colores

Los valores viven como variables CSS en `src/styles.css`.

| Rol | Variable | Papel claro | Papel oscuro |
|-----|----------|-------------|--------------|
| Papel con la lámpara apagada | `--day` | `#eceef1` | `#1b1e25` |
| Papel en penumbra | `--dusk` | `#bfc4cf` | `#13161c` |
| Tinta | `--ink` | `#1f2228` | `#dfdcd3` |
| Luz | `--glow` | `#ffefc6` | `#8a6a35` |
| Metal | `--metal` | `#3b3f49` | `#4a4f5b` |
| Cinta roja (cursor y acciones destructivas) | `--ribbon` | `#a3271f` | `#f08a7c` |

## Tipografía

**Courier Prime** en todo, incluida en la app (licencia OFL). 18–20 px para el texto, 14–15 px para
los controles. Nunca menos de 16 px en campos editables: iOS haría zoom al enfocarlos.

## Espaciado y medidas

- Columna de texto: 64 caracteres como máximo; en móvil, el ancho disponible menos 24 px por lado.
- Controles táctiles: 44 × 44 px como mínimo.
- El carril queda a dos tercios de la altura visible, descontando el teclado del móvil; con el teclado abierto, al 84 %.

## Movimiento

- El carrito avanza en 90 ms; la luz lo sigue en 160 ms, como si colgara de él.
- El papel sube en unos 180 ms.
- Con «reducir movimiento» activado en el sistema, todo salta sin animación.

## Componentes

- **Haz (`.beam`):** detrás del texto; solo se mueve con `transform`.
- **Carril y carrito (`.rail`, `.carriage`):** decorativos, ocultos para lectores de pantalla.
- **Barra (`.bar`):** se atenúa al escribir y vuelve al mover el puntero o enfocar un control.
- **Menú (`dialog`):** documentos, descarga y ajustes.
- **Notas (`aside`):** a la derecha en escritorio; a pantalla completa en móvil.
