# Product Requirements Document (PRD)

## Resumen ejecutivo

Carriluz es una web instalable para escribir sin distracciones, con el tacto de una máquina de
escribir. La línea en la que escribes se apoya en un carril; sobre él, un carrito sigue al cursor y
lleva una lámpara que ilumina el papel. Al cambiar de línea, el papel sube. Cada tecla suena.

Funciona sin conexión, sin cuenta y sin servidor: los textos se quedan en el dispositivo de quien
escribe. El código es abierto.

## Problema que resuelve

Los editores habituales invitan a corregir, dar formato y saltar de un lado a otro. Ponerse a
escribir cuesta, y seguir escribiendo cuesta más. Carriluz deja a la vista una sola cosa, la línea
actual, y da una respuesta física y agradable a cada pulsación.

## Usuario objetivo

Personas que escriben texto largo (relato, diario, newsletter, borradores) en un ordenador o en
el móvil y quieren un sitio tranquilo para el primer borrador. No necesitan saber nada técnico.

## Funcionalidades core (MoSCoW)

### MUST
- **[M-01] Escribir sobre el carril** — Dado un documento abierto, cuando escribo, entonces el texto
  aparece en la línea apoyada en el carril, y esa línea se mantiene a la misma altura de la pantalla
  mientras las anteriores suben. *Negativo:* tildes, eñes, emojis y pegar texto no descolocan la línea.
- **[M-02] Carrito que sigue al cursor** — Dado un texto, cuando escribo, borro o muevo el cursor,
  entonces el carrito queda bajo la posición del cursor, también tras cambiar el tamaño de la ventana.
- **[M-03] Lámpara** — Dada la lámpara encendida, cuando el carrito se mueve, entonces el haz de luz
  cálida sale de él y se mueve con él; con un botón se apaga y se enciende.
- **[M-04] Sonido de tecleo** — Dado el sonido activado, cuando pulso una tecla, entonces suena un
  golpe con ligeras variaciones, y suenan distinto el espacio, el borrado y el cambio de línea.
  *Negativo:* silenciado, no suena nada.
- **[M-05] Guardado automático** — Dado un texto escrito, cuando recargo o cierro y vuelvo a abrir,
  entonces el texto sigue ahí. *Negativo:* si el navegador no permite guardar, se ve un aviso.
- **[M-06] Exportar** — Dado un documento, cuando pulso exportar, entonces descargo un archivo `.txt`
  o `.md` con el texto exacto.
- **[M-07] Instalable y sin conexión** — Dada una primera visita, cuando corto la conexión y vuelvo a
  abrir, entonces la app carga y permite escribir.
- **[M-08] Uso en el móvil** — Dado un teléfono, cuando toco el papel y se abre el teclado, entonces
  la línea que escribo, el carrito y los botones quedan a la vista por encima del teclado, sin
  desplazamiento horizontal ni zoom automático.

### SHOULD
- **[S-01] Contador de palabras** — Dado un texto, cuando escribo, entonces el número de palabras
  visible coincide con el del texto.
- **[S-02] Notas de escritura** — Dado un documento, cuando abro el panel de notas y escribo, entonces
  las notas se guardan con ese documento y no aparecen en el texto exportado.
- **[S-03] Varios documentos** — Dados varios documentos, cuando elijo otro, entonces se abre con su
  texto y sus notas. *Negativo:* borrar uno pide confirmación.
- **[S-04] Papel claro y oscuro** — Dado un tema elegido, cuando recargo, entonces se mantiene.
- **[S-05] Español e inglés** — Dado el idioma del navegador, cuando abro la app, entonces la interfaz
  sale en español o, para el resto de idiomas, en inglés; se puede cambiar a mano.

### COULD
- **[C-01] Solo hacia delante** — Dado el modo activado, cuando pulso borrar, entonces no se borra nada.
- **[C-02] Meta de palabras** — Dada una meta, cuando la alcanzo, entonces suena la campanilla.

### WON'T (esta versión)
- Cuentas, sincronización entre dispositivos o colaboración.
- App de escritorio con instalador.
- Formato enriquecido, imágenes o exportar a PDF.
- App en App Store o Google Play: en el móvil se instala desde el navegador.

## Flujos de usuario principales

**Primera vez.** Abre el enlace, ve el papel con el carrito esperando y empieza a teclear. No hay
registro ni tutorial.

**Volver.** Abre la app, encuentra el último documento con el cursor donde lo dejó y sigue.

**Llevarse el texto.** Exporta a `.txt` o `.md` y continúa en su editor.

## Requisitos no funcionales

- **Privacidad:** ninguna petición a terceros ni analítica; las fuentes van incluidas en la app.
- **Fluidez:** la luz y el carrito se animan sin retrasar la aparición de las letras.
- **Accesibilidad:** controles usables con teclado y con nombre accesible; si el sistema pide reducir
  el movimiento, el carrito y el papel saltan sin animación.
- **Navegadores:** versiones actuales de Chrome, Edge, Safari y Firefox en escritorio; Safari en iOS y
  Chrome en Android.

## Fuera de alcance (explícito)

- Copiar la marca, el código, los sonidos o los gráficos de la app que inspiró el proyecto. Los
  sonidos se generan por código y los gráficos son propios.
