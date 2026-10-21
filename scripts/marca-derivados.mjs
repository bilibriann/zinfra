/**
 * Deriva del logo los archivos de marca que el sitio publica:
 *
 *   public/logo/zinfra-logo-color.png  logo a color con fondo transparente
 *   src/app/favicon.ico                 16 y 32 px
 *   src/app/icon.png                    192 px, para Android y pestañas grandes
 *   src/app/apple-icon.png              180 px, para la pantalla de inicio de iOS
 *   src/app/opengraph-image.jpg         vista previa al compartir el link
 *
 *   npm run marca
 *
 * Se ejecuta a mano, no en cada build: el resultado se versiona como cualquier
 * otro asset. Parte de public/logo/zinfra-logo-claro.png, así que si cambia el
 * logo corre antes scripts/logo-transparente.mjs.
 */
import sharp from 'sharp'
import { writeFile } from 'node:fs/promises'

const LOGO = 'public/logo/ZINFRA-LOGO.png'
const LOGO_CLARO = 'public/logo/zinfra-logo-claro.png'
const HERO = 'public/images/hero/zinfra-home3.webp'

// Mismos valores que --marca-cuerpo y --color-accent en globals.css.
const AZUL = { r: 0x0d, g: 0x22, b: 0x58 }
const NARANJA = { r: 0xf5, g: 0x73, b: 0x00 }

async function rgba(ruta) {
  const { data, info } = await sharp(ruta)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  return { data, ancho: info.width, alto: info.height }
}

function aPng(data, ancho, alto) {
  return sharp(data, { raw: { width: ancho, height: alto, channels: 4 } })
}

/**
 * Los dos logos que usa el sitio, sin el margen vacío del original (casi la mitad
 * del lienzo): con margen, el wordmark se veía a la mitad de la altura que se le
 * daba en el header y el footer. Recortar algo ya recortado no cambia nada, así
 * que el script se puede correr las veces que sea.
 */
async function recortar(ruta) {
  const buf = await sharp(ruta).trim().png({ compressionLevel: 9 }).toBuffer()
  await writeFile(ruta, buf)
}

/**
 * El original es blanco opaco, y el header al hacer scroll no es blanco puro: es
 * bg-white/90 con desenfoque, así que deja pasar el color de lo que va debajo y
 * el logo se veía como un recuadro de otro blanco. Aquí se quita el blanco con
 * "color a alfa": cada píxel se reescribe como el color que, puesto sobre blanco
 * con esa opacidad, da exactamente el original. Sobre blanco se ve idéntico;
 * sobre cualquier otro fondo, el fondo pasa.
 */
async function logoColor() {
  const { data, ancho, alto } = await rgba(LOGO)
  const salida = Buffer.alloc(data.length)
  for (let i = 0; i < data.length; i += 4) {
    const minimo = Math.min(data[i], data[i + 1], data[i + 2])
    const alfa = (255 - minimo) / 255
    if (alfa === 0) continue
    for (let c = 0; c < 3; c++) {
      salida[i + c] = Math.round(255 - (255 - data[i + c]) / alfa)
    }
    salida[i + 3] = Math.round(alfa * 255)
  }
  await aPng(salida, ancho, alto)
    .png({ compressionLevel: 9 })
    .toFile('public/logo/zinfra-logo-color.png')
}

/**
 * La Λ naranja del wordmark, recortada sola y en naranja plano. Se toma del
 * original, que nunca se recorta, para que la raya naranja de abajo (bajo
 * y = 500) quede siempre en el mismo lugar y se pueda descartar: no es parte de
 * la letra. Mismo criterio de naranja y de opacidad que logo-transparente.mjs.
 */
async function lambda() {
  const { data, ancho, alto } = await rgba(LOGO)
  const salida = Buffer.alloc(data.length)
  for (let y = 0; y < Math.min(alto, 500); y++) {
    for (let x = 0; x < ancho; x++) {
      const i = (y * ancho + x) * 4
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]]
      if (!(r - b > 60 && r >= g && g > b)) continue
      const alfa = 255 - Math.min(r, g, b)
      if (alfa < 34) continue
      salida[i] = NARANJA.r
      salida[i + 1] = NARANJA.g
      salida[i + 2] = NARANJA.b
      salida[i + 3] = alfa > 120 ? 255 : Math.round(((alfa - 34) * 255) / (255 - 34))
    }
  }
  return aPng(salida, ancho, alto).png().trim().toBuffer()
}

/**
 * Cuadrado azul con la Λ al centro. `redondeado` solo para los íconos que el
 * navegador muestra tal cual: iOS recorta el suyo y quiere el cuadrado lleno.
 */
async function icono(letra, lado, redondeado) {
  const radio = redondeado ? Math.round(lado * 0.18) : 0
  const fondo = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${lado}" height="${lado}">` +
      `<rect width="${lado}" height="${lado}" rx="${radio}" fill="rgb(${AZUL.r},${AZUL.g},${AZUL.b})"/></svg>`
  )
  // A 16 px el margen se achica: con el de los tamaños grandes la letra no se lee.
  const escala = lado <= 32 ? 0.78 : 0.62
  const trazo = await sharp(letra)
    .resize(Math.round(lado * escala), Math.round(lado * escala), { fit: 'inside' })
    .toBuffer()
  return sharp(fondo)
    .composite([{ input: trazo, gravity: 'center' }])
    .png()
    .toBuffer()
}

/** ICO con PNGs embebidos, que todos los navegadores actuales aceptan. */
function ico(pngs) {
  const cabecera = Buffer.alloc(6)
  cabecera.writeUInt16LE(0, 0)
  cabecera.writeUInt16LE(1, 2)
  cabecera.writeUInt16LE(pngs.length, 4)
  const entradas = []
  let desplazamiento = 6 + 16 * pngs.length
  for (const { lado, png } of pngs) {
    const e = Buffer.alloc(16)
    e[0] = lado
    e[1] = lado
    e.writeUInt16LE(1, 4)
    e.writeUInt16LE(32, 6)
    e.writeUInt32LE(png.length, 8)
    e.writeUInt32LE(desplazamiento, 12)
    desplazamiento += png.length
    entradas.push(e)
  }
  return Buffer.concat([cabecera, ...entradas, ...pngs.map((p) => p.png)])
}

/**
 * 1200×630: la foto del hero bajo un velo del azul de marca y el logo claro al
 * centro. Sin texto aparte: sharp dibuja texto con las fuentes del sistema, no
 * con Poppins, y el wordmark ya dice lo que hay que decir.
 */
async function opengraph() {
  const ANCHO = 1200
  const ALTO = 630
  const velo = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ANCHO}" height="${ALTO}">` +
      `<rect width="${ANCHO}" height="${ALTO}" fill="rgb(${AZUL.r},${AZUL.g},${AZUL.b})" fill-opacity="0.78"/></svg>`
  )
  const logo = await sharp(LOGO_CLARO).resize({ width: 640 }).toBuffer()
  await sharp(HERO)
    .resize(ANCHO, ALTO, { fit: 'cover', position: 'right' })
    .composite([{ input: velo }, { input: logo, gravity: 'center' }])
    .jpeg({ quality: 85, mozjpeg: true })
    .toFile('src/app/opengraph-image.jpg')
}

await logoColor()
await recortar(LOGO_CLARO)
await recortar('public/logo/zinfra-logo-color.png')
const letra = await lambda()
await writeFile(
  'src/app/favicon.ico',
  ico([
    { lado: 16, png: await icono(letra, 16, true) },
    { lado: 32, png: await icono(letra, 32, true) },
  ])
)
await writeFile('src/app/icon.png', await icono(letra, 192, true))
await writeFile('src/app/apple-icon.png', await icono(letra, 180, false))
await opengraph()

console.log('Logo a color, favicon, íconos e imagen de Open Graph generados.')
