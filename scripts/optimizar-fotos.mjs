/**
 * Convierte una foto de catálogo del proveedor en la imagen que sirve el sitio.
 *
 *   npm run fotos
 *
 * Los originales del cliente son de cámara: 349 MB en total, hasta 48 megapíxeles
 * por archivo. Todo lo que vive en public/ se copia tal cual a out/ y de ahí sube
 * a HostGator, así que los originales se guardan fuera (assets-originales/, que va
 * en .gitignore) y aquí se derivan las copias webp que sí se publican.
 *
 * El encuadre es `contain` sobre blanco, no `cover`: son fotos de producto sobre
 * fondo blanco y recortarlas a 4:3 le cortaría el volante o la brida a la válvula.
 * Prefiere una banda blanca a un producto mutilado.
 *
 * Para sumar una foto nueva basta agregar una línea a MAPA.
 */
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ORIGENES = 'assets-originales/fotos productos dewit/Fotos productos DEWIT'
const DESTINO = 'public/images'

const ANCHO = 1200
const ALTO = 900

// destino <- origen. El destino cuelga de public/images y es el que declara
// familias[].imagen en src/content/servicios/*.md; si no coincide, la página deja
// la ficha sin foto en vez de romperse.
const MAPA = [
  ['valvulas/bola.webp', `${ORIGENES}/WATSON MCDANIEL/Válvula de bola.jpg`],
  ['valvulas/globo.webp', `${ORIGENES}/WATSON MCDANIEL/ANSI 150LB-foto 1.jpg`],
  ['valvulas/aguja.webp', `${ORIGENES}/WATSON MCDANIEL/Dewit_220-png.png`],
  ['valvulas/solenoides.webp', `${ORIGENES}/WATSON MCDANIEL/Dewit W-220.jpg`],

  ['vapor/trampeo.webp', `${ORIGENES}/WATSON MCDANIEL/TD-52.jpg`],
  ['vapor/regulacion.webp', `${ORIGENES}/WATSON MCDANIEL/04 (2).png`],
  ['vapor/solenoides.webp', `${ORIGENES}/WATSON MCDANIEL/W210-0.jpg`],
  ['vapor/juntas-rotativas.webp', `${ORIGENES}/WATSON MCDANIEL/HS.jpg`],
  ['vapor/instrumentacion.webp', `${ORIGENES}/WATSON MCDANIEL/Valvula aguja laton.jpg`],

  ['instrumentacion/industriales.webp', `${ORIGENES}/DE WIT/255-100-2-A.png`],
  ['instrumentacion/proceso.webp', `${ORIGENES}/DE WIT/2005SS-100.jpg`],
  ['instrumentacion/frente-solido.webp', `${ORIGENES}/DE WIT/2000-115L.jpg`],
  ['instrumentacion/alta-precision.webp', `${ORIGENES}/DE WIT/91-P a.png`],
  ['instrumentacion/diafragma.webp', `${ORIGENES}/DE WIT/65R-63.jpg`],
  ['instrumentacion/diferencial.webp', `${ORIGENES}/DE WIT/PMD100L.jpg`],
  [
    'instrumentacion/transmisores.webp',
    `${ORIGENES}/WATSON MCDANIEL/Transmisor de Presión 1.png`,
  ],

  ['neumatica/tratamiento-aire.webp', `${ORIGENES}/DE WIT NEUMÁTICA/filtros1 72dpi.png`],
  ['neumatica/complementos.webp', `${ORIGENES}/DE WIT NEUMÁTICA/7902.jpg`],
  ['neumatica/proceso.webp', `${ORIGENES}/WATSON MCDANIEL/2W.JPG`],
  ['neumatica/cilindros.webp', `${ORIGENES}/DE WIT NEUMÁTICA/DNC-32X50-A.jpg`],
  ['neumatica/conexiones.webp', `${ORIGENES}/DE WIT NEUMÁTICA/Grupo_5.jpg`],

  // Foto de cada línea en el home: la declara `imagen` en el frontmatter del servicio.
  ['servicios/instrumentacion.webp', `${ORIGENES}/DE WIT/2005SS-100.jpg`],
  ['servicios/neumatica.webp', `${ORIGENES}/DE WIT NEUMÁTICA/DNC-32X50-A.jpg`],
  ['servicios/vapor.webp', `${ORIGENES}/WATSON MCDANIEL/TD-52.jpg`],
  ['servicios/valvulas.webp', `${ORIGENES}/WATSON MCDANIEL/Válvula de bola.jpg`],
]

for (const [nombre, origen] of MAPA) {
  const salida = path.join(DESTINO, nombre)
  await mkdir(path.dirname(salida), { recursive: true })
  const info = await sharp(origen)
    .resize(ANCHO, ALTO, {
      fit: 'contain',
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    })
    .webp({ quality: 82 })
    .toFile(salida)

  const kb = Math.round(info.size / 1024)
  console.log(
    `${nombre.padEnd(36)} ${String(kb).padStart(4)} kB  <- ${path.basename(origen)}`
  )
}

// Fotos de Sistemas eléctricos: escenas de trabajo, no producto sobre blanco, así
// que llenan el encuadre (`cover`). `en-hero` va vertical (4:5) en la cabecera; las
// otras dos, a 4:3 en el cuerpo. La del técnico es vertical y se recorta desde el
// casco. La de medición sirve además de foto de la banda del home.
{
  const dir = 'assets-originales/Sistemas electricos'
  const cabecera = `${dir}/en-hero.jpg`
  const tecnico = `${dir}/colsan-ltda-LMb98OOtoYU-unsplash.jpg`
  const medicion = `${dir}/toolmash-expo-PkHf7BUWbtk-unsplash.jpg`
  const fotos = [
    {
      nombre: 'servicios/sistemas-electricos.webp',
      origen: medicion,
      ancho: 1200,
      alto: 900,
    },
    {
      nombre: 'sistemas-electricos/cabecera.webp',
      origen: cabecera,
      ancho: 960,
      alto: 1200,
    },
    {
      nombre: 'sistemas-electricos/proyectos-instalacion.webp',
      origen: tecnico,
      ancho: 1200,
      alto: 900,
      recorte: { left: 0, top: 600, width: 3024, height: 2268 },
    },
  ]
  for (const { nombre, origen, ancho, alto, recorte } of fotos) {
    const salida = path.join(DESTINO, nombre)
    await mkdir(path.dirname(salida), { recursive: true })
    const foto = sharp(origen)
    if (recorte) foto.extract(recorte)
    const info = await foto
      .resize(ancho, alto, { fit: 'cover' })
      .webp({ quality: 80 })
      .toFile(salida)

    const kb = Math.round(info.size / 1024)
    console.log(
      `${nombre.padEnd(36)} ${String(kb).padStart(4)} kB  <- ${path.basename(origen)}`
    )
  }
}

// Fondo del hero: foto ambiental, no de producto. Va a sangre con `cover`, así
// que se conserva su proporción y solo se limita el ancho.
{
  const nombre = 'hero/zinfra-home3.webp'
  const origen = 'assets-originales/background/zinfra home 3.jpeg'
  const salida = path.join(DESTINO, nombre)
  await mkdir(path.dirname(salida), { recursive: true })
  const info = await sharp(origen)
    .resize({ width: 1920, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(salida)

  const kb = Math.round(info.size / 1024)
  console.log(
    `${nombre.padEnd(36)} ${String(kb).padStart(4)} kB  <- ${path.basename(origen)}`
  )
}
