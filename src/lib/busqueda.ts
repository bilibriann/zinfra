import type { Servicio } from '@/lib/servicios'

// Vive aparte de servicios.ts porque aquel importa fs y este lo usa también el
// buscador, que corre en el navegador. Solo el tipo cruza: `import type` no
// arrastra el módulo al bundle del cliente.

/**
 * Una familia de producto tal como la recorre el buscador. El índice se arma en
 * build desde el contenido del CMS y viaja al cliente como prop: no hay API ni
 * servidor que consultar, que en hosting estático no existiría.
 */
export interface EntradaBusqueda {
  servicio: string
  slug: string
  familia: string
  subtitulo: string
  /** Destacados y fichas, ya aplanados en frases sueltas para mostrar el fragmento. */
  datos: string[]
  marca: string
  href: string
}

/**
 * id del <article> de cada familia en la página de servicio, y el #hash al que
 * apunta cada resultado. Se deriva del nombre: si el CMS lo cambia, ancla y enlace
 * cambian juntos.
 */
export function anclaFamilia(nombre: string): string {
  return normalizar(nombre)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Minúsculas y sin tildes: "valvula" debe encontrar "Válvula". */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

export function indiceBusqueda(servicios: Servicio[]): EntradaBusqueda[] {
  return servicios.flatMap((servicio) =>
    servicio.familias.map((familia) => ({
      servicio: servicio.titulo,
      slug: servicio.slug,
      familia: familia.nombre,
      subtitulo: familia.subtitulo,
      datos: [
        ...familia.destacados,
        ...familia.items.map((item) =>
          item.campo ? `${item.campo}: ${item.valor}` : item.valor
        ),
      ],
      marca: servicio.marca,
      href: `/${servicio.slug}/#${anclaFamilia(familia.nombre)}`,
    }))
  )
}

export interface Resultado {
  entrada: EntradaBusqueda
  /** La frase de la ficha que explica por qué apareció. Vacío si coincidió el título. */
  fragmento: string
}

/**
 * Cada palabra de la consulta tiene que aparecer en algún campo de la familia
 * ("guillotina 36" no trae todas las guillotinas ni todo lo que mide 36"). Pesa
 * más coincidir en el nombre que en el servicio o en la ficha, para que lo que
 * se nombra primero salga primero.
 */
export function buscar(
  indice: EntradaBusqueda[],
  consulta: string,
  limite = 6
): Resultado[] {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean)
  if (palabras.length === 0) return []

  const puntuados = indice.flatMap((entrada) => {
    const nombre = normalizar(entrada.familia)
    const cabecera = normalizar(
      `${entrada.servicio} ${entrada.subtitulo} ${entrada.marca}`
    )
    const datos = entrada.datos.map(normalizar)

    let puntaje = 0
    for (const palabra of palabras) {
      if (nombre.includes(palabra)) puntaje += 3
      else if (cabecera.includes(palabra)) puntaje += 2
      else if (datos.some((d) => d.includes(palabra))) puntaje += 1
      else return []
    }

    // El fragmento solo aporta si alguna palabra no estaba ya a la vista en el
    // nombre: ahí se muestra la frase de la ficha que más palabras reúne.
    let fragmento = ''
    if (palabras.some((p) => !nombre.includes(p))) {
      let mejor = 0
      datos.forEach((dato, i) => {
        const aciertos = palabras.filter((p) => dato.includes(p)).length
        if (aciertos > mejor) {
          mejor = aciertos
          fragmento = entrada.datos[i]
        }
      })
    }

    return [{ entrada, fragmento, puntaje }]
  })

  return puntuados
    .sort((a, b) => b.puntaje - a.puntaje)
    .slice(0, limite)
    .map(({ entrada, fragmento }) => ({ entrada, fragmento }))
}
