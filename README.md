# ZINFRA Solutions — sitio web

Sitio corporativo de **ZINFRA Solutions**, proveedor industrial chileno de
instrumentación, neumática, vapor y válvulas, distribuidor de **DE WIT**. Presenta
las cuatro líneas de producto con su catálogo técnico y recibe solicitudes de
cotización por formulario y WhatsApp.

- **Sitio en producción:** <https://www.zinfrasolutions.com>, en HostGator como
  sitio estático. Se actualiza a mano: ver [Despliegue](#despliegue).
- **Demo provisoria:** <https://bilibriann.github.io/zinfra/> (GitHub Pages, se
  actualiza con cada push a `main`).

## Contenido

- [Estado](#estado)
- [Stack](#stack)
- [Inicio rápido](#inicio-rápido)
- [Scripts](#scripts)
- [Estructura](#estructura)
- [Configuración](#configuración)
- [Editar el contenido](#editar-el-contenido)
- [Fotos y marca](#fotos-y-marca)
- [Formulario de cotización](#formulario-de-cotización)
- [Diseño](#diseño)
- [SEO y accesibilidad](#seo-y-accesibilidad)
- [Despliegue](#despliegue)
- [Problemas comunes](#problemas-comunes)
- [Convenciones](#convenciones)

## Estado

Publicado en diciembre de 2026, con https, redirección a la dirección con `www` y
el formulario entregando las cotizaciones en el correo corporativo.

Pendiente (nada de esto impide que el sitio funcione):

| Pendiente                      | Dónde va                       | Mientras tanto              |
| ------------------------------ | ------------------------------ | --------------------------- |
| Horario de atención            | `siteConfig.contacto.horario`  | Se oculta                   |
| 6 fotos de familia de producto | `public/images/` + frontmatter | Las fichas van sin foto     |
| Limpiar `public_html`          | Administrador de archivos      | Queda una copia sin uso ahí |

Las fotos que faltan son: electroválvulas V70, manifold manual y sensores DS1
(Neumática); filtro «Y» y skid de ingeniería (Vapor); guillotina HSS (Válvulas).

## Stack

- **[Next.js 16](https://nextjs.org)** (App Router, Turbopack) con
  `output: 'export'`: el build es HTML estático, sin servidor Node.
- **React 19** y **TypeScript**.
- **Tailwind CSS 4**, con los tokens de marca en `src/app/globals.css`.
- **[Lenis](https://lenis.darkroom.engineering)** para el scroll suave.
- **[Zod](https://zod.dev)** para validar el formulario.
- **gray-matter** para leer el contenido en Markdown.
- **[Web3Forms](https://web3forms.com)** para enviar el formulario por correo.
- **sharp** (solo en desarrollo) para optimizar fotos y derivar los archivos de
  marca.

> Next.js 16 trae cambios respecto de versiones anteriores. Antes de escribir
> código, revisa la guía correspondiente en `node_modules/next/dist/docs/` (ver
> `AGENTS.md`).

## Inicio rápido

Requisitos: **Node 22** y npm.

```bash
git clone https://github.com/bilibriann/zinfra.git
cd zinfra
npm ci
cp .env.example .env   # opcional en desarrollo: sin él, el formulario no envía
npm run dev
```

El sitio queda en <http://localhost:3000>.

## Scripts

| Comando                | Qué hace                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| `npm run dev`          | Servidor de desarrollo.                                                                    |
| `npm run build`        | Export estático en `out/`, listo para HostGator.                                           |
| `npm run check:export` | Revisa `out/` antes de subirlo: `.htaccess`, basePath, formulario, dominio, sitemap y 404. |
| `npm run lint`         | ESLint.                                                                                    |
| `npm run format`       | Prettier sobre todo el repo (`format:check` solo verifica).                                |
| `npm run fotos`        | Convierte las fotos originales del proveedor en las webp del sitio.                        |
| `npm run marca`        | Deriva del logo el favicon, los íconos y la imagen para compartir.                         |

Para verificar un cambio: `npx tsc --noEmit`, `npm run lint`,
`npm run format:check` y `npm run build`.

## Estructura

```text
src/
  app/
    layout.tsx            layout raíz: fuentes, header, footer, JSON-LD
    page.tsx              home
    [servicio]/page.tsx   página de cada línea (4 rutas, generadas en build)
    contacto/             página de contacto y formulario de cotización
    not-found.tsx         404
    sitemap.ts, robots.ts generados en build
    globals.css           tokens de marca, tipografía y efectos
  components/
    layout/               lo que rodea a cada página: Header, Footer, WhatsAppFlotante
    ui/                   piezas de uso general: Button, Buscador, icons
    formulario/           campos: CampoTexto, CampoTextarea, CampoLineas, rótulo y error
    efectos/              movimiento: Reveal, ResaltadoLista, BarraProgreso, FocoCursor, SmoothScroll
  content/servicios/*.md  contenido de cada línea y sus familias de producto
  lib/                    lectura del contenido, búsqueda, envío, antibot, rutas de assets
  config.ts               datos del sitio: nombre, URL, contacto, menú, redes
  types/                  tipos compartidos
public/
  .htaccess               reglas de Apache para HostGator
  catalogos/              PDF de DE WIT
  images/                 fotos optimizadas (webp)
  logo/                   logos del sitio
scripts/                  optimización de fotos, marca y verificación del export
docs/                     guía de despliegue
```

**Dónde va un archivo nuevo:** un componente que usa una sola página va en la
carpeta `_components/` de esa ruta (como `CotizacionForm`); si lo usan varias, en
la subcarpeta de `components/` que corresponda. La lógica sin interfaz va en
`lib/`. Los imports usan el alias `@/` (`@/components/ui/Button`). Las carpetas de
`app/` y `public/` definen direcciones públicas: renombrarlas rompe enlaces.

`assets-originales/` (fotos de cámara del proveedor, 349 MB) y `PROMPT.md`
(brief del proyecto) no se versionan.

## Configuración

### `src/config.ts`

Fuente única de los datos que se repiten en el sitio: nombre, descripción, URL,
menú, teléfono, WhatsApp, dirección, horario y redes. Ningún componente escribe
un dato de contacto a mano.

Un valor que contiene `TODO` o está vacío se considera **pendiente**
(`esPendiente()`) y no llega al HTML publicado ni a los datos estructurados: el
sitio lo oculta en vez de mostrar un dato inventado.

### Variables de entorno

Se leen en build y quedan horneadas en el sitio: un cambio exige reconstruir.

| Variable                           | Uso                                                                    |
| ---------------------------------- | ---------------------------------------------------------------------- |
| `NEXT_PUBLIC_FORMS_ENDPOINT`       | Endpoint de envío (`https://api.web3forms.com/submit`).                |
| `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` | Access key de Web3Forms, creada con el correo corporativo del cliente. |
| `NEXT_PUBLIC_CONTACT_EMAIL`        | Correo de destino y de respaldo si el envío falla.                     |
| `NEXT_PUBLIC_BASE_PATH`            | Solo para la demo de Pages (`/zinfra`). **Vacía para HostGator.**      |

La plantilla está en `.env.example`. Los `.env` reales están en `.gitignore`.

## Editar el contenido

Cada línea de producto es un archivo en `src/content/servicios/`. El campo `slug`
es la URL y debe coincidir con el nombre del archivo (`vapor.md` con
`slug: vapor` → `/vapor/`).

```yaml
---
slug: vapor
titulo: Vapor
resumen: Una línea para tarjetas y buscadores.
descripcion: >-
  Párrafo de la cabecera de la página.
marca: DE WIT
catalogo: /catalogos/Vapor.pdf
imagen: /images/servicios/vapor.webp
familias:
  - nombre: Trampeo y manejo de condensado
    subtitulo: Bajada técnica bajo el título.
    paginaCatalogo: 6 # hoja del PDF donde empieza la familia
    destacados: ['600 PSIG', '426 °C', 'TERMODINÁMICA'] # 2 o 3 badges
    imagen: /images/vapor/trampeo.webp
    pieDeFoto: Trampa termodinámica TD-52 en acero inoxidable.
    catalogo: /catalogos/Otro.pdf # opcional: si la familia vive en otro PDF
    items:
      - campo: Trampa TD-52
        valor: 'Termodinámica — 3/8" a 1", 600 PSIG, 426 °C'
---
```

- Las familias se toman del catálogo del proveedor: nada se inventa.
- Una familia sin `imagen`, o con una imagen que no existe en `public/`, se
  muestra sin foto. Al agregar el archivo, la foto aparece sola en el próximo
  build.
- El buscador del home indexa cada familia (nombre, subtítulo, badges y
  especificaciones) en build y lleva a su ficha (`src/lib/busqueda.ts`); no hay
  que mantener un índice aparte.
- **Agregar una línea nueva** además del `.md`: sumarla a `LINEAS` en
  `src/app/contacto/_components/CotizacionForm.tsx` (selector de línea del
  formulario) y subir su PDF a `public/catalogos/`.

## Fotos y marca

**Fotos de producto.** Los originales del proveedor viven en
`assets-originales/` (no versionado). Para publicar una foto:

1. Agregar una línea al `MAPA` de `scripts/optimizar-fotos.mjs`
   (`destino <- origen`).
2. `npm run fotos`: genera la webp en `public/images/`, 1200×900, producto
   completo sobre blanco (`contain`, sin recortar).
3. Declarar la ruta en el campo `imagen` del `.md`.

No se recortan placas de marketing ni se usan fotos de otro modelo: una ficha de
catálogo con la foto equivocada confunde a quien cotiza.

**Marca.** `npm run marca` deriva desde `public/logo/ZINFRA-LOGO.png` el logo a
color transparente, el favicon, los íconos de Android e iOS y la imagen para
compartir (`src/app/opengraph-image.jpg`). Los resultados se versionan.

## Formulario de cotización

`src/app/contacto/_components/CotizacionForm.tsx`, enviado por
`src/lib/forms.ts`, que es el único camino de envío del sitio.

- Validación con Zod, con mensajes en español junto a cada campo.
- Llega prellenado desde las fichas de familia (`/contacto/?linea=…&modelo=…`).
- Rótulos flotantes solo con CSS y selector de línea con radios nativos
  (`CampoLineas`).

**Antibot** (`src/lib/antibot.ts`), invisible para una persona y sin captcha:

- un campo trampa (`botcheck`, una casilla oculta que además se envía a
  Web3Forms);
- tiempo mínimo de 3 segundos entre que el formulario está listo y el envío;
- más de 2 enlaces, o más de un 30% de letras en alfabetos ajenos al español
  (cirílico, CJK…);
- si un filtro detiene el envío, el formulario lo avisa y conserva lo escrito:
  nunca finge un éxito, porque el filtro podría equivocarse con una persona;
- límite de 3 envíos cada 10 minutos por navegador, con aviso honesto y el
  WhatsApp.

Estos filtros no detienen a quien envía directo a Web3Forms con la access key,
que es pública en un sitio estático. Si llega spam real, el paso siguiente es
activar el hCaptcha de Web3Forms.

## Diseño

- **Paleta** (`globals.css`): azul de marca `#0d2258` (el del hero y el logo) como
  único azul; naranja `#f57300` solo para CTA y acentos (regla 60-30-10); verde
  petróleo como acento menor sobre fondos claros. El texto sobre naranja va en
  carbón porque el blanco no pasa contraste AA.
- **Tipografía:** IBM Plex Sans para el texto y JetBrains Mono para rótulos y
  datos de ficha.
- **Lenguaje visual:** filas separadas por reglas finas en vez de tarjetas, como
  una hoja de catálogo.
- **Movimiento** (sobrio, sin rebotes):
  - `Reveal`: aparición al hacer scroll (subir, lateral, enfoque) y acercamiento
    de fotos (`foto`, `foto-fondo`);
  - `ResaltadoLista`: fondo que sigue al cursor por las filas;
  - `BarraProgreso`: avance de lectura bajo el header;
  - `FocoCursor`: brillo que sigue al mouse en el hero;
  - `subrayado-crece` y la flecha de los botones;
  - `SmoothScroll` (Lenis).
- Todo efecto respeta `prefers-reduced-motion`, los que siguen al cursor solo
  reaccionan al mouse, y sin JavaScript el contenido se ve completo y quieto.

## SEO y accesibilidad

- Título, descripción y URL canónica por página; `sitemap.xml` y `robots.txt`
  generados en build; imagen para compartir; datos estructurados
  `LocalBusiness` (JSON-LD), sin datos pendientes.
- `lang="es"`, un `h1` por página, orden de encabezados, textos alternativos,
  foco de teclado visible y contraste AA.
- La 404 va con `noindex`.

## Despliegue

**HostGator (producción).** Un push no actualiza este sitio. Para publicar:

1. `npm run build` y `npm run check:export`. Si marca un problema (✗), no subir.
2. Comprimir en un `.zip` el **contenido** de `out/`, incluido `.htaccess`.
3. En cPanel → Administrador de archivos, abrir
   **`/public_html/zinfrasolutions.com`**, la raíz del dominio. No es
   `public_html` a secas.
4. Subir el `.zip`, borrar la carpeta `_next/` anterior, extraer reemplazando lo
   existente y borrar el `.zip`. No tocar `.well-known/`.
5. Revisar el sitio y enviar una cotización de prueba.

El detalle, el SSL y la revisión completa están en
[`docs/despliegue-hostgator.md`](docs/despliegue-hostgator.md). El correo del
dominio lo maneja Titan: no cambiar los registros MX.

`public/.htaccess` resuelve las rutas con barra final, la 404, la caché y los
headers de seguridad, y redirige `http://` y la dirección sin `www` a
`https://www.zinfrasolutions.com`. Depende de que el certificado SSL esté
vigente.

**GitHub Pages (demo):** `.github/workflows/deploy-pages.yml` construye con
`NEXT_PUBLIC_BASE_PATH=/zinfra` y publica en cada push a `main`. Ese build **no
sirve para HostGator**. Las variables del formulario se toman de los secrets del
repo; sin ellos la demo se publica con el formulario inerte.

## Problemas comunes

| Síntoma                                         | Qué revisar                                                        |
| ----------------------------------------------- | ------------------------------------------------------------------ |
| Error 403 en el inicio y 404 en lo demás        | Los archivos no están en `/public_html/zinfrasolutions.com`.       |
| Solo carga el inicio                            | Falta `.htaccess` (es un archivo oculto).                          |
| La página carga sin estilos                     | Falta `_next/`, o se subió el build de la demo (`/zinfra`).        |
| El formulario dice «aún no está configurado»    | Se construyó sin `.env`.                                           |
| El formulario confirma, pero el correo no llega | Carpeta de spam en Titan y con qué correo se creó la access key.   |
| Un script no puede enviar a Web3Forms (403)     | Es normal: el plan gratuito solo acepta envíos desde un navegador. |

Más casos en la [guía de despliegue](docs/despliegue-hostgator.md#problemas-comunes).

## Convenciones

- Todo en español: interfaz, comentarios, nombres y commits.
- Los comentarios explican el porqué de cada decisión, no lo que hace el código.
- Un commit por cambio, con mensaje descriptivo.
- Prettier y ESLint sin errores antes de cada commit.
- Ningún dato del cliente se inventa: lo pendiente queda marcado y oculto.
