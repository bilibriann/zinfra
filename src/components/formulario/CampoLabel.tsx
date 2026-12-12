/**
 * Rótulo flotante (clases `campo-*` de globals.css): va dentro del campo,
 * después del control en el HTML, y sube sobre el campo al enfocarlo o cuando ya
 * tiene texto. Es el mismo objeto tipográfico que los `dt` de la columna de
 * contacto (mono, 12px, mayúsculas), así formulario y aside se leen como una
 * sola pieza. `fijo` lo deja siempre arriba. `requerido` agrega un
 * asterisco naranja; para lectores de pantalla el dato va en el aria-required
 * del control, así que el asterisco queda oculto. El selector de línea no usa
 * este rótulo sino el legend de su fieldset (CampoLineas).
 */
export default function CampoLabel({
  htmlFor,
  fijo = false,
  requerido = false,
  children,
}: {
  htmlFor: string
  fijo?: boolean
  requerido?: boolean
  children: React.ReactNode
}) {
  return (
    <label
      htmlFor={htmlFor}
      data-fijo={fijo || undefined}
      className="campo-rotulo text-label-sm font-mono uppercase"
    >
      {children}
      {requerido && (
        <span aria-hidden="true" className="campo-requerido">
          *
        </span>
      )}
    </label>
  )
}
