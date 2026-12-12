'use client'

import { useEffect } from 'react'

/**
 * Un solo listener para todo el sitio (adaptado del PointerSpotlight de
 * br-design): guarda la posición del mouse en --mx / --my dentro del elemento
 * [data-foco] más cercano. La clase `foco-cursor` de globals.css dibuja con eso
 * el brillo que sigue al cursor. Solo mouse: con dedo no hay cursor que seguir.
 * No renderiza nada; se monta una vez en el layout raíz.
 */
export function FocoCursor() {
  useEffect(() => {
    let cuadro = 0
    const alMover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const objetivo = (e.target as Element | null)?.closest<HTMLElement>('[data-foco]')
      if (!objetivo) return
      cancelAnimationFrame(cuadro)
      cuadro = requestAnimationFrame(() => {
        const caja = objetivo.getBoundingClientRect()
        objetivo.style.setProperty('--mx', `${e.clientX - caja.left}px`)
        objetivo.style.setProperty('--my', `${e.clientY - caja.top}px`)
      })
    }
    document.addEventListener('pointermove', alMover, { passive: true })
    return () => {
      cancelAnimationFrame(cuadro)
      document.removeEventListener('pointermove', alMover)
    }
  }, [])

  return null
}
