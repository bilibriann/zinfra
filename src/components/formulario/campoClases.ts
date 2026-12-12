// Campos de ficha técnica: sin caja, solo una regla inferior, como las filas de
// familias y catálogos del home. Al enfocar, una línea azul de 2px crece de
// izquierda a derecha sobre la regla (`campo-linea` en globals.css, el mismo
// gesto que el subrayado de los enlaces); sin ring ni glow. `campo-control`
// engancha el rótulo flotante.
export const CONTROL =
  'campo-control campo-linea block w-full rounded-none border-0 border-b bg-transparent px-0 text-body-md text-on-surface focus:outline-none'

// Alto común de los inputs. 48px es el mínimo cómodo para un control de 16px.
export const ALTO_CONTROL = 'h-12'

export function bordeCampo(hayError: boolean) {
  return hayError ? 'border-error' : 'border-outline'
}
