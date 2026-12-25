# Modelo de datos

Todo vive en `localStorage`, en el navegador de cada persona. No hay servidor.

| Clave | Contenido |
|-------|-----------|
| `carriluz:doc:<id>` | Un documento |
| `carriluz:settings` | Ajustes y documento abierto |

**Documento:** `id`, `text`, `notes`, `caret` (posición del cursor), `created` y `updated`
(milisegundos). El título no se guarda: es la primera línea con texto.

**Ajustes:** `theme` (`light` / `dark`), `lang` (`es` / `en`), `sound`, `lamp` y `current` (id abierto).

- Se guarda 300 ms después de la última pulsación y siempre al ocultar o cerrar la página.
- Si dos pestañas tienen abierto el mismo documento, los cambios de una llegan a la otra.
- Un registro ilegible se ignora; no se borra ni impide abrir los demás.
