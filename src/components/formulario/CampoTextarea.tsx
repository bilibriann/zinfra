import CampoError from '@/components/formulario/CampoError'
import CampoLabel from '@/components/formulario/CampoLabel'
import { CONTROL, bordeCampo } from '@/components/formulario/campoClases'

type CampoTextareaProps = Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  'className'
> & {
  id: string
  label: string
  error?: string
  /** Campo obligatorio: asterisco en el rótulo y aria-required. */
  requerido?: boolean
  /** Va al contenedor, no al textarea: es donde el formulario declara cuántas columnas ocupa el campo. */
  className?: string
}

export default function CampoTextarea({
  id,
  label,
  error,
  requerido = false,
  className = '',
  ...props
}: CampoTextareaProps) {
  const idError = `${id}-error`

  return (
    <div className={`campo ${className}`}>
      <textarea
        id={id}
        aria-required={requerido || undefined}
        placeholder=" "
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? idError : undefined}
        // Crece con el texto (field-sizing) en vez de abrir una caja alta vacía, que
        // sin borde alrededor no se leería como campo.
        className={`${CONTROL} ${bordeCampo(Boolean(error))} min-h-24 resize-none py-3 [field-sizing:content]`}
        {...props}
      />
      <CampoLabel htmlFor={id} requerido={requerido}>
        {label}
      </CampoLabel>
      {error && <CampoError id={idError}>{error}</CampoError>}
    </div>
  )
}
