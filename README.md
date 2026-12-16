# SSG Roher, C.A. — sitio web

Sitio corporativo de SSG Roher, C.A. publicado en **https://roher.qiuagency.com**. Versión 2 publicada en diciembre de 2026.

- Hosting: GitHub Pages, desde la carpeta `docs/` de la rama `main`.
- Dominio: registro CNAME `roher` en el DNS de qiuagency.com (GoDaddy) → `jesusrojasquero94-ctrl.github.io`.

## Estructura

| Carpeta | Contenido |
|---|---|
| `src/` | Estilos (`styles.css`) y comportamiento (`main.js`) |
| `scripts/build.mjs` | Contenido de todas las páginas y el generador del sitio |
| `assets-src/` | Fotos y logo originales (sin comprimir) |
| `docs/` | Sitio generado que publica GitHub Pages. El catálogo PDF vive en `docs/assets/` |

## Editar y publicar

```bash
npm install
npm run build        # regenera docs/ (páginas, imágenes responsivas, sitemap)
git add -A && git commit -m "Actualiza contenido" && git push
```

GitHub Pages publica los cambios en uno o dos minutos.

- Textos, páginas y datos de contacto: `scripts/build.mjs` (objeto `C` y función `pages()`).
- Nuevas fotos: agregarlas a `assets-src/` y usarlas con `img('nombre', 'texto alternativo')`.
- El formulario de cotización no usa servidor: abre WhatsApp (+58 416 681 9181) o el correo (direccion@ssgroher.com) con la solicitud ya redactada.
