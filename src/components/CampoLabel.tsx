/**
 * Rótulo flotante (clases `campo-*` de globals.css): va dentro del campo,
 * después del control en el HTML, y sube por encima del borde al enfocarlo o
 * cuando ya tiene texto. `fijo` lo deja siempre arriba (select). `requerido`
 * agrega el asterisco naranja del original; para lectores de pantalla el dato va
 * en el aria-required del control, así que el asterisco queda oculto.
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
      className="campo-rotulo text-body-md"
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
