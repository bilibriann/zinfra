import CampoError from '@/components/CampoError'
import CampoLabel from '@/components/CampoLabel'
import { ALTO_CONTROL, CONTROL, bordeCampo } from '@/components/campoClases'

type CampoSelectProps = Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  'className'
> & {
  id: string
  label: string
  error?: string
  /** Campo obligatorio: asterisco en el rótulo y aria-required. */
  requerido?: boolean
  opciones: { valor: string; etiqueta: string }[]
  /** Va al contenedor, no al select: es donde el formulario declara cuántas columnas ocupa el campo. */
  className?: string
}

export default function CampoSelect({
  id,
  label,
  error,
  requerido = false,
  opciones,
  className = '',
  ...props
}: CampoSelectProps) {
  const idError = `${id}-error`

  return (
    <div className={`campo ${className}`}>
      <select
        id={id}
        defaultValue=""
        aria-required={requerido || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? idError : undefined}
        // color-scheme oscuro: la lista nativa de opciones hereda el texto blanco
        // y sin esto quedaría blanco sobre blanco.
        className={`${CONTROL} ${bordeCampo(Boolean(error))} ${ALTO_CONTROL} [color-scheme:dark]`}
        {...props}
      >
        <option value="" disabled>
          Selecciona una opción
        </option>
        {opciones.map((opcion) => (
          <option key={opcion.valor} value={opcion.valor}>
            {opcion.etiqueta}
          </option>
        ))}
      </select>
      <CampoLabel htmlFor={id} fijo requerido={requerido}>
        {label}
      </CampoLabel>
      {error && <CampoError id={idError}>{error}</CampoError>}
    </div>
  )
}
