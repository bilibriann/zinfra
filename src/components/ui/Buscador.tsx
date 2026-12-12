'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { siteConfig, esPendiente } from '@/config'
import { buscar, type EntradaBusqueda } from '@/lib/busqueda'
import { SearchIcon } from '@/components/ui/icons'

interface Props {
  indice: EntradaBusqueda[]
}

/**
 * Buscador de familias de producto para el hero. Filtra en el navegador sobre el
 * índice que el home arma en build, así que no necesita servidor. Sigue el patrón
 * combobox de ARIA: el foco se queda en el input y las flechas mueven la opción
 * activa vía aria-activedescendant.
 *
 * Sin resultados no deja un callejón: quien busca algo que no está en el catálogo
 * es justo quien hay que llevar a cotizar.
 */
export function Buscador({ indice }: Props) {
  const router = useRouter()
  const id = useId()
  const listaId = `${id}-lista`
  const [consulta, setConsulta] = useState('')
  const [abierto, setAbierto] = useState(false)
  const [activo, setActivo] = useState(-1)
  const contenedorRef = useRef<HTMLFormElement>(null)

  const resultados = useMemo(() => buscar(indice, consulta), [indice, consulta])
  const hayConsulta = consulta.trim() !== ''
  const mostrar = abierto && hayConsulta

  const whatsapp = siteConfig.contacto.whatsapp
  const urlWhatsapp = esPendiente(whatsapp)
    ? null
    : `https://wa.me/${whatsapp!.replace(/\D/g, '')}?text=${encodeURIComponent(
        `Hola, busco: ${consulta.trim()}`
      )}`

  useEffect(() => {
    if (!mostrar) return
    function alClicFuera(event: PointerEvent) {
      if (!contenedorRef.current?.contains(event.target as Node)) setAbierto(false)
    }
    document.addEventListener('pointerdown', alClicFuera)
    return () => document.removeEventListener('pointerdown', alClicFuera)
  }, [mostrar])

  function ir(href: string) {
    setAbierto(false)
    router.push(href)
  }

  function alTeclear(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      if (mostrar) setAbierto(false)
      else setConsulta('')
      return
    }
    if (resultados.length === 0) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setAbierto(true)
      setActivo((i) => (i + 1) % resultados.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setAbierto(true)
      setActivo((i) => (i <= 0 ? resultados.length - 1 : i - 1))
    }
  }

  return (
    <form
      ref={contenedorRef}
      role="search"
      className="relative w-full max-w-2xl"
      onSubmit={(event) => {
        event.preventDefault()
        // Enter sin opción marcada lleva al primer resultado: es lo que el
        // cliente ve arriba de la lista.
        const elegido = resultados[activo] ?? resultados[0]
        if (elegido) ir(elegido.entrada.href)
      }}
    >
      <label htmlFor={`${id}-input`} className="sr-only">
        Buscar un producto
      </label>
      <SearchIcon
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant"
      />
      <input
        id={`${id}-input`}
        type="search"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={mostrar}
        aria-controls={listaId}
        aria-activedescendant={
          mostrar && activo >= 0 ? `${id}-opcion-${activo}` : undefined
        }
        placeholder="Busca un producto: guillotina, manómetro, cilindro…"
        value={consulta}
        onChange={(event) => {
          setConsulta(event.target.value)
          setAbierto(true)
          setActivo(-1)
        }}
        onFocus={() => setAbierto(true)}
        onKeyDown={alTeclear}
        className="text-body-md h-14 w-full rounded-md border border-white/40 bg-surface pl-12 pr-4 text-on-surface shadow-lg shadow-primary/30 placeholder:text-on-surface-variant focus:border-accent focus:shadow-[inset_0_0_0_1px_var(--color-accent)] focus:outline-none"
      />

      {mostrar && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-md border border-outline-variant bg-surface text-on-surface shadow-xl shadow-primary/25">
          {resultados.length > 0 ? (
            <ul id={listaId} role="listbox" aria-label="Productos encontrados">
              {resultados.map(({ entrada, fragmento }, i) => (
                <li
                  key={entrada.href}
                  id={`${id}-opcion-${i}`}
                  role="option"
                  aria-selected={i === activo}
                  onPointerEnter={() => setActivo(i)}
                >
                  {/* El enlace es el que navega con el mouse (y deja abrir en otra
                      pestaña); fuera del orden de tabulación porque con teclado se
                      llega por las flechas. */}
                  <Link
                    href={entrada.href}
                    tabIndex={-1}
                    onClick={() => setAbierto(false)}
                    className={`block border-b border-outline-variant px-4 py-3 last:border-b-0 ${
                      i === activo ? 'bg-primary-tint' : ''
                    }`}
                  >
                    <span className="text-label-sm block font-mono uppercase text-tertiary">
                      {entrada.servicio}
                    </span>
                    <span className="text-body-md block font-semibold text-on-surface">
                      {entrada.familia}
                    </span>
                    {(fragmento || entrada.subtitulo) && (
                      <span className="text-body-md block truncate text-on-surface-variant">
                        {fragmento || entrada.subtitulo}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div id={listaId} role="status" className="px-4 py-4">
              <p className="text-body-md font-semibold">
                No encontramos «{consulta.trim()}»
              </p>
              <p className="text-body-md mt-1 text-on-surface-variant">
                Puede que lo tengamos fuera del catálogo publicado. Escríbenos y lo
                cotizamos igual.
              </p>
              <div className="text-body-md mt-3 flex flex-wrap gap-x-6 gap-y-2 font-semibold text-primary">
                <Link href="/contacto" className="subrayado-crece">
                  Solicitar cotización →
                </Link>
                {urlWhatsapp && (
                  <a
                    href={urlWhatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="subrayado-crece"
                  >
                    Preguntar por WhatsApp →
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </form>
  )
}
