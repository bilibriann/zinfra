#!/usr/bin/env node
/**
 * Verifica `out/` antes de subirlo a HostGator. Existe porque los tres modos de
 * fallo que tiene este export son silenciosos: el sitio se ve bien en local y
 * llega roto al hosting.
 *
 *   npm run check:export
 */
import { readFile, readdir, stat } from 'node:fs/promises'
import path from 'node:path'

const OUT = path.join(process.cwd(), 'out')
const fallos = []
const avisos = []

async function existe(rel) {
  try {
    await stat(path.join(OUT, rel))
    return true
  } catch {
    return false
  }
}

/** Concatena todos los .js del bundle: ahí se hornean las NEXT_PUBLIC_*. */
async function bundle() {
  const dir = path.join(OUT, '_next/static/chunks')
  let acc = ''
  async function recorrer(d) {
    for (const e of await readdir(d, { withFileTypes: true })) {
      const p = path.join(d, e.name)
      if (e.isDirectory()) await recorrer(p)
      else if (e.name.endsWith('.js')) acc += await readFile(p, 'utf8')
    }
  }
  await recorrer(dir)
  return acc
}

if (!(await existe('index.html'))) {
  console.error('✗ No existe out/. Corre `npm run build` primero.')
  process.exit(1)
}

// 1. .htaccess — sin él toda ruta que no sea "/" responde 404 en Apache/LiteSpeed.
if (!(await existe('.htaccess'))) {
  fallos.push('Falta out/.htaccess: /contacto y las demás rutas darán 404.')
}

// 2. basePath — el build de la demo de GitHub Pages cuelga todo de /zinfra/, que
// en el hosting definitivo (raíz del dominio) es un 404 en cada asset.
const index = await readFile(path.join(OUT, 'index.html'), 'utf8')
if (index.includes('/zinfra/_next/')) {
  fallos.push(
    'El build trae basePath /zinfra: se construyó con NEXT_PUBLIC_BASE_PATH puesta, como en el workflow de Pages. Usa `npm run build` a secas.'
  )
}

// 3. Formularios — NEXT_PUBLIC_* se hornean en build; sin .env salen inertes.
const js = await bundle()
if (!js.includes('api.web3forms.com')) {
  fallos.push(
    'El endpoint de formularios no quedó en el bundle: falta .env al construir. El formulario de cotización quedaría muerto.'
  )
} else if (js.includes('PEGA_AQUI_LA_ACCESS_KEY')) {
  fallos.push(
    'La access key de Web3Forms sigue siendo el placeholder: pon la real en .env y reconstruye.'
  )
}

// 4. Dominio — mientras siteConfig.url siga en TODO, los canonical, el sitemap y
// la ficha para buscadores apuntan a un dominio que no existe.
if (index.includes('todo.cl')) {
  avisos.push('siteConfig.url sigue en TODO: canonical y sitemap apuntan a todo.cl.')
}

// 5. SEO — los archivos que generan app/sitemap.ts y app/robots.ts.
for (const archivo of ['sitemap.xml', 'robots.txt', '404.html']) {
  if (!(await existe(archivo))) fallos.push(`Falta out/${archivo}.`)
}

for (const a of avisos) console.warn(`⚠ ${a}`)
for (const f of fallos) console.error(`✗ ${f}`)

if (fallos.length) {
  console.error(`\n${fallos.length} problema(s). No subas este export.`)
  process.exit(1)
}
console.log('✓ Export listo para HostGator.')
