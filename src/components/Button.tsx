import Link from 'next/link'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'white' | 'azul'

// Gesto sobrio, común a todos los CTA del sitio: en hover solo cambia el tono
// (sin elevarse ni proyectar brillo) y al presionar se hunde 1px. El tono del
// sitio es industrial y serio; el botón confirma la acción sin llamar la
// atención sobre sí mismo.
const base =
  'inline-flex items-center justify-center rounded-md px-8 py-3.5 text-base font-bold transition-colors duration-150 active:translate-y-px'

const variants: Record<Variant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-container',
  white: 'bg-white text-primary hover:bg-white/85',
  // Para las franjas amarillas: el naranja sobre amarillo casi no se distingue
  // (luminancias parecidas), el azul contrasta fuerte.
  azul: 'bg-primary text-on-primary hover:bg-primary/90',
}

function buttonClass(variant: Variant, className: string) {
  return `${base} ${variants[variant]} ${className}`
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  return <button className={buttonClass(variant, className)} {...props} />
}

interface ButtonLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: string
  variant?: Variant
}

/**
 * Un CTA que navega. Existe para no envolver <Button> en <Link>: anidar un
 * <button> dentro de un <a> es HTML inválido y en móvil deja el tap en tierra
 * de nadie entre los dos elementos.
 */
export function ButtonLink({
  href,
  variant = 'primary',
  className = '',
  ...props
}: ButtonLinkProps) {
  return <Link href={href} className={buttonClass(variant, className)} {...props} />
}
