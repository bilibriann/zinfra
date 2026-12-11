'use client'

import { useEffect, useRef, useState } from 'react'
import { z } from 'zod'
import { sendCotizacion } from '@/lib/forms'
import { siteConfig, esPendiente } from '@/config'
import { Button } from '@/components/Button'
import CampoTexto from '@/components/CampoTexto'
import CampoSelect from '@/components/CampoSelect'
import CampoTextarea from '@/components/CampoTextarea'

const esquema = z.object({
  nombre: z.string().trim().min(2, 'Indica tu nombre').max(80),
  empresa: z.string().trim().max(120).optional(),
  email: z.string().trim().email('Revisa el correo'),
  telefono: z
    .string()
    .trim()
    .regex(/^[\d\s+()-]{8,20}$/, 'Revisa el teléfono')
    .optional()
    .or(z.literal('')),
  producto: z.string().trim().min(1, 'Elige una línea'),
  marcaModelo: z.string().trim().max(120).optional(),
  cantidad: z.string().trim().max(60).optional(),
  aplicacion: z.string().trim().max(200).optional(),
  mensaje: z.string().trim().min(10, 'Cuéntanos algo más del requerimiento').max(1500),
})

type Errores = Partial<Record<keyof z.infer<typeof esquema>, string>>
type Estado = 'idle' | 'enviando' | 'ok' | 'error'

const LINEAS = [
  { valor: 'Instrumentación', etiqueta: 'Instrumentación' },
  { valor: 'Neumática', etiqueta: 'Neumática' },
  { valor: 'Vapor', etiqueta: 'Vapor' },
  { valor: 'Válvulas', etiqueta: 'Válvulas' },
  { valor: 'Otro', etiqueta: 'Otro / no estoy seguro' },
]

export default function CotizacionForm() {
  const [errores, setErrores] = useState<Errores>({})
  const [estado, setEstado] = useState<Estado>('idle')
  const [mensajeError, setMensajeError] = useState('')
  const formRef = useRef<HTMLFormElement>(null)

  // Las fichas de familia enlazan aquí con ?linea=…&modelo=… para que el
  // formulario llegue con la línea elegida y la familia escrita. Se lee en el
  // navegador y no con searchParams porque el sitio es export estático: el HTML
  // se genera una vez, sin query. Una línea que no está en LINEAS se ignora.
  useEffect(() => {
    const form = formRef.current
    if (!form) return
    const params = new URLSearchParams(window.location.search)
    const linea = params.get('linea')
    const modelo = params.get('modelo')
    const producto = form.elements.namedItem('producto')
    const marcaModelo = form.elements.namedItem('marcaModelo')
    if (
      linea &&
      producto instanceof HTMLSelectElement &&
      LINEAS.some((l) => l.valor === linea)
    ) {
      producto.value = linea
    }
    if (modelo && marcaModelo instanceof HTMLInputElement) {
      marcaModelo.value = modelo.slice(0, 120)
    }
  }, [])

  async function alEnviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const form = evento.currentTarget
    const datos = Object.fromEntries(new FormData(form)) as Record<string, string>

    // Honeypot: sólo un bot rellena un campo que no se ve.
    if (datos.botcheck) return

    const validado = esquema.safeParse(datos)
    if (!validado.success) {
      const nuevos: Errores = {}
      for (const issue of validado.error.issues) {
        const campo = issue.path[0] as keyof Errores
        if (!nuevos[campo]) nuevos[campo] = issue.message
      }
      setErrores(nuevos)
      return
    }

    setErrores({})
    setEstado('enviando')
    const resultado = await sendCotizacion({
      nombre: validado.data.nombre,
      empresa: validado.data.empresa ?? '',
      email: validado.data.email,
      telefono: validado.data.telefono ?? '',
      producto: validado.data.producto,
      marcaModelo: validado.data.marcaModelo ?? '',
      cantidad: validado.data.cantidad ?? '',
      aplicacion: validado.data.aplicacion ?? '',
      mensaje: validado.data.mensaje,
    })

    if (resultado.ok) {
      setEstado('ok')
      form.reset()
      return
    }
    setMensajeError(resultado.error ?? 'No se pudo enviar.')
    setEstado('error')
  }

  const correoVisible = esPendiente(siteConfig.contacto.email)
    ? null
    : siteConfig.contacto.email

  return (
    // Estilo de codepen.io/ehermanson/pen/KwKWEv: rótulos flotantes, campos sin
    // relleno sobre el panel azul y botón de bloque. Los campos van a 40px en
    // vertical, como en el original: el rótulo sube a ocupar ese aire. El paso
    // entre bloques (48px) es algo mayor y separa los datos de contacto de los
    // del requerimiento.
    <form ref={formRef} onSubmit={alEnviar} noValidate className="space-y-12 pt-4">
      <input
        type="text"
        name="botcheck"
        tabIndex={-1}
        aria-hidden="true"
        autoComplete="off"
        className="sr-only"
      />

      <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2">
        <CampoTexto
          id="nombre"
          name="nombre"
          label="Nombre"
          requerido
          autoComplete="name"
          error={errores.nombre}
        />
        <CampoTexto
          id="empresa"
          name="empresa"
          label="Empresa"
          autoComplete="organization"
          error={errores.empresa}
        />
        <CampoTexto
          id="email"
          name="email"
          type="email"
          label="Correo electrónico"
          requerido
          autoComplete="email"
          error={errores.email}
        />
        <CampoTexto
          id="telefono"
          name="telefono"
          type="tel"
          label="Teléfono"
          autoComplete="tel"
          error={errores.telefono}
        />
      </div>

      {/* Tres columnas para que el ancho de cada campo diga cuánto se espera
          escribir en él: una cantidad no merece lo mismo que una aplicación. */}
      <div className="grid gap-x-5 gap-y-10 sm:grid-cols-3">
        <CampoSelect
          id="producto"
          name="producto"
          label="Producto requerido"
          requerido
          opciones={LINEAS}
          error={errores.producto}
          className="sm:col-span-2"
        />
        <CampoTexto
          id="cantidad"
          name="cantidad"
          label="Cantidad"
          error={errores.cantidad}
        />
        <CampoTexto
          id="marcaModelo"
          name="marcaModelo"
          label="Marca o modelo"
          error={errores.marcaModelo}
        />
        <CampoTexto
          id="aplicacion"
          name="aplicacion"
          label="Aplicación"
          error={errores.aplicacion}
          className="sm:col-span-2"
        />
        <CampoTextarea
          id="mensaje"
          name="mensaje"
          label="Requerimiento"
          requerido
          error={errores.mensaje}
          className="sm:col-span-3"
        />
      </div>

      {/* Botón de bloque, en mayúsculas y espaciado, como el del original. Va en
          naranja con texto carbón: blanco sobre naranja no pasa AA. Esquinas
          rectas, iguales a las de los campos. */}
      <div className="space-y-4">
        <Button
          type="submit"
          variant="primary"
          disabled={estado === 'enviando'}
          className="w-full rounded-none py-4 text-lg uppercase tracking-[0.1em] disabled:opacity-70"
        >
          {estado === 'enviando' ? 'Enviando…' : 'Enviar solicitud'}
        </Button>

        <div role="status" aria-live="polite">
          {estado === 'ok' && (
            <p className="text-body-sm font-semibold text-white">
              Recibimos tu requerimiento. Te respondemos a la brevedad.
            </p>
          )}
          {estado === 'error' && (
            <p className="text-body-sm text-error-container">
              {mensajeError}
              {correoVisible && <> Escríbenos directo a {correoVisible}.</>}
            </p>
          )}
        </div>
      </div>
    </form>
  )
}
