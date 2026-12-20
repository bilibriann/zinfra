# ZINFRA Solutions — sitio web

Sitio corporativo de **ZINFRA Solutions**, proveedor industrial chileno de
instrumentación, neumática, vapor y válvulas, distribuidor de **DE WIT**. Presenta
las cuatro líneas de producto con su catálogo técnico y recibe solicitudes de
cotización por formulario, WhatsApp y correo.

| Entorno          | Dirección                         | Cómo se actualiza         |
| ---------------- | --------------------------------- | ------------------------- |
| **Producción**   | <https://www.zinfrasolutions.com> | Automática: push a `main` |
| Desarrollo local | <http://localhost:3000>           | `npm run dev`             |

> **Todo push a `main` se publica en producción.** Para revisar antes, usa una rama. Ver
> [Despliegue en producción](#despliegue-en-producción-hostgator).

## Contenido

**Para empezar**

- [Estado del proyecto](#estado-del-proyecto)
- [Inicio rápido](#inicio-rápido)
- [Comandos](#comandos)

**Arquitectura**

- [Visión general](#visión-general)
- [Tecnologías](#tecnologías)
- [Estructura de carpetas](#estructura-de-carpetas)
- [Rutas](#rutas)
- [Cómo viaja el contenido](#cómo-viaja-el-contenido)
- [Servidor y cliente](#servidor-y-cliente)
- [Módulos de `src/lib`](#módulos-de-srclib)
- [Componentes](#componentes)
- [Buscador](#buscador)
- [Formulario de cotización](#formulario-de-cotización)
- [Imágenes y `basePath`](#imágenes-y-basepath)
- [Decisiones de arquitectura](#decisiones-de-arquitectura)

**Configuración y contenido**

- [Configuración](#configuración)
- [Editar el contenido](#editar-el-contenido)
- [Fotos y marca](#fotos-y-marca)
- [Diseño](#diseño)
- [SEO y accesibilidad](#seo-y-accesibilidad)

**Despliegue y operación**

- [Infraestructura](#infraestructura)
- [Despliegue en producción (HostGator)](#despliegue-en-producción-hostgator)
- [Qué hace `.htaccess`](#qué-hace-htaccess)
- [Volver a una versión anterior](#volver-a-una-versión-anterior)
- [Mantenimiento](#mantenimiento)
- [Seguridad](#seguridad)
- [Problemas comunes](#problemas-comunes)
- [Convenciones](#convenciones)

---

## Estado del proyecto

Publicado en diciembre de 2026, con https, redirección a la dirección con `www` y
el formulario entregando las cotizaciones en el correo corporativo.

Pendiente (nada de esto impide que el sitio funcione):

| Pendiente                      | Dónde va                                       | Mientras tanto              |
| ------------------------------ | ---------------------------------------------- | --------------------------- |
| Horario de atención            | `siteConfig.contacto.horario`                  | Se oculta                   |
| 6 fotos de familia de producto | `public/images/` + frontmatter                 | Las fichas van sin foto     |
| Confirmar servicios eléctricos | `src/content/servicios/sistemas-electricos.md` | Se publican tal como están  |
| Limpiar `public_html`          | Administrador de archivos                      | Queda una copia sin uso ahí |

Las fotos que faltan son: electroválvulas V70, manifold manual y sensores DS1
(Neumática); filtro «Y» y skid de ingeniería (Vapor); guillotina HSS (Válvulas).

## Inicio rápido

Requisitos: **Node 22**, npm y conexión a internet (el build descarga las fuentes
de Google y las deja dentro del sitio).

```bash
git clone https://github.com/bilibriann/zinfra.git
cd zinfra
npm ci
cp .env.example .env   # opcional en desarrollo: sin él, el formulario no envía
npm run dev
```

El sitio queda en <http://localhost:3000>. Si `.env` trae la access key real, un
envío desde local **también manda un correo real**.

## Comandos

| Comando                | Qué hace                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| `npm run dev`          | Servidor de desarrollo.                                                                    |
| `npm run build`        | Genera el sitio estático en `out/`, listo para HostGator.                                  |
| `npm run check:export` | Revisa `out/` antes de subirlo: `.htaccess`, basePath, formulario, dominio, sitemap y 404. |
| `npm run lint`         | ESLint.                                                                                    |
| `npm run format`       | Prettier sobre todo el repo (`format:check` solo verifica).                                |
| `npm run fotos`        | Convierte las fotos originales del proveedor en las webp del sitio.                        |
| `npm run marca`        | Deriva del logo el favicon, los íconos y la imagen para compartir.                         |

`npm run start` no sirve en este proyecto: no hay servidor Next que iniciar.

Antes de cada commit:

```bash
npx tsc --noEmit
npm run lint
npm run format:check
npm run build
npm run check:export
```

---

## Visión general

El sitio es **completamente estático**. Next.js corre solo al construir: lee el
contenido en Markdown, genera el HTML de cada página y termina. En producción no
hay Node, base de datos ni API propia; Apache entrega archivos ya hechos.

```mermaid
flowchart LR
  subgraph build["En GitHub Actions: npm run build"]
    MD["Contenido<br/>src/content/servicios/*.md"]
    CFG["Datos del sitio<br/>src/config.ts"]
    ENV["Variables<br/>.env"]
    PUB["Archivos<br/>public/"]
    NEXT["Next.js<br/>output: export"]
    OUT["out/<br/>HTML, CSS, JS, fotos y PDF"]
    MD --> NEXT
    CFG --> NEXT
    ENV --> NEXT
    PUB --> NEXT
    NEXT --> OUT
  end
  OUT -- "FTPS desde GitHub Actions" --> APACHE["Apache en HostGator"]
  subgraph prod["En producción"]
    APACHE --> NAV["Navegador del cliente"]
    NAV -- "cotización" --> W3F["Web3Forms"]
    W3F --> TITAN["Correo corporativo<br/>en Titan"]
    NAV -- "chat" --> WA["WhatsApp"]
  end
```

Tres consecuencias que conviene tener siempre presentes:

1. **Todo cambio exige reconstruir y volver a subir.** También los de `.env`: sus
   valores quedan escritos en el JavaScript generado.
2. **No se pueden usar funciones de servidor** de Next: cookies, headers,
   `revalidate`, Server Actions ni rutas API dinámicas.
3. **Nada de lo que llega al navegador es secreto**, incluida la access key del
   formulario.

## Tecnologías

| Tecnología                                                  | Para qué se usa                                             |
| ----------------------------------------------------------- | ----------------------------------------------------------- |
| [Next.js 16](https://nextjs.org) (App Router)               | Rutas, metadatos y exportación estática                     |
| React 19 y TypeScript (modo estricto)                       | Interfaz                                                    |
| Tailwind CSS 4                                              | Estilos; los tokens de marca están en `src/app/globals.css` |
| [gray-matter](https://github.com/jonschlinkert/gray-matter) | Leer los datos del contenido en Markdown                    |
| [Zod](https://zod.dev)                                      | Validar el formulario                                       |
| [Lenis](https://lenis.darkroom.engineering)                 | Scroll suave                                                |
| [Web3Forms](https://web3forms.com)                          | Recibir el formulario y enviarlo por correo                 |
| sharp (solo desarrollo)                                     | Optimizar fotos y derivar los archivos de marca             |
| ESLint y Prettier (solo desarrollo)                         | Calidad y formato del código                                |

> Next.js 16 trae cambios respecto de versiones anteriores. Antes de escribir
> código, revisa la guía correspondiente en `node_modules/next/dist/docs/` (ver
> `AGENTS.md`).

## Estructura de carpetas

```text
zinfra/
├── src/
│   ├── app/                      rutas del sitio: cada carpeta es una URL
│   │   ├── layout.tsx            marco común: fuentes, header, footer, JSON-LD
│   │   ├── page.tsx              home
│   │   ├── [servicio]/page.tsx   página de cada línea de producto
│   │   ├── contacto/
│   │   │   ├── page.tsx          datos de contacto
│   │   │   └── _components/      CotizacionForm, que solo usa esta página
│   │   ├── not-found.tsx         página 404
│   │   ├── sitemap.ts            genera sitemap.xml
│   │   ├── robots.ts             genera robots.txt
│   │   ├── globals.css           tokens de marca, tipografía y efectos
│   │   └── favicon.ico, icon.png, apple-icon.png, opengraph-image.jpg
│   ├── components/
│   │   ├── layout/               Header, Footer, WhatsAppFlotante
│   │   ├── ui/                   Button, Buscador, icons
│   │   ├── formulario/           campos, rótulos y errores
│   │   └── efectos/              animaciones y scroll
│   ├── content/servicios/*.md    contenido de las cuatro líneas
│   ├── lib/                      lógica sin interfaz
│   ├── types/                    tipos compartidos
│   └── config.ts                 nombre, URL, contacto, menú y redes
├── public/                       se copia tal cual a out/
│   ├── .htaccess                 reglas de Apache para HostGator
│   ├── catalogos/                PDF de DE WIT
│   ├── images/                   fotos optimizadas (webp)
│   └── logo/                     logos del sitio
├── scripts/                      fotos, marca y verificación del export
├── docs/                         guía de despliegue con lista de revisión
├── next.config.ts                exportación estática y basePath
└── .env.example                  plantilla de variables
```

No se versionan: `.env`, `node_modules/`, `.next/`, `out/`, `assets-originales/`
(fotos de cámara del proveedor, 349 MB) ni `PROMPT.md` (brief del proyecto).
`assets-originales/` **no tiene copia en GitHub**: conviene respaldarla aparte.

**Dónde va un archivo nuevo**

- Componente que usa una sola página: carpeta `_components/` de esa ruta. El
  guion bajo evita que Next la trate como una URL.
- Componente compartido: la subcarpeta de `components/` que corresponda.
- Lógica sin interfaz: `lib/`.
- Los imports usan el alias `@/`, que apunta a `src/`
  (`@/components/ui/Button`).
- Las carpetas de `app/` y `public/` definen direcciones públicas: renombrarlas
  rompe enlaces ya compartidos.

## Rutas

| URL                     | Archivo                       | Contenido                                           |
| ----------------------- | ----------------------------- | --------------------------------------------------- |
| `/`                     | `src/app/page.tsx`            | Hero con buscador, razones, DE WIT y las 4 líneas   |
| `/instrumentacion/`     | `src/app/[servicio]/page.tsx` | 7 familias de producto                              |
| `/neumatica/`           | `src/app/[servicio]/page.tsx` | 8 familias                                          |
| `/vapor/`               | `src/app/[servicio]/page.tsx` | 7 familias                                          |
| `/valvulas/`            | `src/app/[servicio]/page.tsx` | 5 familias                                          |
| `/sistemas-electricos/` | `src/app/[servicio]/page.tsx` | Línea de servicio: 2 grupos, ventajas, sin catálogo |
| `/contacto/`            | `src/app/contacto/page.tsx`   | Datos de contacto y formulario                      |
| `/sitemap.xml`          | `src/app/sitemap.ts`          | Páginas para buscadores                             |
| `/robots.txt`           | `src/app/robots.ts`           | Permisos para buscadores                            |
| cualquier otra          | `src/app/not-found.tsx`       | 404 con acceso a las cuatro líneas                  |

Las cuatro líneas comparten un solo archivo. `generateStaticParams()` lee los
`.md` y crea una página por cada uno; con `dynamicParams = false`, cualquier otro
nombre es 404.

Todas las direcciones terminan en barra. `trailingSlash: true` genera
`contacto/index.html` en vez de `contacto.html`, que es lo que Apache sirve sin
reglas especiales.

## Cómo viaja el contenido

```mermaid
flowchart TD
  MD["src/content/servicios/*.md"] --> LEE["lib/servicios.ts<br/>lee, normaliza y ordena"]
  FOTOS["public/images/"] -- "¿existe la foto?" --> LEE
  LEE --> MENU["layout.tsx<br/>menú Soluciones"]
  LEE --> HOME["page.tsx<br/>home"]
  LEE --> PAG["[servicio]/page.tsx<br/>4 páginas"]
  LEE --> MAPA["sitemap.ts"]
  LEE --> E404["not-found.tsx"]
  HOME --> IDX["lib/busqueda.ts<br/>índice"]
  IDX --> BUS["Buscador"]
```

- `lib/servicios.ts` es la **única puerta al contenido**. Las páginas no leen
  archivos por su cuenta.
- Cada campo se normaliza: si falta uno opcional, queda vacío y la página no se
  rompe. El orden de aparición lo da el campo `orden`.
- La existencia de cada foto se comprueba al construir. Si no está, la ficha ocupa
  todo el ancho en vez de mostrar una imagen rota.
- Solo se usan los datos entre los `---` del archivo. El texto que se escriba
  debajo se ignora.

## Servidor y cliente

Las páginas son componentes de servidor: en este proyecto eso significa que corren
**una sola vez, al construir**, y por eso pueden leer archivos. Solo llevan
`'use client'` las piezas que necesitan el navegador:

| Componente de cliente | Por qué                                       |
| --------------------- | --------------------------------------------- |
| `Header`              | Menús desplegables y cambio de color al bajar |
| `Buscador`            | Filtra mientras se escribe                    |
| `CotizacionForm`      | Validación y envío                            |
| `components/efectos/` | Scroll, cursor y apariciones                  |

El límite importa en dos lugares:

- `Header` no puede leer el contenido, así que `layout.tsx` le pasa la lista de
  líneas como propiedad.
- `lib/busqueda.ts` está separado de `lib/servicios.ts` porque este último usa
  `fs`, que no existe en el navegador. Entre ambos solo cruza el tipo, con
  `import type`.

## Módulos de `src/lib`

| Archivo          | Responsabilidad                                              | Dónde corre       |
| ---------------- | ------------------------------------------------------------ | ----------------- |
| `servicios.ts`   | Lee y normaliza el contenido; comprueba las fotos            | Solo al construir |
| `busqueda.ts`    | Arma el índice, busca y genera el ancla de cada familia      | Build y navegador |
| `forms.ts`       | Único punto de envío a Web3Forms                             | Navegador         |
| `antibot.ts`     | Filtros contra envíos automáticos y límite por navegador     | Navegador         |
| `imageLoader.ts` | Entrega las fotos sin optimizador y les agrega el `basePath` | Build y navegador |
| `assetPath.ts`   | Agrega el `basePath` a enlaces simples, como los PDF         | Al construir      |

## Componentes

**`layout/`**: lo que rodea a cada página.

- `Header`: menú fijo, azul sobre el hero y blanco al bajar. El desplegable
  Soluciones se arma desde el contenido.
- `Footer`: enlaces y contacto. La columna de redes aparece cuando hay al menos una
  URL en `config.ts`.
- `WhatsAppFlotante`: botón con mensaje ya escrito; sin número no se muestra.

**`ui/`**: piezas de uso general.

- `Button` para acciones y `ButtonLink` para navegar, con variantes `primary`,
  `white` y `azul`.
- `Buscador`: ver [Buscador](#buscador).
- `icons`: íconos SVG propios.

**`formulario/`**: campos de una ficha técnica, sin caja y con rótulo flotante.

- `CampoTexto`, `CampoTextarea` y `CampoLineas` (selector de línea con radios
  nativos).
- `CampoLabel`, `CampoError` y `campoClases` son sus piezas internas.

**`efectos/`**: movimiento sobrio.

- `Reveal`: aparición al hacer scroll. Variantes `arriba`, `izquierda`, `derecha`,
  `enfoque`, `foto` y `foto-fondo`.
- `ResaltadoLista`: fondo que sigue al cursor por las filas.
- `BarraProgreso`: avance de lectura bajo el header.
- `FocoCursor`: brillo que sigue al mouse en el hero.
- `SmoothScroll`: scroll con Lenis y anclas que respetan el alto del header.

## Buscador

El buscador del home no consulta ningún servidor:

1. Al construir, `indiceBusqueda()` recorre todas las familias y reúne nombre,
   subtítulo, badges, especificaciones y marca.
2. El índice viaja dentro de la página del home.
3. `buscar()` filtra en el navegador, sin distinguir tildes ni mayúsculas. **Todas**
   las palabras escritas deben aparecer en la familia.
4. El puntaje ordena: 3 por coincidir en el nombre, 2 en la línea, el subtítulo o la
   marca, y 1 en la ficha. Muestra hasta 6 resultados.
5. Cada resultado lleva al ancla de su familia, por ejemplo
   `/valvulas/#valvulas-de-bola`.

El ancla se deriva del nombre de la familia: **cambiar el nombre cambia el
enlace**. Si no hay resultados, ofrece cotizar o escribir por WhatsApp con la
búsqueda incluida en el mensaje.

## Formulario de cotización

```mermaid
flowchart TD
  A["Persona envía"] --> B{"Validación Zod"}
  B -- "con errores" --> B1["Mensaje junto a cada campo"]
  B -- "correcto" --> C{"Filtros antibot"}
  C -- "sospechoso" --> C1["Aviso: no se envió.<br/>Conserva lo escrito"]
  C -- "pasa" --> D{"¿3 envíos en 10 minutos?"}
  D -- "sí" --> D1["Aviso y WhatsApp"]
  D -- "no" --> E["lib/forms.ts envía a Web3Forms"]
  E -- "falla" --> E1["Error y correo de respaldo"]
  E -- "aceptado" --> F["Confirmación en pantalla"]
  E -- "aceptado" --> G["Correo en Titan"]
```

**Archivos:** `CotizacionForm.tsx` maneja la interfaz y la validación,
`lib/antibot.ts` los filtros y `lib/forms.ts` el envío. No debe existir un segundo
`fetch` de envío en otra parte.

**Campos obligatorios:** nombre, correo, línea de producto y requerimiento (mínimo
10 caracteres). Opcionales: empresa, teléfono, marca o modelo, cantidad y
aplicación.

**Llegada con datos:** desde una ficha se abre
`/contacto/?linea=Vapor&modelo=Juntas%20rotativas` y el formulario aparece con esos
campos completos. `linea` debe coincidir exactamente con un valor de `LINEAS` en
`CotizacionForm.tsx`; si no, se ignora.

**Filtros antibot**, sin captcha:

| Filtro           | Detiene el envío si…                                             |
| ---------------- | ---------------------------------------------------------------- |
| Casilla trampa   | `botcheck`, oculta para personas, viene marcada                  |
| Tiempo mínimo    | pasaron menos de 3 segundos desde que cargó el formulario        |
| Enlaces          | hay más de 2 en los textos                                       |
| Alfabetos ajenos | más del 30 % de las letras son de cirílico, chino, árabe u otros |
| Límite de envíos | ya salieron 3 en 10 minutos desde ese navegador                  |

Dos reglas que no hay que romper:

- **Nunca fingir un éxito.** Si un filtro detiene un envío, la persona debe saberlo:
  el filtro puede equivocarse y la cotización se perdería sin que nadie lo note.
- **No usar campos de texto ocultos como trampa.** El autocompletado del navegador
  puede rellenarlos por una persona. Por esa sospecha se retiró `url_empresa`.

**A qué correo llega:** en el plan gratuito de Web3Forms, al correo con que se
**creó la access key**, no al que diga el sitio. «Responder» en ese correo contesta
al cliente. Web3Forms solo acepta envíos desde un navegador: probar con `curl` o un
script devuelve 403 aunque la key esté bien.

Estos filtros no detienen a quien envíe directo a Web3Forms con la key, que es
pública. Si llega spam real, el paso siguiente es activar el captcha de Web3Forms.

## Imágenes y `basePath`

El optimizador de imágenes de Next necesita servidor. Por eso:

- Las fotos se optimizan **antes**, con `npm run fotos`, y se versionan en
  `public/images/`.
- `imageLoader.ts` reemplaza al optimizador. Se sigue usando `<Image>` por la carga
  diferida y porque reserva el espacio de la foto.

`basePath` es el prefijo de la URL. En producción va vacío; solo haría falta si el sitio
se publicara dentro de una subcarpeta de un dominio.

| Se enlaza con       | Quién agrega el prefijo           |
| ------------------- | --------------------------------- |
| `<Link>`            | Next, solo                        |
| `<Image>`           | `imageLoader.ts`, solo            |
| `<a href>` a un PDF | Hay que usar `assetPath()` a mano |

## Decisiones de arquitectura

| Decisión                                 | Motivo                                                          | Costo aceptado                              |
| ---------------------------------------- | --------------------------------------------------------------- | ------------------------------------------- |
| Sitio estático                           | El hosting no corre Node; es rápido, barato y difícil de atacar | Cada cambio exige reconstruir y subir       |
| Contenido en Markdown                    | Se versiona junto al código y no requiere base de datos         | Quien edita necesita el repositorio         |
| Web3Forms                                | Formulario sin servidor propio                                  | Depende de un tercero; la key es pública    |
| Búsqueda en el navegador                 | Son pocas familias: el índice es pequeño e inmediato            | No serviría para miles de productos         |
| Datos del sitio en un solo archivo       | Un teléfono se cambia una vez                                   | Ninguno relevante                           |
| Pendientes marcados con `TODO` y ocultos | Nunca se publica un dato inventado                              | Hay que revisar qué falta                   |
| Subida manual por cPanel                 | No se guardan credenciales del hosting en GitHub                | Es un paso humano: conviene seguir la lista |

---

## Configuración

### `src/config.ts`

Fuente única de los datos que se repiten: nombre, descripción, URL, menú, teléfono,
WhatsApp, dirección, horario y redes. Ningún componente escribe un dato de contacto
a mano. Cambiar `url` afecta las direcciones canónicas, el sitemap, los datos para
buscadores y la imagen al compartir.

Un valor vacío o que contiene `TODO` se considera **pendiente** (`esPendiente()`) y
no llega al HTML publicado.

### Variables de entorno

Se leen al construir y quedan escritas en el sitio: un cambio exige reconstruir.

| Variable                           | Uso                                                                       |
| ---------------------------------- | ------------------------------------------------------------------------- |
| `NEXT_PUBLIC_FORMS_ENDPOINT`       | Dirección de envío: `https://api.web3forms.com/submit`                    |
| `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` | Access key, creada con el correo corporativo                              |
| `NEXT_PUBLIC_CONTACT_EMAIL`        | Correo visible en el sitio y de respaldo si el envío falla                |
| `NEXT_PUBLIC_BASE_PATH`            | Prefijo si el sitio va en una subcarpeta. **No definirla para HostGator** |

La plantilla está en `.env.example`. Como `.env` no se versiona, **en un computador
nuevo hay que volver a crearlo**.

## Editar el contenido

Cada línea es un archivo en `src/content/servicios/`. El `slug` es la URL y debe
coincidir con el nombre del archivo (`vapor.md` con `slug: vapor` → `/vapor/`).

```yaml
---
slug: vapor
titulo: Vapor
tituloSeo: Título más largo para Google # opcional
resumen: Una línea para tarjetas y buscadores.
descripcion: >-
  Párrafo de la cabecera de la página.
orden: 3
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
- Para que una foto se vea hacen falta **las dos cosas**: que el archivo exista y
  que la familia tenga `pieDeFoto`, que también es su texto alternativo.
- El buscador, el menú y el sitemap se actualizan solos.

**Línea de servicio (sin catálogo).** `sistemas-electricos.md` usa la misma página
con campos opcionales: `catalogo: ''` oculta los botones de PDF, `tituloFamilias` e
`introFamilias` cambian el encabezado de la lista («Servicios»), `ventajas` agrega
filas título/texto y `marcasAsociadas` muestra las marcas si las hay.
`imagenCabecera` pone una foto vertical (4:5) en la cabecera en lugar de `imagen`.

**Socios comerciales.** Los datos están en `sociosComerciales` de `src/config.ts`.
El logo de cada uno se comprueba al construir: si el archivo no existe, va el nombre
en texto. La sección es solo informativa: no ofrece los
catálogos, que están en la página de cada línea. Con `web` se enlaza el sitio oficial
de la marca.

**Agregar una línea nueva**

1. Crear `src/content/servicios/<slug>.md`.
2. Subir su PDF a `public/catalogos/` y su foto a `public/images/servicios/`.
3. Sumarla a `LINEAS` en `src/app/contacto/_components/CotizacionForm.tsx`, con el
   `valor` **idéntico** al `titulo` del `.md`.
4. Construir y revisar el home, que alterna los colores de fondo entre líneas.

**Reemplazar un catálogo:** mantener el mismo nombre de archivo y revisar
`paginaCatalogo` de cada familia, porque las hojas pueden haber cambiado.

## Fotos y marca

**Fotos de producto.** Los originales viven en `assets-originales/`:

1. Agregar una línea al `MAPA` de `scripts/optimizar-fotos.mjs`
   (`destino <- origen`).
2. `npm run fotos`: genera la webp de 1200×900, con el producto completo sobre
   blanco y sin recortar.
3. Declarar la ruta en `imagen` y escribir el `pieDeFoto` en el `.md`.

> **Al reemplazar una foto ya publicada, usa un nombre nuevo.** Los navegadores
> guardan las webp durante un año: con el mismo nombre, quien ya visitó el sitio
> seguiría viendo la anterior.

No se recortan placas de marketing ni se usan fotos de otro modelo: una ficha con la
foto equivocada confunde a quien cotiza.

**Marca.** Desde `public/logo/ZINFRA-LOGO.png`:

```bash
node scripts/logo-transparente.mjs   # solo si cambió el logo: versión clara
npm run marca                        # logo a color, favicon, íconos e imagen para compartir
```

Los resultados se versionan.

## Diseño

- **Paleta** (`globals.css`): azul de marca `#0d2258` como único azul; naranja
  `#f57300` solo para botones principales y acentos (regla 60-30-10); verde petróleo
  `#0e7c86` como acento menor sobre fondos claros. El texto sobre naranja va en
  carbón porque el blanco no alcanza el contraste AA.
- **Tipografía:** IBM Plex Sans para el texto y JetBrains Mono para rótulos y datos
  de ficha.
- **Lenguaje visual:** filas separadas por reglas finas en vez de tarjetas, como una
  hoja de catálogo.
- **Movimiento:** corto y sin rebotes. Respeta `prefers-reduced-motion`, los efectos
  de cursor no se activan con el dedo y, sin JavaScript, el contenido se ve completo.

Los colores se usan por su token (`bg-primary`, `text-accent`), no con valores
sueltos en los componentes.

## SEO y accesibilidad

- Título, descripción y URL canónica por página; `sitemap.xml` y `robots.txt`;
  imagen para compartir; datos estructurados `LocalBusiness`.
- `lang="es"`, un `h1` por página, encabezados en orden, textos alternativos, foco de
  teclado visible y contraste AA.
- El buscador se maneja con teclado y sigue el patrón combobox de ARIA.
- La 404 lleva `noindex`.

---

## Infraestructura

| Pieza                | Servicio                   | Nota                                               |
| -------------------- | -------------------------- | -------------------------------------------------- |
| DNS del dominio      | HostGator                  | `zinfrasolutions.com`                              |
| Hosting              | HostGator (Apache, cPanel) | Raíz del sitio: `/public_html/zinfrasolutions.com` |
| Certificado SSL      | Let's Encrypt              | Cubre el dominio con y sin `www`                   |
| Correo corporativo   | Titan                      | Se lee en `app.titan.email`, no en cPanel          |
| Envío del formulario | Web3Forms                  | Entrega en la casilla con que se creó la key       |
| Código               | GitHub                     | Repositorio público                                |

> **No modificar los registros MX del dominio**: el correo de Titan depende de
> ellos.

## Despliegue en producción (HostGator)

Cada push a `main` ejecuta `.github/workflows/deploy-hostgator.yml`: construye,
verifica, sube por FTPS lo que cambió y comprueba que el sitio muestre ese build.
Si falla antes de subir, producción queda como estaba. El resultado se ve en la
pestaña **Actions** de GitHub; ahí también se puede lanzar a mano, por defecto
como simulación.

Secrets, en **Settings → Secrets and variables → Actions**:

| Secret                             | Valor                                                         |
| ---------------------------------- | ------------------------------------------------------------- |
| `FTP_SERVER`                       | Nombre del servidor terminado en `hostgator.mx`, sin `ftp://` |
| `FTP_USERNAME`                     | Usuario FTP completo, con `@dominio`                          |
| `FTP_PASSWORD`                     | Clave de esa cuenta                                           |
| `NEXT_PUBLIC_FORMS_ENDPOINT`       | Igual que en `.env`                                           |
| `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` | Igual que en `.env`                                           |
| `NEXT_PUBLIC_CONTACT_EMAIL`        | Igual que en `.env`                                           |

La cuenta FTP es exclusiva para esto y su directorio es la raíz del dominio. Un
cambio en `.env` no llega a producción: hay que actualizar también el secret y
volver a publicar.

Los pasos siguientes son el **respaldo manual**, por si GitHub o el FTP fallan.

```mermaid
flowchart LR
  A["1 · Construir"] --> B["2 · Verificar"]
  B --> C["3 · Comprimir"]
  C --> D["4 · Subir y extraer"]
  D --> E["5 · Revisar"]
  B -- "marca ✗" --> A
```

### 1. Construir

Con el `.env` completo:

```bash
npm ci
npm run build
```

`NEXT_PUBLIC_BASE_PATH` no debe estar definida en la terminal.

### 2. Verificar

```bash
npm run check:export
```

Si marca un problema (✗), **no subir ese build**. Un aviso (⚠) es algo pendiente que
no rompe el sitio.

El comando bloquea el paquete si la access key falta, está incompleta o es el texto
de ejemplo, pero **no puede saber si es la key correcta**. Por eso la cotización de
prueba del paso 5 es obligatoria.

### 3. Comprimir

Va el **contenido** de `out/`, no la carpeta. En PowerShell, desde la raíz del
proyecto:

```powershell
C:\Windows\System32\tar.exe -a -c -f ..\zinfra-sitio.zip -C out .
```

El zip queda en la carpeta que contiene al proyecto. Conviene no usar
`Compress-Archive` de Windows PowerShell 5: puede guardar las rutas con `\`, que en
Linux no se extraen como carpetas.

Guarda este zip con la fecha en el nombre: es la forma más rápida de volver atrás.

### 4. Subir y extraer

1. cPanel → **Administrador de archivos** → **Configuración** → **Mostrar archivos
   ocultos**. Sin esto no se ve `.htaccess`.
2. Abrir **`/public_html/zinfrasolutions.com`**. No es `public_html` a secas. Se
   confirma en cPanel → **Dominios**, columna «Raíz del documento».
3. Subir el zip con **Cargar**.
4. Borrar solo la carpeta `_next/` anterior. Sus archivos cambian de nombre en cada
   build y los viejos se acumulan.
5. Enseguida, **Extraer** en esa misma carpeta, reemplazando lo existente. Entre
   estos dos pasos el sitio se ve sin estilos unos segundos.
6. Borrar el zip del servidor.

No tocar `.well-known/` ni `cgi-bin/`: son del servidor. Extraer no elimina archivos
antiguos: si se quitó una página o una foto del proyecto, hay que borrarla a mano.

### 5. Revisar

- [ ] El home carga con fotos y estilos.
- [ ] `http://zinfrasolutions.com` lleva a `https://www.zinfrasolutions.com`.
- [ ] Cargan `/contacto/` y las cuatro líneas.
- [ ] Una dirección inexistente muestra la 404 del sitio.
- [ ] Se abre un catálogo PDF.
- [ ] **Una cotización de prueba llega a Titan.** Revisar también spam.

La lista completa, la primera instalación, el SSL y Google Search Console están en
[`docs/despliegue-hostgator.md`](docs/despliegue-hostgator.md).

## Qué hace `.htaccess`

`public/.htaccess` se copia a `out/` en cada build. Si se edita en el servidor, hay
que repetir el cambio en el proyecto o la próxima subida lo borra.

| Bloque        | Efecto                                                                              |
| ------------- | ----------------------------------------------------------------------------------- |
| Páginas y 404 | Sirve `index.html`, impide listar carpetas y usa la 404 propia                      |
| Redirección   | Lleva `http://` y la dirección sin `www` a `https://www…` en un solo salto          |
| Caché         | HTML siempre se revalida; CSS, JS, webp y fuentes, un año; PNG y JPG, un mes        |
| Seguridad     | `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` y bloqueo de iframes |
| Compresión    | HTML, CSS, JS, SVG, JSON y XML                                                      |

- La redirección depende del certificado SSL. Si venciera, el sitio quedaría
  inaccesible hasta renovarlo.
- **HSTS está apagado a propósito.** Obliga a los navegadores a usar https por un año:
  conviene activarlo solo cuando la redirección lleve tiempo estable.

## Volver a una versión anterior

**Con el zip anterior (lo más rápido):** repetir el paso 4 con ese archivo.

**Sin el zip:** reconstruir desde un commit que funcionaba, en una carpeta aparte
para no tocar el trabajo en curso:

```bash
git log --oneline
git worktree add ../zinfra-anterior <commit>
cp .env ../zinfra-anterior/
cd ../zinfra-anterior
npm ci
npm run build
npm run check:export
```

Luego, comprimir y subir como siempre. Para eliminar la carpeta al terminar, desde el
proyecto: `git worktree remove --force ../zinfra-anterior`.

## Mantenimiento

| Cuándo                          | Qué hacer                                                                          |
| ------------------------------- | ---------------------------------------------------------------------------------- |
| Cada mes                        | Enviar una cotización de prueba y confirmar que llega a Titan                      |
| Cada mes                        | Confirmar en cPanel que el certificado SSL sigue vigente                           |
| Al cambiar teléfono o dirección | Editar `src/config.ts`, reconstruir y subir                                        |
| Al cambiar el correo            | Crear otra access key con la casilla nueva, actualizar `.env`, reconstruir y subir |
| Al actualizar dependencias      | Leer las notas de versión, correr todas las verificaciones y probar el formulario  |

## Seguridad

- **Nunca subir al repositorio** `.env` ni contraseñas de cPanel, Titan o Web3Forms.
  El repositorio es público.
- Todo lo que empieza con `NEXT_PUBLIC_` queda visible en el sitio. No poner ahí
  ninguna contraseña.
- La access key es pública por diseño: solo permite enviar mensajes a la casilla. Si
  alguien abusa de ella, se crea otra y se reconstruye.
- No hay base de datos ni panel propio que atacar. Las cuentas que hay que proteger
  son las de HostGator, Titan, GitHub y Web3Forms, idealmente con verificación en dos
  pasos.

## Problemas comunes

| Síntoma                                               | Causa probable                                            | Solución                                           |
| ----------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------- |
| 403 en el inicio y 404 en lo demás                    | Los archivos quedaron en otra carpeta                     | Subirlos a `/public_html/zinfrasolutions.com`      |
| Una dirección inexistente muestra la 404 de HostGator | Falta `.htaccess`                                         | Mostrar archivos ocultos y subirlo                 |
| La página carga sin estilos                           | Falta `_next/` o se construyó con `NEXT_PUBLIC_BASE_PATH` | Repetir el build y la subida                       |
| «El formulario aún no está configurado»               | Se construyó sin `.env`                                   | Completar `.env`, reconstruir y subir              |
| El formulario confirma, pero el correo no llega       | Spam, o la key se creó con otra casilla                   | Revisar ambas cosas                                |
| «Tu solicitud no se envió»                            | Actuó un filtro antibot                                   | Esperar unos segundos, quitar enlaces y reintentar |
| 403 al probar Web3Forms con un script                 | El plan gratuito solo acepta navegadores                  | Probar desde la página                             |
| Una foto no aparece en su ficha                       | Falta `pieDeFoto` o la ruta no coincide                   | Revisar el `.md`, incluidas mayúsculas             |
| Una foto reemplazada se ve antigua                    | Caché de un año                                           | Publicarla con otro nombre                         |
| El formulario llega sin la línea elegida              | `titulo` y `LINEAS` no coinciden                          | Igualar ambos textos                               |
| Un cambio no se ve                                    | No se subió el build, o es la caché del navegador         | Subir `out/` y recargar con Ctrl+F5                |
| El build falla al descargar fuentes                   | Sin internet o Google Fonts bloqueado                     | Revisar la conexión y reintentar                   |

## Convenciones

- Todo en español: interfaz, comentarios, nombres y commits.
- Los comentarios explican el porqué de cada decisión, no lo que hace el código.
- Un commit por cambio, con prefijo: `feat`, `fix`, `docs`, `refactor` o `chore`.
- TypeScript, ESLint y Prettier sin errores antes de cada commit.
- Ningún dato del cliente se inventa: lo pendiente queda marcado y oculto.
