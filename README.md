# Carriluz

Escribe sin distracciones, a la luz de un carrito de máquina de escribir.

![Carriluz: un papel en penumbra y una lámpara que ilumina la línea que se está escribiendo](docs/captura.png)

La línea que escribes se apoya en un carril. Un carrito sigue al cursor con una lámpara, el papel sube
al cambiar de línea y cada tecla suena. Funciona en ordenador y móvil, sin cuenta y sin conexión.

- Papel claro y oscuro, lámpara y sonido que se apagan con un botón
- Varios documentos, cada uno con sus notas
- Contador de palabras y descarga en `.txt` o `.md`
- En español e inglés

## Tus textos

Se guardan solo en tu navegador: no hay servidor ni analítica. Por eso no pasan de un dispositivo a
otro, y se pierden si borras los datos del sitio. Safari puede borrarlos si pasas siete días usándolo
sin abrir Carriluz, salvo que la tengas instalada. **Instálala y descarga lo que no quieras perder.**

Para textos muy largos, mejor un documento por capítulo: a partir de unas 50.000 palabras en uno solo,
Chrome empieza a ir con retraso al teclear.

## Instalarla

- **iPhone y iPad:** en Safari, Compartir → Añadir a pantalla de inicio.
- **Android:** en Chrome, menú ⋮ → Instalar aplicación.
- **Chrome y Edge en ordenador:** icono de instalar en la barra de direcciones.
- **Safari en Mac:** Archivo → Añadir al Dock.

## Ejecutarla en local

Hace falta Node 22 o posterior y pnpm 11. No hay variables de entorno.

```bash
pnpm install
pnpm dev
```

```bash
pnpm test                                               # tests unitarios
pnpm exec playwright install chromium firefox webkit    # solo la primera vez
pnpm build && pnpm test:e2e                             # tests en navegadores
```

## Publicarla en Vercel

1. En Vercel, **Add New → Project** e importa este repositorio. `vercel.json` ya trae la configuración.
2. Pulsa **Deploy**.
3. En **Settings → Domains**, añade tu subdominio, por ejemplo `carriluz.tudominio.com`.
4. Crea en tu proveedor de DNS el registro que te indique Vercel, normalmente un `CNAME`.

Decide el subdominio antes de compartir el enlace: los textos quedan ligados a la dirección, así que
al cambiarla la gente dejaría de ver los suyos.

## Contribuir

Lee [AGENTS.md](AGENTS.md) para las convenciones y [docs/architecture.md](docs/architecture.md) para
entender cómo funciona por dentro.

## Licencia

[MIT](LICENSE). La fuente Courier Prime se distribuye con licencia SIL Open Font License 1.1.
