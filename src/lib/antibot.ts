/**
 * Filtros antibot del formulario de cotización. Corren en el navegador: el sitio
 * es estático y no hay servidor propio. Frenan a los bots que llenan el
 * formulario como una persona; no a quien postea directo a Web3Forms (la access
 * key es pública), que es lo que solo un captcha del lado de Web3Forms detiene.
 *
 * Ninguno debería tocar a una persona, pero puede pasar: por eso el formulario
 * avisa siempre que el envío no salió y nunca finge un éxito.
 */

/** Menos que esto entre que el formulario está listo y el envío es un bot. */
export const TIEMPO_MINIMO_MS = 3000

/** Más enlaces que esto en los textos libres es spam. */
const MAX_ENLACES = 2

/** Proporción de letras en alfabetos que un cliente chileno no usa. */
const MAX_ALFABETO_AJENO = 0.3

/** Límite de envíos por navegador. */
const LIMITE_ENVIOS = 3
const VENTANA_MS = 10 * 60 * 1000
const CLAVE_ENVIOS = 'zinfra:envios-cotizacion'

/**
 * Campos trampa: ocultos para personas, un bot los rellena. Solo una casilla, no
 * un campo de texto: el autocompletado del navegador puede rellenar un texto
 * oculto por una persona y descartar una cotización real.
 */
export const CAMPOS_TRAMPA = ['botcheck'] as const

const ENLACE = /(https?:\/\/|www\.)\S+/gi
// Cirílico, griego, árabe, hebreo, CJK (chino, japonés, coreano) y tailandés:
// el spam típico. El español completo (tildes, ñ, ü) queda fuera de esta lista.
const ALFABETO_AJENO =
  /[\u0370-\u03ff\u0400-\u04ff\u0590-\u05ff\u0600-\u06ff\u0e00-\u0e7f\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g
const LETRA = /\p{L}/gu

export type MotivoBot = 'trampa' | 'rapido' | 'enlaces' | 'alfabeto'

/**
 * Devuelve por qué el envío parece de un bot, o null si parece de una persona.
 * `textos` son los campos libres (mensaje, aplicación, nombre…).
 */
export function motivoBot({
  datos,
  textos,
  listoEn,
  ahora,
}: {
  datos: Record<string, string>
  textos: string[]
  listoEn: number
  ahora: number
}): MotivoBot | null {
  if (CAMPOS_TRAMPA.some((campo) => datos[campo])) return 'trampa'
  if (ahora - listoEn < TIEMPO_MINIMO_MS) return 'rapido'

  const texto = textos.join(' ')
  if ((texto.match(ENLACE) ?? []).length > MAX_ENLACES) return 'enlaces'

  const letras = (texto.match(LETRA) ?? []).length
  const ajenas = (texto.match(ALFABETO_AJENO) ?? []).length
  if (letras > 0 && ajenas / letras > MAX_ALFABETO_AJENO) return 'alfabeto'

  return null
}

// El registro de envíos vive en localStorage. Si no se puede leer o escribir
// (modo privado estricto, almacenamiento lleno) el límite no se aplica: es mejor
// dejar pasar a un bot que bloquear a una persona.
function leerEnvios(ahora: number): number[] {
  try {
    const crudo = window.localStorage.getItem(CLAVE_ENVIOS)
    const lista: unknown = crudo ? JSON.parse(crudo) : []
    if (!Array.isArray(lista)) return []
    return lista.filter(
      (t): t is number => typeof t === 'number' && ahora - t < VENTANA_MS
    )
  } catch {
    return []
  }
}

/** Si este navegador ya envió el máximo dentro de la ventana. */
export function superaLimiteEnvios(ahora: number): boolean {
  return leerEnvios(ahora).length >= LIMITE_ENVIOS
}

/** Anota un envío exitoso para el límite. */
export function registrarEnvio(ahora: number): void {
  try {
    const envios = [...leerEnvios(ahora), ahora]
    window.localStorage.setItem(CLAVE_ENVIOS, JSON.stringify(envios))
  } catch {
    // Sin almacenamiento no hay límite; ver leerEnvios.
  }
}
