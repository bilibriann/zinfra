import Link from 'next/link'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { ArrowRightIcon } from '@/components/ui/icons'

type Variant = 'primary' | 'white' | 'azul'

// Gesto sobrio, común a todos los CTA del sitio: en hover cambia el tono (sin
// elevarse ni proyectar brillo) y la flecha avanza 4px; al presionar el botón se
// encoge apenas (scale 0.97). El tono del sitio es industrial y serio; el botón
// confirma la acción sin llamar la atención sobre sí mismo.
const base =
  'group/btn inline-flex items-center justify-center gap-2 rounded-md px-8 py-3.5 text-base font-bold transition-[color,background-color,scale] duration-150 active:scale-[0.97] motion-reduce:active:scale-100'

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

/** Flecha que avanza cuando el cursor pasa por el botón. */
function Flecha() {
  return (
    <ArrowRightIcon
      aria-hidden="true"
      className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-1 motion-reduce:transition-none"
    />
  )
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  /** Flecha a la derecha del texto. Por defecto no: un submit no navega. */
  flecha?: boolean
}

export function Button({
  variant = 'primary',
  flecha = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button className={buttonClass(variant, className)} {...props}>
      {children}
      {flecha && <Flecha />}
    </button>
  )
}

interface ButtonLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: string
  variant?: Variant
  /** Flecha a la derecha del texto. Por defecto sí: el botón lleva a otra página. */
  flecha?: boolean
  children?: ReactNode
}

/**
 * Un CTA que navega. Existe para no envolver <Button> en <Link>: anidar un
 * <button> dentro de un <a> es HTML inválido y en móvil deja el tap en tierra
 * de nadie entre los dos elementos.
 */
export function ButtonLink({
  href,
  variant = 'primary',
  flecha = true,
  className = '',
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link href={href} className={buttonClass(variant, className)} {...props}>
      {children}
      {flecha && <Flecha />}
    </Link>
  )
}
