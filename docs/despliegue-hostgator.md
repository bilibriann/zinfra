# Despliegue en HostGator

El sitio es un export estático (`output: 'export'`): `npm run build` genera la
carpeta `out/` con HTML, CSS, JS, imágenes y PDF, y eso es lo único que se sube.
HostGator no corre Node; no hay nada que instalar en el servidor.

La demo de GitHub Pages (`bilibriann.github.io/zinfra/`) es otro build, con
`basePath` `/zinfra`. **No sirve para HostGator**: se construye siempre aparte,
como se indica abajo.

## 1. Datos que tienen que estar antes del build

Todo se hornea en el build: si algo cambia, hay que reconstruir y volver a subir.

| Dato                    | Dónde va                                         | Si falta                                                   |
| ----------------------- | ------------------------------------------------ | ---------------------------------------------------------- |
| Dominio                 | `siteConfig.url` en `src/config.ts`              | canonical, sitemap y la imagen al compartir apuntan a TODO |
| Correo corporativo      | `NEXT_PUBLIC_CONTACT_EMAIL` en `.env`            | no se muestra correo de respaldo si el envío falla         |
| Endpoint del formulario | `NEXT_PUBLIC_FORMS_ENDPOINT` en `.env`           | **el formulario no envía**                                 |
| Access key de Web3Forms | `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` en `.env`     | **el formulario no envía**                                 |
| Horario de atención     | `siteConfig.contacto.horario` en `src/config.ts` | se oculta (opcional)                                       |

- **Dominio**: escríbelo tal como debe quedar la dirección final, con `https://`,
  sin barra al final y con o sin `www` según se elija en el paso 5. Ejemplo:
  `https://www.zinfrasolutions.com`.
- **Web3Forms**: la access key se crea en [web3forms.com](https://web3forms.com)
  **con el correo corporativo de ZINFRA**, nunca con uno personal: en el plan
  gratuito las cotizaciones llegan al correo dueño de la key.

## 2. Archivo `.env`

En la raíz del repo, copia el ejemplo y completa los valores:

```bash
cp .env.example .env
```

```dotenv
NEXT_PUBLIC_FORMS_ENDPOINT=https://api.web3forms.com/submit
NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY=<la access key>
NEXT_PUBLIC_CONTACT_EMAIL=<correo corporativo>
```

`.env` está en `.gitignore`: no se sube al repo.

## 3. Build y verificación

Con Node 22:

```bash
npm ci
npm run build
npm run check:export
```

- `NEXT_PUBLIC_BASE_PATH` **no** debe estar definida en la terminal: es la de la
  demo de Pages y colgaría todo de `/zinfra/`.
- `check:export` revisa los fallos que no se ven en local: falta el
  `.htaccess`, el build trae `/zinfra`, el formulario quedó sin endpoint o con
  la key vacía, incompleta o de ejemplo, el dominio sigue en TODO, o faltan sitemap, robots o 404.
  **Si marca un problema (✗), no subas ese build.** Un aviso (⚠) es algo
  pendiente que no rompe el sitio.

## 4. Subida al hosting

1. Entra al cPanel de HostGator → **Administrador de archivos**.
2. Abre la raíz del dominio: **`/public_html/zinfrasolutions.com`**. No es
   `public_html` a secas. Se confirma en cPanel → **Dominios**, columna «Raíz del
   documento».
3. Activa **Configuración → Mostrar archivos ocultos**: el `.htaccess` empieza
   con punto y si no se ve no se sube.
4. Si la carpeta tiene un sitio anterior, descárgalo como respaldo y bórralo,
   salvo `.well-known/` y `cgi-bin/`, que son del servidor.
5. Sube el **contenido** de `out/`, no la carpeta `out` misma. Lo más rápido:
   comprime el contenido de `out/` en un `.zip`, súbelo y usa **Extraer**. Tras
   extraer, borra el `.zip`.
6. Revisa que en la raíz del dominio queden `index.html`, `.htaccess`, `404.html`,
   `sitemap.xml`, `robots.txt` y las carpetas `_next/`, `contacto/`,
   `instrumentacion/`, `neumatica/`, `vapor/`, `valvulas/`, `catalogos/`,
   `images/` y `logo/`.

## 5. SSL y redirección a https

1. cPanel → **Estado de SSL/TLS** (o **SSL/TLS Status**): confirma que el dominio
   tiene certificado. HostGator lo emite gratis con AutoSSL; si no aparece,
   ejecuta AutoSSL y espera a que termine.
2. Abre `https://<dominio>` y comprueba que carga sin aviso de seguridad.
3. La redirección ya está activa en `public/.htaccess`, bloque **«Redirección a
   https y dominio canónico»**, variante B (con `www`, la misma de
   `siteConfig.url`). Si cambias a un hosting o dominio sin certificado, comenta
   ese bloque con `#` hasta que el SSL funcione, reconstruye y vuelve a subir. Para un ajuste rápido se
   puede editar directo el `.htaccess` del servidor, pero luego hay que pasar el
   mismo cambio a `public/.htaccess`, o el próximo build lo pisa.
4. HSTS (la línea `Strict-Transport-Security` del mismo bloque) va al final y
   solo cuando la redirección lleve días funcionando: obliga a los navegadores a
   usar https por un año, y si el certificado falla el sitio queda inaccesible.

## 6. Revisión después de publicar

- [ ] `https://<dominio>/` carga con estilos, fotos y animaciones.
- [ ] `http://<dominio>` y la variante con o sin `www` redirigen a la dirección
      canónica.
- [ ] `/contacto`, `/instrumentacion`, `/neumatica`, `/vapor` y `/valvulas`
      cargan (sin la barra final redirigen a la versión con barra).
- [ ] `/una-ruta-que-no-existe` muestra la página 404 del sitio, no la de
      HostGator.
- [ ] Los cuatro catálogos PDF se abren desde el home y desde cada línea.
- [ ] **Formulario**: enviar una cotización de prueba real y confirmar que llega
      al correo corporativo. Esperar al menos 3 segundos tras cargar la página:
      un envío más rápido se descarta como bot.
- [ ] El botón de WhatsApp abre el chat con el mensaje escrito.
- [ ] `https://<dominio>/sitemap.xml` y `/robots.txt` muestran el dominio real.
- [ ] Al pegar el enlace en WhatsApp aparece la vista previa con imagen.
- [ ] En [securityheaders.com](https://securityheaders.com) aparecen
      `X-Frame-Options`, `X-Content-Type-Options` y `Referrer-Policy`.

## 7. Buscadores

1. [Google Search Console](https://search.google.com/search-console) → agregar
   propiedad de **dominio** y verificarla con el registro DNS que indica
   (en cPanel → **Zone Editor**).
2. **Sitemaps** → enviar `sitemap.xml`.

## 8. Actualizaciones

Cada cambio de contenido o de código es repetir los pasos 3 y 4: build,
`check:export` y subir el contenido nuevo de `out/` reemplazando el anterior.
Conviene borrar antes la carpeta `_next/` del servidor: sus archivos cambian de
nombre en cada build y los viejos se acumulan.

El HTML va sin caché (`.htaccess`), así que los cambios se ven al recargar; los
assets de `_next/` tienen caché larga porque su nombre cambia con cada build.

## 9. La demo de GitHub Pages

Se actualiza sola con cada push a `main` (`.github/workflows/deploy-pages.yml`).
Una vez publicado el sitio en HostGator conviene desactivarla (Settings → Pages
del repo), para que no haya dos copias públicas del mismo sitio.

## Problemas comunes

| Síntoma                                               | Causa                                      | Solución                                            |
| ----------------------------------------------------- | ------------------------------------------ | --------------------------------------------------- |
| Error 403 en el inicio y 404 en lo demás              | los archivos quedaron en otra carpeta      | subirlos a `/public_html/zinfrasolutions.com`       |
| Una dirección inexistente muestra la 404 de HostGator | no se subió `.htaccess`                    | mostrar archivos ocultos y subirlo                  |
| La página carga sin estilos ni imágenes               | build con `/zinfra` (el de Pages)          | `npm run build` sin `NEXT_PUBLIC_BASE_PATH`         |
| El formulario dice «aún no está configurado»          | build sin `.env`                           | crear `.env` (paso 2) y reconstruir                 |
| Las cotizaciones no llegan                            | key creada con otro correo, o caen en spam | revisar el correo dueño de la key y la carpeta spam |
| Bucle de redirecciones al activar https               | SSL aún no activo, o variante www distinta | volver a comentar el bloque y revisar el paso 5     |
| Un cambio no se ve                                    | caché del navegador                        | recarga forzada (Ctrl+F5)                           |
