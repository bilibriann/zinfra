import CampoError from '@/components/formulario/CampoError'
import CampoLabel from '@/components/formulario/CampoLabel'
import { ALTO_CONTROL, CONTROL, bordeCampo } from '@/components/formulario/campoClases'

type CampoTextoProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'className'> & {
  id: string
  label: string
  error?: string
  /** Campo obligatorio: asterisco en el rótulo y aria-required. */
  requerido?: boolean
  /** Va al contenedor, no al input: es donde el formulario declara cuántas columnas ocupa el campo. */
  className?: string
}

export default function CampoTexto({
  id,
  label,
  error,
  requerido = false,
  className = '',
  ...props
}: CampoTextoProps) {
  const idError = `${id}-error`

  return (
    <div className={`campo ${className}`}>
      <input
        id={id}
        aria-required={requerido || undefined}
        placeholder=" "
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? idError : undefined}
        className={`${CONTROL} ${bordeCampo(Boolean(error))} ${ALTO_CONTROL}`}
        {...props}
      />
      <CampoLabel htmlFor={id} requerido={requerido}>
        {label}
      </CampoLabel>
      {error && <CampoError id={idError}>{error}</CampoError>}
    </div>
  )
}
