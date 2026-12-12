'use client'

import { useRef, useState, type ReactNode } from 'react'

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

interface ResaltadoListaProps {
  children: ReactNode
  /** Clases del fondo resaltado (color y opacidad). */
  fondo: string
  /** Clases de la barra fina a la izquierda del resaltado. */
  barra: string
  /** Si las filas no resaltadas se atenúan mientras hay una activa. */
  atenuar?: boolean
  className?: string
}

// Cuánto sobresale el resaltado a cada lado de la fila, en px: deja aire entre
// la barra y el texto sin mover el layout.
const SANGRIA = 12

/**
 * Resaltado que sigue al cursor por las filas de una lista. Cada fila marcada
 * con `data-resaltable` recibe, al pasar el cursor (o el foco del teclado), un
 * fondo suave con una barra a la izquierda; al cambiar de fila el fondo se
 * desliza hasta la nueva. La fila activa lleva `data-actual`, para que sus hijos
 * cambien de color con `group-data-[actual]/fila:`.
 *
 * Solo reacciona a punteros que pueden hacer hover (mouse, lápiz): en pantallas
 * táctiles un toque dejaría la fila marcada. Con movimiento reducido el fondo
 * aparece en su lugar sin deslizarse (motion-reduce en la transición).
 */
export function ResaltadoLista({
  children,
  fondo,
  barra,
  atenuar = false,
  className = '',
}: ResaltadoListaProps) {
  const contenedorRef = useRef<HTMLDivElement>(null)
  const actualRef = useRef<HTMLElement | null>(null)
  const [rect, setRect] = useState<Rect | null>(null)
  const [visible, setVisible] = useState(false)
  // Solo se desliza entre filas: al entrar a la lista desde fuera el fondo
  // aparece directo en su fila, sin viajar desde la posición anterior.
  const [deslizar, setDeslizar] = useState(false)

  function activar(fila: HTMLElement) {
    const contenedor = contenedorRef.current
    if (!contenedor || fila === actualRef.current) return
    actualRef.current?.removeAttribute('data-actual')
    fila.setAttribute('data-actual', '')
    actualRef.current = fila
    const base = contenedor.getBoundingClientRect()
    const caja = fila.getBoundingClientRect()
    setRect({
      x: caja.left - base.left - SANGRIA,
      y: caja.top - base.top,
      w: caja.width + SANGRIA * 2,
      h: caja.height,
    })
    setDeslizar(visible)
    setVisible(true)
  }

  function desactivar() {
    actualRef.current?.removeAttribute('data-actual')
    actualRef.current = null
    setVisible(false)
  }

  function filaDe(objetivo: EventTarget | null) {
    if (!(objetivo instanceof Element)) return null
    const fila = objetivo.closest<HTMLElement>('[data-resaltable]')
    return fila && contenedorRef.current?.contains(fila) ? fila : null
  }

  return (
    <div
      ref={contenedorRef}
      className={`resaltado-lista relative ${className}`}
      data-resaltando={visible && atenuar ? '' : undefined}
      onPointerOver={(event) => {
        if (event.pointerType === 'touch') return
        const fila = filaDe(event.target)
        if (fila) activar(fila)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'touch') desactivar()
      }}
      onFocus={(event) => {
        const fila = filaDe(event.target)
        if (fila) activar(fila)
      }}
      onBlur={(event) => {
        if (!filaDe(event.relatedTarget)) desactivar()
      }}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 rounded-sm duration-200 ease-out motion-reduce:transition-opacity ${deslizar ? 'transition-[transform,width,height,opacity]' : 'transition-opacity'} ${fondo} ${visible ? 'opacity-100' : 'opacity-0'}`}
        style={
          rect
            ? {
                transform: `translate(${rect.x}px, ${rect.y}px)`,
                width: rect.w,
                height: rect.h,
              }
            : { width: 0, height: 0 }
        }
      >
        <span className={`absolute inset-y-0 left-0 w-0.5 ${barra}`} />
      </div>
      {children}
    </div>
  )
}
