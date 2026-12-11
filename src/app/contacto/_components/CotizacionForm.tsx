'use client'

import { useEffect, useRef, useState } from 'react'
import { z } from 'zod'
import { sendCotizacion } from '@/lib/forms'
import { motivoBot, registrarEnvio, superaLimiteEnvios } from '@/lib/antibot'
import { siteConfig, esPendiente } from '@/config'
import { Button } from '@/components/Button'
import CampoTexto from '@/components/CampoTexto'
import CampoLineas from '@/components/CampoLineas'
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
  // Sin línea marcada el radio no viaja en el FormData: llega undefined y no
  // vacío, así que el mensaje va también en el error de tipo.
  producto: z.string({ error: 'Elige una línea' }).trim().min(1, 'Elige una línea'),
  marcaModelo: z.string().trim().max(120).optional(),
  cantidad: z.string().trim().max(60).optional(),
  aplicacion: z.string().trim().max(200).optional(),
  mensaje: z.string().trim().min(10, 'Cuéntanos algo más del requerimiento').max(1500),
})

type Errores = Partial<Record<keyof z.infer<typeof esquema>, string>>
type Estado = 'idle' | 'enviando' | 'ok' | 'error'

// Encabezado de grupo: mono como los rótulos, en azul, sobre una regla fina.
const LEYENDA =
  'text-label-sm w-full border-b border-outline-variant pb-3 font-mono uppercase text-primary'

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
  // Cuándo quedó listo el formulario (hidratado): base del filtro de tiempo
  // mínimo. Se fija en el efecto y no en el render para no leer la hora en el
  // servidor.
  const listoEnRef = useRef(0)

  // Las fichas de familia enlazan aquí con ?linea=…&modelo=… para que el
  // formulario llegue con la línea elegida y la familia escrita. Se lee en el
  // navegador y no con searchParams porque el sitio es export estático: el HTML
  // se genera una vez, sin query. Una línea que no está en LINEAS se ignora.
  useEffect(() => {
    listoEnRef.current = Date.now()
    const form = formRef.current
    if (!form) return
    const params = new URLSearchParams(window.location.search)
    const linea = params.get('linea')
    const modelo = params.get('modelo')
    const producto = form.elements.namedItem('producto')
    const marcaModelo = form.elements.namedItem('marcaModelo')
    // Los radios de un mismo name llegan como RadioNodeList: asignarle value
    // marca el que coincide.
    if (
      linea &&
      producto instanceof RadioNodeList &&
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

    // Filtros antibot (src/lib/antibot.ts): campos trampa, envío en menos de 3
    // segundos, más de dos enlaces o texto en alfabetos ajenos. Al bot se le
    // finge el éxito, con la misma pausa de un envío real, para que no
    // reintente ni aprenda qué lo delató. Una persona no cae en ninguno.
    const ahora = Date.now()
    const motivo = motivoBot({
      datos,
      textos: [
        datos.nombre,
        datos.empresa,
        datos.marcaModelo,
        datos.aplicacion,
        datos.mensaje,
      ].filter((t): t is string => typeof t === 'string'),
      listoEn: listoEnRef.current,
      ahora,
    })
    if (motivo) {
      setErrores({})
      setEstado('enviando')
      await new Promise((resolver) => setTimeout(resolver, 900))
      setEstado('ok')
      form.reset()
      return
    }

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

    // Límite por navegador: 3 envíos cada 10 minutos. Este no se finge: una
    // persona que manda varias cotizaciones seguidas debe saber que la última no
    // salió y por dónde seguir.
    if (superaLimiteEnvios(ahora)) {
      setMensajeError(
        `Ya enviaste varias solicitudes hace poco. Espera unos minutos o escríbenos por WhatsApp al ${siteConfig.contacto.whatsapp}.`
      )
      setEstado('error')
      return
    }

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
      botcheck: datos.botcheck ?? '',
    })

    if (resultado.ok) {
      registrarEnvio(Date.now())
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
    // Los campos van a 40px en vertical: el rótulo flotante sube a ocupar ese
    // aire. Entre grupos hay 64px.
    <form ref={formRef} onSubmit={alEnviar} noValidate className="space-y-16">
      {/* Campos trampa (CAMPOS_TRAMPA en src/lib/antibot.ts): una persona no
          los ve ni llega a ellos con el teclado; un bot que rellena todo, sí.
          botcheck es el checkbox que Web3Forms reconoce como trampa y además
          viaja en el envío. url_empresa tiene un nombre tentador para un bot y
          va fuera de la pantalla (no sr-only, que un bot puede saltarse por
          clase). Ninguno tiene un nombre que el autocompletado del navegador
          reconozca, para que no los rellene por una persona. */}
      <input
        type="checkbox"
        name="botcheck"
        tabIndex={-1}
        aria-hidden="true"
        autoComplete="off"
        className="sr-only"
      />
      <input
        type="text"
        name="url_empresa"
        tabIndex={-1}
        aria-hidden="true"
        autoComplete="off"
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      />

      {/* Dos grupos con encabezado en mono, como las secciones de una ficha:
          primero quién escribe y después qué necesita. El legend lleva la regla
          que separa los grupos. */}
      <fieldset>
        <legend className={LEYENDA}>Tus datos</legend>
        <div className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2">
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
      </fieldset>

      <fieldset>
        <legend className={LEYENDA}>Tu requerimiento</legend>
        <CampoLineas
          name="producto"
          label="Producto requerido"
          requerido
          opciones={LINEAS}
          error={errores.producto}
          className="mt-8"
        />
        {/* Tres columnas para que el ancho de cada campo diga cuánto se espera
            escribir en él: una cantidad no merece lo mismo que una aplicación. */}
        <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-3">
          <CampoTexto
            id="marcaModelo"
            name="marcaModelo"
            label="Marca o modelo"
            error={errores.marcaModelo}
            className="sm:col-span-2"
          />
          <CampoTexto
            id="cantidad"
            name="cantidad"
            label="Cantidad"
            error={errores.cantidad}
          />
          <CampoTexto
            id="aplicacion"
            name="aplicacion"
            label="Aplicación"
            error={errores.aplicacion}
            className="sm:col-span-3"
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
      </fieldset>

      <div className="flex flex-col gap-4 sm:flex-row-reverse sm:items-center sm:justify-between">
        <Button
          type="submit"
          variant="primary"
          disabled={estado === 'enviando'}
          className="w-full sm:w-auto"
        >
          {estado === 'enviando' ? 'Enviando…' : 'Enviar solicitud'}
        </Button>

        <div role="status" aria-live="polite" className="sm:flex-1">
          {estado === 'ok' && (
            <p className="text-body-sm font-semibold text-primary">
              Recibimos tu requerimiento. Te respondemos a la brevedad.
            </p>
          )}
          {estado === 'error' && (
            <p className="text-body-sm text-error">
              {mensajeError}
              {correoVisible && <> Escríbenos directo a {correoVisible}.</>}
            </p>
          )}
        </div>
      </div>
    </form>
  )
}
