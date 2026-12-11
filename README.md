# Luna & Latte

Web estática de Luna & Latte, cafetería de especialidad y brunch en Ciudad Lineal, Madrid. HTML, CSS y JavaScript sin dependencias ni compilación.

## Estructura

- `index.html`, `styles.css`, `script.js`: la página principal.
- `privacidad.html`, `cookies.html`, `aviso-legal.html`: páginas legales.
- `images/`, `fonts/`, `logo_Luna_Latte.svg`: recursos.
- `_headers`: cabeceras de seguridad para alojamientos que lo admiten (Netlify, Cloudflare Pages).

## Vista previa y publicación

Abre `index.html` en el navegador para verla en local.

Para publicarla en GitHub Pages: **Settings → Pages → Deploy from a branch**, rama `main`, carpeta `/(root)`.

## Privacidad y seguridad

No hay analítica, publicidad ni cookies propias. Google Maps solo se carga cuando el visitante pulsa «Aceptar y mostrar mapa». La política de seguridad de contenidos va en una etiqueta `<meta>` de cada página. Si se modifica el script en línea del `<head>` de `index.html`, hay que actualizar su hash en todas las páginas y en `_headers`.

## Antes de entregar al titular

- Completar los datos del titular (nombre o razón social, NIF, domicilio y correo) en `aviso-legal.html` y `privacidad.html`, y validar los tres textos legales con asesoramiento profesional.
- Confirmar con el negocio precios, horario y servicios.
- Confirmar que se tiene autorización para usar las fotos y las opiniones citadas.
