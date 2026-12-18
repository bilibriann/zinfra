import path from 'path'
import fs from 'fs/promises'
import matter from 'gray-matter'

export interface Servicio {
  slug: string
  titulo: string
  /** Título largo para <title> y buscadores. El corto manda en el menú y las cards. */
  tituloSeo: string
  resumen: string
  descripcion: string
  /** Una línea sobre dónde y cuándo aplica el servicio. Opcional en el CMS. */
  alcance: string
  imagen: string
  /** true solo si el archivo declarado en `imagen` existe en /public al momento del build. */
  imagenDisponible: boolean
  /** Texto alternativo de `imagen`. Sin declarar: "Producto de la línea …". */
  imagenAlt: string
  /**
   * Foto vertical (4:5) de la cabecera de la página, en lugar de `imagen`. Vacía si
   * no se declara o el archivo no existe en /public: la cabecera usa `imagen`.
   */
  imagenCabecera: string
  imagenCabeceraAlt: string
  /** Se conserva para el CMS; la página de detalle ya no lo renderiza. */
  beneficios: string[]
  normas: string[]
  /** Slugs de src/content/sectores.json donde este servicio aplica. */
  sectores: string[]
  orden: number
  /** Fabricante del catálogo. Zinfra distribuye, no fabrica: la marca se declara. */
  marca: string
  /**
   * PDF del proveedor en /public/catalogos. Se enlaza tal cual, con su marca.
   * Vacío en una línea de servicio: la página y el home omiten los botones de PDF.
   */
  catalogo: string
  /** Familias de producto, tomadas del catálogo. Nada aquí se inventa. */
  familias: FamiliaProducto[]
  /**
   * Título de la lista de familias en la página y en el home. Una línea de
   * servicio (Sistemas eléctricos) no tiene "familias de producto" sino servicios.
   */
  tituloFamilias: string
  /** Bajada bajo ese título. Vacío usa el texto de catálogo de siempre. */
  introFamilias: string
  /** Razones para elegir la línea, en filas título/texto. Vacía: no se muestra. */
  ventajas: Ventaja[]
  /** Marcas con que se trabaja en una línea de servicio. Vacía: no se muestra. */
  marcasAsociadas: string[]
}

export interface Ventaja {
  titulo: string
  texto: string
}

/**
 * Fila de la ficha técnica. `campo` es opcional: el contenido viejo es una lista
 * de frases sueltas y debe seguir renderizando, así que una fila sin campo pinta
 * solo el valor. La etiqueta aparece cuando el CMS la declara.
 */
export interface Especificacion {
  campo: string
  valor: string
}

export interface FamiliaProducto {
  nombre: string
  /** Bajada técnica bajo el título de la familia. Opcional. */
  subtitulo: string
  /** Badges de la esquina superior: 2 o 3 datos de cabecera, cortos. */
  destacados: string[]
  items: Especificacion[]
  /** Foto de la familia en /public. Vacío o inexistente: la ficha va sin foto. */
  imagen: string
  /** Pie de foto y texto alternativo. Sin foto disponible no se muestra. */
  pieDeFoto: string
  imagenDisponible: boolean
  /**
   * PDF donde está la familia completa. Vacío usa el catálogo del servicio; se
   * declara solo cuando la familia vive en otro, como bola o aguja, que DE WIT
   * publica en el catálogo de vapor y no en el de válvulas.
   */
  catalogo: string
  /** Página del PDF donde empieza la familia; null si no está ubicada. */
  paginaCatalogo: number | null
}

const serviciosDir = path.join(process.cwd(), 'src/content/servicios')
const publicDir = path.join(process.cwd(), 'public')

async function comoFamilias(valor: unknown): Promise<FamiliaProducto[]> {
  if (!Array.isArray(valor)) return []
  const familias = await Promise.all(
    valor.map(async (f): Promise<FamiliaProducto[]> => {
      if (typeof f !== 'object' || f === null) return []
      const {
        nombre,
        subtitulo,
        destacados,
        items,
        imagen,
        pieDeFoto,
        catalogo,
        paginaCatalogo,
      } = f as Record<string, unknown>
      if (typeof nombre !== 'string') return []
      const ruta = typeof imagen === 'string' ? imagen : ''
      return [
        {
          nombre,
          subtitulo: typeof subtitulo === 'string' ? subtitulo : '',
          destacados: comoLista(destacados),
          items: comoEspecificaciones(items),
          imagen: ruta,
          pieDeFoto: typeof pieDeFoto === 'string' ? pieDeFoto : '',
          imagenDisponible: await existeEnPublic(ruta),
          catalogo: typeof catalogo === 'string' ? catalogo : '',
          paginaCatalogo:
            typeof paginaCatalogo === 'number' &&
            Number.isInteger(paginaCatalogo) &&
            paginaCatalogo > 0
              ? paginaCatalogo
              : null,
        },
      ]
    })
  )
  return familias.flat()
}

function comoVentajas(valor: unknown): Ventaja[] {
  if (!Array.isArray(valor)) return []
  return valor.flatMap((item) => {
    if (typeof item !== 'object' || item === null) return []
    const { titulo, texto } = item as Record<string, unknown>
    if (typeof titulo !== 'string') return []
    return [{ titulo, texto: typeof texto === 'string' ? texto : '' }]
  })
}

function comoLista(valor: unknown): string[] {
  return Array.isArray(valor)
    ? valor.filter((item): item is string => typeof item === 'string')
    : []
}

/**
 * Acepta las dos formas que convive el CMS: la frase suelta de siempre
 * (`- 'Servicio WOG, 1.000 PSIG'`) y el par declarado
 * (`- campo: Servicio` / `  valor: 'WOG, 1.000 PSIG'`).
 */
function comoEspecificaciones(valor: unknown): Especificacion[] {
  if (!Array.isArray(valor)) return []
  return valor.flatMap((item) => {
    if (typeof item === 'string') return [{ campo: '', valor: item }]
    if (typeof item !== 'object' || item === null) return []
    const { campo, valor: v } = item as Record<string, unknown>
    if (typeof v !== 'string') return []
    return [{ campo: typeof campo === 'string' ? campo : '', valor: v }]
  })
}

/**
 * El contenido lo edita un CMS, así que ningún campo nuevo puede asumirse presente:
 * un archivo escrito antes de esta versión debe seguir renderizando sin romper.
 */
async function normalizar(data: Record<string, unknown>): Promise<Servicio> {
  const imagen = typeof data.imagen === 'string' ? data.imagen : ''
  const cabecera = typeof data.imagenCabecera === 'string' ? data.imagenCabecera : ''

  return {
    slug: String(data.slug ?? ''),
    titulo: String(data.titulo ?? ''),
    tituloSeo:
      typeof data.tituloSeo === 'string' ? data.tituloSeo : String(data.titulo ?? ''),
    resumen: String(data.resumen ?? ''),
    descripcion: String(data.descripcion ?? ''),
    alcance: typeof data.alcance === 'string' ? data.alcance : '',
    imagen,
    imagenDisponible: await existeEnPublic(imagen),
    imagenAlt:
      typeof data.imagenAlt === 'string'
        ? data.imagenAlt
        : `Producto de la línea ${String(data.titulo ?? '')}`,
    imagenCabecera: (await existeEnPublic(cabecera)) ? cabecera : '',
    imagenCabeceraAlt:
      typeof data.imagenCabeceraAlt === 'string' ? data.imagenCabeceraAlt : '',
    beneficios: comoLista(data.beneficios),
    normas: comoLista(data.normas),
    sectores: comoLista(data.sectores),
    orden: Number(data.orden ?? 0),
    marca: typeof data.marca === 'string' ? data.marca : '',
    catalogo: typeof data.catalogo === 'string' ? data.catalogo : '',
    familias: await comoFamilias(data.familias),
    tituloFamilias:
      typeof data.tituloFamilias === 'string' && data.tituloFamilias.trim()
        ? data.tituloFamilias
        : 'Familias de producto',
    introFamilias: typeof data.introFamilias === 'string' ? data.introFamilias : '',
    ventajas: comoVentajas(data.ventajas),
    marcasAsociadas: comoLista(data.marcasAsociadas),
  }
}

/**
 * Las fotos de servicio aún no existen en /public. La página se diseñó para
 * funcionar sin ellas, así que se verifica en build en vez de renderizar un roto.
 */
export async function existeEnPublic(ruta: string): Promise<boolean> {
  if (!ruta.startsWith('/')) return false
  try {
    await fs.access(path.join(publicDir, ruta.slice(1)))
    return true
  } catch {
    return false
  }
}

export async function getAllServicios(): Promise<Servicio[]> {
  const files = await fs.readdir(serviciosDir)
  const servicios = await Promise.all(
    files
      .filter((f) => f.endsWith('.md'))
      .map(async (file) => {
        const raw = await fs.readFile(path.join(serviciosDir, file), 'utf8')
        const { data } = matter(raw)
        return normalizar(data)
      })
  )
  return servicios.sort((a, b) => a.orden - b.orden)
}

export async function getServicio(slug: string): Promise<Servicio | null> {
  try {
    const raw = await fs.readFile(path.join(serviciosDir, `${slug}.md`), 'utf8')
    const { data } = matter(raw)
    return normalizar(data)
  } catch {
    return null
  }
}
