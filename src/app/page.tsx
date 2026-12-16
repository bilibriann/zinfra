import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { assetPath } from '@/lib/assetPath'
import { getAllServicios } from '@/lib/servicios'
import { getSocios } from '@/lib/socios'
import { indiceBusqueda } from '@/lib/busqueda'
import { Buscador } from '@/components/ui/Buscador'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/efectos/Reveal'
import { ResaltadoLista } from '@/components/efectos/ResaltadoLista'
import { siteConfig } from '@/config'
import { DownloadIcon } from '@/components/ui/icons'

const RAZONES = [
  {
    titulo: 'Atención técnica',
    texto:
      'Te ayudamos a identificar el producto adecuado según tu aplicación y requerimientos.',
  },
  {
    titulo: 'Cobertura en todo Chile',
    texto:
      'Atendemos requerimientos industriales de empresas ubicadas a lo largo del territorio nacional.',
  },
  {
    titulo: 'Soluciones industriales',
    texto:
      'No se trata solamente de vender un producto: buscamos la alternativa adecuada para cada necesidad.',
  },
  {
    titulo: 'Respuesta directa',
    texto: 'Atendemos tus requerimientos de manera rápida y orientada a resolver.',
  },
]

// Una línea, un tono. Las bandas van blanco, gris claro, azul y gris claro: una
// sola banda azul en el medio hace de ancla y el resto se lee como páginas de un
// catálogo. En la banda azul el naranja es solo el subrayado y el resaltado, que
// es su papel del 10%; en las claras esos acentos van en azul. `enlace` es el
// color del subrayado de "Ver línea…"; `resaltado` y `barra`, los del fondo que
// sigue al cursor por las familias.
const TONO_CLARO = {
  titulo: 'text-on-surface',
  texto: 'text-on-surface-variant',
  enlace: '[--subrayado:var(--color-primary)]',
  regla: 'border-outline-variant',
  resaltado: 'bg-primary/5',
  barra: 'bg-primary',
}

const TONO_AZUL = {
  fondo: 'bg-primary',
  titulo: 'text-white',
  texto: 'text-white/80',
  enlace: '[--subrayado:var(--color-accent)]',
  regla: 'border-white/25',
  resaltado: 'bg-white/8',
  barra: 'bg-accent',
}

const TONOS_LINEA = [
  { ...TONO_CLARO, fondo: 'bg-background' },
  // Mismo gris que la sección Socios comerciales. El marco blanco de la foto se recorta
  // mejor sobre él que sobre el blanco.
  { ...TONO_CLARO, fondo: 'bg-surface-container' },
  TONO_AZUL,
  { ...TONO_CLARO, fondo: 'bg-surface-container' },
  // Quinta banda (Sistemas eléctricos) en azul y no en blanco: en blanco se
  // fundía con la franja final, que también es blanca.
  TONO_AZUL,
]

// Banda editorial: foto grande (casi media banda) y al lado una ficha con título,
// resumen, familias en filas y la acción al final. La foto cambia de lado en cada
// línea (izquierda, derecha, izquierda…) para que las cuatro bandas no se lean
// como una lista. En móvil se apilan siempre con la foto arriba. El marco lleva
// fondo blanco propio porque las fotos de catálogo vienen sobre blanco y algunas
// bandas son de color, y recorta el zoom del hover para que la foto no se salga.
const GRILLA_LINEA = 'grid gap-10 lg:items-center lg:gap-16'
const COLUMNAS_FOTO_IZQUIERDA = 'lg:grid-cols-[6fr_5fr]'
const COLUMNAS_FOTO_DERECHA = 'lg:grid-cols-[5fr_6fr]'

const MARCO_FOTO =
  'aspect-[4/3] w-full overflow-hidden rounded-md border border-outline-variant bg-white'

// Sombra del texto del hero: la foto es clara a la izquierda (casco, fondo
// iluminado) y el blanco se perdía encima. Teñida del azul de marca, como el resto
// de las sombras del sitio; va en cada texto y no en el contenedor porque
// text-shadow se hereda y ensuciaría el botón. Desde lg el degradado ya oscurece
// la columna del texto, así que queda solo la sombra corta que limpia los bordes.
const SOMBRA_HERO =
  '[text-shadow:0_2px_16px_color-mix(in_srgb,var(--marca-cuerpo)_75%,transparent),0_1px_3px_color-mix(in_srgb,var(--marca-cuerpo)_60%,transparent)] lg:[text-shadow:0_1px_3px_color-mix(in_srgb,var(--marca-cuerpo)_60%,transparent)]'

const DATOS_COTIZACION = [
  'Producto requerido',
  'Marca o modelo',
  'Cantidad',
  'Aplicación',
  'Ficha técnica o fotografía del equipo, si la tienes',
]

// Título y descripción salen del layout; aquí solo la canónica, que las demás
// páginas ya declaran y el home no tenía.
export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

export default async function Home() {
  const servicios = await getAllServicios()
  const socios = await getSocios()
  // Solo las líneas con PDF: una línea de servicio no tiene catálogo que bajar.
  const conCatalogo = servicios.filter((s) => s.catalogo)

  return (
    <>
      {/* Sin overflow-hidden y con z-10: el desplegable del buscador cae por debajo
          del hero y no debe quedar recortado ni tapado por la sección siguiente. La
          foto y el velo ya van en inset-0, así que no hay nada que recortar. */}
      {/* data-foco + foco-cursor: brillo blanco tenue que sigue al mouse sobre la
          foto (ver FocoCursor). */}
      <section
        data-foco
        className="foco-cursor relative isolate z-10 bg-primary text-on-primary"
      >
        {/* La foto se acerca lento al cargar (Reveal "foto-fondo"); el
            contenedor la recorta para que el 108% no se salga del hero. */}
        <Reveal variante="foto-fondo" className="absolute inset-0 -z-10 overflow-hidden">
          <Image
            src="/images/hero/zinfra-home3.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-right"
          />
        </Reveal>
        {/* Velo del azul de marca sobre la foto: unifica el hero con el header y le
            da fondo al texto blanco. En móvil el texto cubre todo el ancho, así que
            va parejo. Desde lg es un degradado: intenso bajo el texto y casi
            transparente a la derecha, donde la válvula y el manómetro muestran el
            rubro. Las tres opacidades (from/via/to) son los valores a ajustar. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-primary/70 lg:bg-transparent lg:bg-linear-to-r lg:from-primary/95 lg:via-primary/70 lg:to-primary/20"
        />
        {/* Desde lg el hero ocupa la pantalla bajo el header (h-14 = 3.5rem): el
            bloque de texto queda centrado en vertical y la franja de líneas se
            apoya al pie. */}
        <div className="mx-auto flex max-w-7xl flex-col px-4 md:px-12 lg:min-h-[calc(100svh-3.5rem)]">
          <div className="flex flex-1 flex-col justify-center py-20 lg:py-24">
            {/* Entra de desenfocado a nítido: es lo primero que se ve y el cambio
                fino se lee mejor que un desplazamiento sobre la foto. */}
            <Reveal variante="enfoque">
              <p
                className={`text-label-sm flex items-center gap-3 font-mono uppercase text-white/75 ${SOMBRA_HERO}`}
              >
                <span aria-hidden="true" className="h-0.5 w-8 bg-accent" />
                Proveedor industrial · Todo Chile
              </p>
              <h1
                className={`text-display md:text-display-md lg:text-display-xl mt-5 max-w-4xl lg:max-w-3xl ${SOMBRA_HERO}`}
              >
                Equipos de medición, control y conducción para la industria
              </h1>
              <p className={`text-body-md mt-6 max-w-2xl text-white/85 ${SOMBRA_HERO}`}>
                En ZINFRA Solutions entregamos soluciones y equipos para medición, control
                y conducción de procesos industriales. Trabajamos con empresas de todo
                Chile, con una atención orientada a las necesidades específicas de cada
                proceso.
              </p>
              {/* Buscador y CTA en una sola fila desde md, a la misma altura (h-14,
                  la del input): se leen como una sola herramienta. */}
              <div className="mt-10 flex max-w-3xl flex-col gap-4 md:flex-row md:items-start">
                <div className="flex-1">
                  <Buscador indice={indiceBusqueda(servicios)} />
                </div>
                {/* A todo el ancho en celular, como el buscador de arriba. */}
                <ButtonLink
                  href="/contacto"
                  variant="primary"
                  className="h-14 w-full shrink-0 md:w-auto md:self-start"
                >
                  Solicitar cotización
                </ButtonLink>
              </div>
            </Reveal>
          </div>

          {/* Las líneas al pie del hero; cada una lleva a su página. */}
          <nav aria-label="Líneas de producto" className="border-t border-white/20">
            <ResaltadoLista fondo="bg-white/8" barra="bg-accent" atenuar>
              <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
                {servicios.map((servicio) => (
                  <li key={servicio.slug} data-resaltable>
                    <Link
                      href={`/${servicio.slug}`}
                      className="group flex items-baseline gap-3 py-5 text-white/85 transition-colors duration-150 hover:text-white"
                    >
                      <span className="text-body-md font-semibold">
                        {servicio.titulo}
                      </span>
                      <span
                        aria-hidden="true"
                        className="text-white/50 transition-transform duration-150 group-hover:translate-x-0.5"
                      >
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </ResaltadoLista>
          </nav>
        </div>
      </section>

      {/* Dos columnas desde lg: las razones corren a la derecha como filas de un
          documento, separadas por reglas finas en vez de tarjetas, y el título
          queda a la izquierda centrado en vertical: la columna se estira al alto
          de la lista y lo centra (flex). No es sticky: se desplaza junto con la
          sección, sin quedarse fijo al hacer scroll. Detrás del título va una
          foto de producto como marca de agua (ver abajo). */}
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:px-12 lg:grid-cols-[5fr_7fr] lg:gap-16 lg:py-24">
        {/* Marca de agua: la válvula de bola de la línea Válvulas, en gris y al
            10%, detrás del título. Decorativa (alt vacío). La foto viene sobre
            blanco y el multiply hace que ese blanco desaparezca en la sección,
            que también es blanca. En móvil la columna toma un alto mínimo para
            que la foto alcance a verse. Entra con el mismo acercamiento que el
            resto de las fotos (Reveal "foto"). */}
        <div className="relative isolate flex min-h-40 items-center lg:min-h-0">
          <Reveal
            variante="foto"
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          >
            <Image
              src="/images/servicios/valvulas.webp"
              alt=""
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-contain opacity-10 mix-blend-multiply grayscale"
            />
          </Reveal>
          <Reveal>
            <h2 className="text-headline-lg-mobile md:text-headline-xl text-on-surface">
              ¿Por qué ZINFRA Solutions?
            </h2>
          </Reveal>
        </div>
        {/* Las razones no son enlaces: el resaltado va más tenue (gris y barra
            azul suave) para no sugerir que se pueden clicar. */}
        <ResaltadoLista fondo="bg-surface-container" barra="bg-primary/50" atenuar>
          <ul className="border-t border-outline-variant">
            {RAZONES.map((razon, i) => (
              <li
                key={razon.titulo}
                data-resaltable
                className="group/fila border-b border-outline-variant"
              >
                {/* Escalonadas: en escritorio entran juntas y así se leen de
                    arriba abajo. */}
                <Reveal retraso={i * 80}>
                  {/* Título a un lado, texto al otro desde md; en móvil
                    el título va sobre el texto. */}
                  <div className="grid gap-2 py-6 md:grid-cols-[14rem_1fr] md:gap-8 md:py-7">
                    <h3 className="text-body-md font-semibold text-on-surface transition-colors duration-200 group-data-[actual]/fila:text-primary">
                      {razon.titulo}
                    </h3>
                    <p className="text-body-md text-on-surface-variant transition-colors duration-200 group-data-[actual]/fila:text-on-surface">
                      {razon.texto}
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </ResaltadoLista>
      </section>

      {/* Socios comerciales: una columna por empresa, separadas por la regla gruesa
          de las fichas de catálogo y no por tarjetas. Cada una lleva su logo (o el
          nombre en texto mientras el logo no llega), qué hace y sus categorías en
          filas de ficha técnica. En DE WIT las categorías son los catálogos PDF de
          las líneas del sitio, así que esas filas sí son enlaces y llevan el
          resaltado azul; en las demás las filas son solo texto. */}
      <section className="bg-surface-container">
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-12 lg:py-24">
          <Reveal>
            <p className="text-label-sm font-mono uppercase text-on-surface-variant">
              Marcas
            </p>
            <h2 className="text-headline-lg-mobile md:text-headline-xl mt-3 text-on-surface">
              Socios comerciales
            </h2>
            <p className="text-body-md mt-4 max-w-2xl text-on-surface-variant">
              Trabajamos con empresas especializadas para cubrir medición, control,
              filtración, conducción y equipos para la industria y la minería.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-12 lg:grid-cols-3 lg:gap-10">
            {socios.map((socio, i) => (
              <Reveal key={socio.nombre} retraso={i * 80}>
                <article className="border-t-2 border-primary/35 pt-8">
                  {/* Caja de alto fijo para que los tres logos queden alineados
                      aunque cada uno tenga otra proporción. */}
                  <div className="flex h-20 items-center rounded-md border border-outline-variant bg-white px-5">
                    {socio.logoDisponible ? (
                      <Image
                        src={socio.logo}
                        alt={`Logo de ${socio.nombre}`}
                        width={240}
                        height={80}
                        className="h-12 w-auto max-w-full object-contain"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="text-headline-lg-mobile font-bold uppercase tracking-wide text-primary"
                      >
                        {socio.nombre}
                      </span>
                    )}
                  </div>
                  <h3 className="text-headline-lg-mobile mt-6 text-on-surface">
                    {socio.nombre}
                  </h3>
                  <p className="text-body-md mt-3 text-on-surface-variant">
                    {socio.descripcion}
                  </p>

                  <p className="text-label-sm mt-6 font-mono uppercase text-on-surface-variant">
                    {socio.conCatalogos ? 'Catálogos' : 'Categorías'}
                  </p>
                  {socio.conCatalogos ? (
                    <ResaltadoLista
                      fondo="bg-primary/5"
                      barra="bg-primary"
                      atenuar
                      className="mt-3"
                    >
                      <ul className="border-t border-outline-variant">
                        {conCatalogo.map((servicio) => (
                          <li
                            key={servicio.slug}
                            data-resaltable
                            className="group/fila border-b border-outline-variant"
                          >
                            <a
                              href={assetPath(servicio.catalogo)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-baseline gap-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                            >
                              <span className="text-body-md flex-1 font-semibold text-on-surface transition-colors duration-200 group-data-[actual]/fila:text-primary">
                                {servicio.titulo}
                              </span>
                              <span className="text-label-sm flex items-center gap-2 self-center font-mono uppercase text-primary">
                                PDF
                                <DownloadIcon
                                  aria-hidden="true"
                                  className="h-4 w-4 transition-transform duration-200 group-data-[actual]/fila:translate-y-0.5 motion-reduce:transition-none"
                                />
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </ResaltadoLista>
                  ) : (
                    <ul className="mt-3 border-t border-outline-variant">
                      {socio.categorias.map((categoria) => (
                        <li
                          key={categoria}
                          className="text-body-md border-b border-outline-variant py-3 text-on-surface"
                        >
                          {categoria}
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 md:px-12 lg:pt-24">
        <Reveal>
          <h2 className="text-headline-lg-mobile md:text-headline-xl text-on-surface">
            Nuestras soluciones
          </h2>
          <p className="text-body-md mt-3 max-w-2xl text-on-surface-variant">
            Seleccionamos equipos, componentes y servicios pensando en las exigencias
            reales de la industria: precisión, continuidad operacional, seguridad y
            eficiencia.
          </p>
        </Reveal>
      </section>

      {servicios.map((servicio, i) => {
        const tono = TONOS_LINEA[i % TONOS_LINEA.length]
        const fotoDerecha = i % 2 === 1
        // Sin foto (Sistemas eléctricos mientras el cliente no la manda) la ficha
        // ocupa todo el ancho: con las columnas quedaba media banda vacía.
        const conFoto = servicio.imagenDisponible
        const columnas = !conFoto
          ? ''
          : fotoDerecha
            ? COLUMNAS_FOTO_DERECHA
            : COLUMNAS_FOTO_IZQUIERDA
        return (
          <section key={servicio.slug} className={tono.fondo}>
            <Link
              href={`/${servicio.slug}`}
              data-hover-grupo
              className="group block focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent"
            >
              <div className="mx-auto max-w-7xl px-4 py-14 md:px-12 lg:py-20">
                <Reveal>
                  <div className={`${GRILLA_LINEA} ${columnas}`}>
                    {conFoto && (
                      // La foto va primero en el HTML para quedar arriba en móvil; en
                      // escritorio la fila fija la pone a la derecha cuando toca.
                      <Reveal
                        variante="foto"
                        className={`${MARCO_FOTO} ${fotoDerecha ? 'lg:col-start-2 lg:row-start-1' : ''}`}
                      >
                        <Image
                          src={servicio.imagen}
                          alt={`Producto de la línea ${servicio.titulo}`}
                          width={1200}
                          height={900}
                          className="foto-zoom h-full w-full object-contain"
                        />
                      </Reveal>
                    )}
                    <div
                      className={
                        !conFoto
                          ? ''
                          : fotoDerecha
                            ? 'lg:col-start-1 lg:row-start-1'
                            : 'lg:col-start-2'
                      }
                    >
                      <p className={`text-label-sm font-mono uppercase ${tono.texto}`}>
                        Línea
                      </p>
                      <h3
                        className={`text-display md:text-display-md lg:text-display-lg mt-3 ${tono.titulo}`}
                      >
                        {servicio.titulo}
                      </h3>
                      <p className={`text-body-md mt-4 max-w-xl ${tono.texto}`}>
                        {servicio.resumen}
                      </p>
                      {/* Familias como ficha técnica: filas separadas por una regla
                          fina, en vez de viñetas. */}
                      <p
                        className={`text-label-sm mt-8 font-mono uppercase ${tono.texto}`}
                      >
                        {servicio.tituloFamilias}
                      </p>
                      <ResaltadoLista
                        fondo={tono.resaltado}
                        barra={tono.barra}
                        atenuar
                        className="mt-3"
                      >
                        <ul className={`border-t ${tono.regla}`}>
                          {servicio.familias.map((familia, j) => (
                            <li
                              key={familia.nombre}
                              data-resaltable
                              className={`group/fila text-body-md border-b py-3 ${tono.regla} ${tono.titulo}`}
                            >
                              {/* Reveal aparte del span: los dos mueven transform
                                  (entrada y corrimiento del hover) y en un mismo
                                  elemento se pisarían. */}
                              <Reveal as="span" retraso={j * 80} className="inline-block">
                                <span className="inline-block transition-transform duration-200 group-data-[actual]/fila:translate-x-1 motion-reduce:transition-none">
                                  {familia.nombre}
                                </span>
                              </Reveal>
                            </li>
                          ))}
                        </ul>
                      </ResaltadoLista>
                      {/* Enlace de texto y no botón: cuatro botones sólidos seguidos
                          pesaban como publicidad. Es un span porque la banda entera
                          ya es el <Link> (un enlace dentro de otro es HTML inválido);
                          por eso reacciona al hover de la banda (group-hover). */}
                      <span
                        className={`mt-8 subrayado-crece inline-flex items-center pb-1.5 text-base font-semibold [--subrayado-grosor:2px] ${tono.titulo} ${tono.enlace}`}
                      >
                        Ver línea {servicio.titulo}
                        <span
                          aria-hidden="true"
                          className="ml-2 inline-block transition-transform duration-150 group-hover:translate-x-1"
                        >
                          →
                        </span>
                      </span>
                    </div>
                  </div>
                </Reveal>
              </div>
            </Link>
          </section>
        )
      })}

      {/* Franja final en blanco, por pedido del cliente: queda entre la última
          banda (gris claro) y el footer azul. Acentos y CTA en azul de marca. */}
      <section className="bg-background text-on-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-12">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-xl">
              <h2 className="text-headline-lg-mobile md:text-headline-xl">
                ¿Buscas un equipo específico?
              </h2>
              <p className="text-body-md mt-3 text-on-surface-variant">
                Envíanos tu requerimiento y nuestro equipo evaluará la alternativa
                adecuada para tu aplicación.
              </p>
              <div className="mt-6">
                <ButtonLink href="/contacto" variant="azul" className="w-full sm:w-auto">
                  Solicitar cotización
                </ButtonLink>
              </div>
            </div>
            <div className="rounded-md border border-outline-variant p-6">
              <p className="text-label-sm font-mono uppercase">Puedes indicarnos</p>
              <ul className="text-body-md mt-4 space-y-2">
                {DATOS_COTIZACION.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden="true" className="text-primary">
                      +
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-body-md mt-6">WhatsApp {siteConfig.contacto.whatsapp}</p>
              <p className="text-body-md mt-1">{siteConfig.contacto.direccion}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
