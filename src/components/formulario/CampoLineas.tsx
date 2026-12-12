import CampoError from '@/components/formulario/CampoError'

type CampoLineasProps = {
  name: string
  label: string
  opciones: { valor: string; etiqueta: string }[]
  error?: string
  requerido?: boolean
  className?: string
}

/**
 * Selector de línea de producto: botones seleccionables en vez de un
 * desplegable. Es un toque menos para elegir y deja ver de un vistazo qué
 * líneas maneja ZINFRA. Por debajo son radios nativos (un fieldset con su
 * legend), así que el teclado (flechas), form.reset() y FormData funcionan como
 * siempre; el radio queda oculto y el <label> que lo envuelve es el botón. La
 * opción marcada pasa al azul de marca con un ✓, y el foco de teclado se dibuja
 * en el botón con :has(), porque el radio no se ve.
 */
export default function CampoLineas({
  name,
  label,
  opciones,
  error,
  requerido = false,
  className = '',
}: CampoLineasProps) {
  const idError = `${name}-error`

  return (
    // role="radiogroup": a diferencia del fieldset (group) y del radio, admite
    // aria-required y aria-invalid, que así se anuncian una vez para el grupo.
    <fieldset
      role="radiogroup"
      aria-required={requerido || undefined}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? idError : undefined}
      className={className}
    >
      <legend className="text-label-sm font-mono uppercase text-on-surface-variant">
        {label}
        {requerido && (
          <span aria-hidden="true" className="ml-0.5 text-accent">
            *
          </span>
        )}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {opciones.map((opcion) => (
          <label
            key={opcion.valor}
            className={`group/linea text-body-md inline-flex cursor-pointer items-center gap-2 rounded-md border bg-surface px-4 py-2.5 font-semibold text-on-surface transition-[color,background-color,border-color,scale] duration-150 select-none hover:border-primary active:scale-[0.97] has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-on-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary motion-reduce:active:scale-100 ${error ? 'border-error' : 'border-outline'}`}
          >
            <input type="radio" name={name} value={opcion.valor} className="sr-only" />
            {/* El ✓ ocupa su lugar siempre (solo cambia la opacidad): así el
                botón no cambia de ancho al marcarse y la fila no salta. */}
            <span
              aria-hidden="true"
              className="text-sm opacity-0 transition-opacity duration-150 group-has-[:checked]/linea:opacity-100"
            >
              ✓
            </span>
            {opcion.etiqueta}
          </label>
        ))}
      </div>
      {error && <CampoError id={idError}>{error}</CampoError>}
    </fieldset>
  )
}
