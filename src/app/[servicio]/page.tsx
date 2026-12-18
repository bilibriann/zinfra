import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { assetPath } from '@/lib/assetPath'
import { getAllServicios, getServicio } from '@/lib/servicios'
import { anclaFamilia } from '@/lib/busqueda'
import { ButtonLink } from '@/components/ui/Button'
import { PorQueZinfra } from '@/components/ui/PorQueZinfra'
import { Reveal } from '@/components/efectos/Reveal'
import { DownloadIcon } from '@/components/ui/icons'

// Las rutas se conocen en build: cualquier otro slug es 404, no una página vacía.
export const dynamicParams = false

// Cada familia es una franja de catálogo a todo el ancho: foto a un tercio con su
// pie, badges con los dos o tres datos que deciden la compra, y las
// especificaciones en dos columnas de campo/valor. La foto va siempre a la
// izquierda, así el ojo encuentra el producto en el mismo lugar en cada familia.
// Se hojea como el catálogo impreso y se escanea como una tabla, que es como un
// comprador técnico lee.
//
// No son tarjetas: nada va encajonado ni ensombrecido. Lo único que separa una
// familia de la siguiente es una línea, que es lo que hace una hoja de catálogo y no
// un tablero de fichas. Va a 2px y más intensa que las líneas de las filas de
// especificaciones: con el mismo trazo, el corte entre familias se perdía entre ellas.
//
// El naranja de marca no entra en la ficha. La 60-30-10 lo reserva para el 10% de
// punto focal, y un bloque de datos densos no compite con el CTA: dentro de la
// ficha manda el azul (#0d2258 = --color-primary, el azul del hero) y la jerarquía
// la hace el contraste, no un segundo color.

export async function generateStaticParams() {
  const servicios = await getAllServicios()
  return servicios.map((s) => ({ servicio: s.slug }))
}

export async function generateMetadata(
  props: PageProps<'/[servicio]'>
): Promise<Metadata> {
  const { servicio: slug } = await props.params
  const servicio = await getServicio(slug)
  if (!servicio) return {}
  return {
    title: servicio.tituloSeo,
    description: servicio.resumen,
    alternates: { canonical: `/${servicio.slug}/` },
  }
}

export default async function ServicioPage(props: PageProps<'/[servicio]'>) {
  const { servicio: slug } = await props.params
  const servicio = await getServicio(slug)
  if (!servicio) notFound()
  // Una línea de servicio (sin catálogo) muestra escenas de trabajo y no producto
  // sobre blanco: las fotos del cuerpo van más grandes, a media ficha, y las
  // especificaciones en una sola columna para que no queden apretadas al lado.
  const fotosGrandes = !servicio.catalogo

  return (
    <>
      <section className="bg-primary text-on-primary">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 md:px-12 lg:items-center lg:py-24 lg:grid-cols-[1fr_24rem]">
          <Reveal>
            <h1 className="text-display md:text-display-md max-w-3xl">
              {servicio.titulo}
            </h1>
            <p className="text-body-md mt-5 max-w-2xl text-white/80">
              {servicio.descripcion}
            </p>
            {/* En celular los dos botones van apilados y a todo el ancho; desde sm,
                en fila con su ancho natural. */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink href="/contacto" variant="primary">
                Solicitar cotización
              </ButtonLink>
              {/* Una línea de servicio no tiene catálogo: queda solo la cotización. */}
              {servicio.catalogo && (
                <a
                  href={assetPath(servicio.catalogo)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-md border border-white/30 px-8 py-3.5 text-base font-bold transition-colors duration-200 hover:bg-white/10"
                >
                  Descargar catálogo {servicio.marca}
                </a>
              )}
            </div>
          </Reveal>
          {/* Foto de ejemplo de la línea, la misma de su banda en el home. En móvil
              va bajo los botones, topada en ancho para no ocupar toda la pantalla. El
              marco blanco es porque las fotos de catálogo vienen sobre blanco. Una línea
              de servicio puede declarar en cambio una foto vertical propia
              (`imagenCabecera`), que llena su marco. */}
          {servicio.imagenCabecera && (
            <Reveal
              variante="foto"
              className="aspect-[4/5] w-full max-w-sm overflow-hidden rounded-lg lg:max-w-none"
            >
              <Image
                src={servicio.imagenCabecera}
                alt={servicio.imagenCabeceraAlt}
                width={960}
                height={1200}
                priority
                className="h-full w-full object-cover"
              />
            </Reveal>
          )}
          {!servicio.imagenCabecera && servicio.imagenDisponible && (
            <Reveal variante="foto">
              <div className="aspect-[4/3] w-full max-w-sm overflow-hidden rounded-lg bg-white lg:max-w-none">
                <Image
                  src={servicio.imagen}
                  alt={servicio.imagenAlt}
                  width={1200}
                  height={900}
                  priority
                  className="h-full w-full object-contain"
                />
              </div>
            </Reveal>
          )}
        </div>
      </section>

      <section className="bg-background">
        {/* Más angosto que el resto del sitio: a ~1024px cada ficha (foto y datos)
            queda a una escala que se lee de un vistazo, sin dominar la página. */}
        <div className="mx-auto max-w-[70rem] px-4 py-16 md:px-12 lg:py-24">
          <Reveal>
            <h2 className="text-headline-lg-mobile md:text-headline-lg text-on-surface">
              {servicio.tituloFamilias}
            </h2>
            <p className="text-body-md mt-3 max-w-2xl text-on-surface-variant">
              {servicio.introFamilias ||
                `Lo que sigue es el contenido del catálogo ${servicio.marca}. Si buscas un modelo que no aparece, escríbenos: lo cotizamos igual.`}
            </p>
          </Reveal>

          <div className="mt-12">
            {servicio.familias.map((familia, i) => {
              const conFoto = Boolean(familia.pieDeFoto && familia.imagenDisponible)
              return (
                <Reveal key={familia.nombre}>
                  {/* La primera familia va sin línea arriba. Se decide por índice y no
                      con `first:`, porque cada <article> es el primer hijo de su
                      propio <Reveal> y `first:` le quitaba la línea a todas. */}
                  <article
                    id={anclaFamilia(familia.nombre)}
                    className={
                      i === 0
                        ? 'pb-12 md:pb-16'
                        : 'border-t-2 border-primary/35 py-12 md:py-16'
                    }
                  >
                    <div className="grid items-start gap-8 md:grid-cols-12 md:gap-10 lg:gap-12">
                      {/* Las familias cuya foto todavía no manda el cliente van sin
                          foto: la ficha toma todo el ancho, sin hueco rotulado. Al
                          llegar la foto (campo `imagen` del .md) aparece sola. El
                          tope de ancho es para el móvil, donde la franja se apila:
                          sin él la foto pasa a ancho completo y queda más grande que
                          en la fila de al lado, que es lo contrario de lo que busca
                          una franja de catálogo. */}
                      {conFoto && (
                        <figure
                          className={`w-full md:max-w-none ${fotosGrandes ? 'md:col-span-6' : 'max-w-[22rem] md:col-span-4'}`}
                        >
                          {/* `contain` y no `cover`: la foto de catálogo ya viene
                              encuadrada a 4:3 sobre blanco y recortarla le cortaría
                              la brida o el volante al producto. El marco va en el
                              Reveal y no en la imagen: así el borde queda quieto
                              mientras la foto crece adentro. */}
                          <Reveal
                            variante="foto"
                            className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-outline-variant bg-background"
                          >
                            <Image
                              src={familia.imagen}
                              alt={familia.pieDeFoto}
                              width={704}
                              height={528}
                              className="h-full w-full object-contain"
                            />
                          </Reveal>
                          <figcaption className="text-body-sm mt-3 text-on-surface-variant">
                            {familia.pieDeFoto}
                          </figcaption>
                        </figure>
                      )}

                      <div
                        className={
                          !conFoto
                            ? 'md:col-span-12'
                            : fotosGrandes
                              ? 'md:col-span-6'
                              : 'md:col-span-8'
                        }
                      >
                        <header>
                          <h3 className="text-headline-lg-mobile md:text-headline-lg text-on-surface">
                            {familia.nombre}
                          </h3>
                          {familia.subtitulo && (
                            <p className="text-body-sm mt-2 max-w-prose text-on-surface-variant">
                              {familia.subtitulo}
                            </p>
                          )}

                          {familia.destacados.length > 0 && (
                            // Los badges alternan azul sólido y azul pastel para que el
                            // primero —el dato que más pesa— gane sin recurrir a un
                            // color nuevo.
                            <ul className="mt-4 flex flex-wrap gap-2">
                              {familia.destacados.map((dato, j) => (
                                <li
                                  key={dato}
                                  className={`text-label-xs rounded-full px-3 py-1.5 font-mono uppercase ${
                                    j === 0
                                      ? 'bg-primary text-on-primary'
                                      : 'bg-primary-tint text-primary'
                                  }`}
                                >
                                  {dato}
                                </li>
                              ))}
                            </ul>
                          )}
                        </header>

                        {/* Dos columnas de campo/valor: una tabla de nueve filas, como
                            la de la guillotina, se lee de un vistazo en vez de caer a
                            lo largo. Se apila en una sola columna bajo sm. */}
                        <dl
                          className={`mt-7 grid gap-x-10 ${conFoto && fotosGrandes ? '' : 'sm:grid-cols-2'}`}
                        >
                          {familia.items.map((spec) => (
                            <div
                              key={spec.valor}
                              className="flex gap-4 border-t border-outline-variant py-3"
                            >
                              {spec.campo && (
                                <dt className="text-label-xs w-28 shrink-0 pt-1 font-semibold uppercase tracking-wider text-primary">
                                  {spec.campo}
                                </dt>
                              )}
                              <dd className="text-body-sm min-w-0 flex-1 text-on-surface">
                                {spec.valor}
                              </dd>
                            </div>
                          ))}
                        </dl>

                        {/* Botones compactos en azul, no el naranja del CTA fuerte del
                            hero y la banda final: se ven sin competir con él. Mismo
                            gesto que <Button>: la flecha avanza y al presionar se encoge. La cotización llega con
                            línea y familia rellenas; el catálogo es el del servicio,
                            no hay uno por familia. "Ver más modelos" abre el PDF
                            en la hoja de la familia (#page=N, que respetan los
                            visores de PDF de escritorio; en móvil algunos abren
                            desde la primera hoja), porque la ficha muestra solo
                            los modelos destacados. */}
                        <div className="mt-7 flex flex-wrap gap-3">
                          <Link
                            href={{
                              pathname: '/contacto',
                              query: { linea: servicio.titulo, modelo: familia.nombre },
                            }}
                            className="group/btn inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-[color,background-color,scale] duration-150 hover:bg-primary/90 active:scale-[0.97] motion-reduce:active:scale-100"
                          >
                            Solicitar cotización{' '}
                            <span
                              aria-hidden="true"
                              className="transition-transform duration-200 group-hover/btn:translate-x-1 motion-reduce:transition-none"
                            >
                              →
                            </span>
                          </Link>
                          {familia.paginaCatalogo &&
                            (familia.catalogo || servicio.catalogo) && (
                              <a
                                href={`${assetPath(familia.catalogo || servicio.catalogo)}#page=${familia.paginaCatalogo}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group/btn inline-flex items-center gap-2 rounded-md border border-primary bg-white px-5 py-2.5 text-sm font-semibold text-primary transition-[color,background-color,scale] duration-150 hover:bg-primary-tint active:scale-[0.97] motion-reduce:active:scale-100"
                              >
                                Ver más modelos
                                <span className="sr-only">
                                  de {familia.nombre} en el catálogo PDF
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="transition-transform duration-200 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5 motion-reduce:transition-none"
                                >
                                  ↗
                                </span>
                              </a>
                            )}
                          {servicio.catalogo && (
                            <a
                              href={assetPath(servicio.catalogo)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group/btn inline-flex items-center gap-2 rounded-md border border-primary bg-white px-5 py-2.5 text-sm font-semibold text-primary transition-[color,background-color,scale] duration-150 hover:bg-primary-tint active:scale-[0.97] motion-reduce:active:scale-100"
                            >
                              <DownloadIcon
                                className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-y-0.5 motion-reduce:transition-none"
                                aria-hidden="true"
                              />
                              Descargar catálogo
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* Misma sección que en el home, con las ventajas propias de la línea. Solo
          aparece si el .md las declara. */}
      {servicio.ventajas.length > 0 && <PorQueZinfra razones={servicio.ventajas} />}

      {/* Marcas con que trabaja una línea de servicio. Van como texto hasta que
          el cliente mande sus logos; vacía, la sección no existe. */}
      {servicio.marcasAsociadas.length > 0 && (
        <section className="bg-background">
          <div className="mx-auto max-w-7xl px-4 py-16 md:px-12 lg:py-20">
            <Reveal>
              <h2 className="text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Marcas con que trabajamos
              </h2>
              <ul className="mt-8 flex flex-wrap gap-3">
                {servicio.marcasAsociadas.map((marca) => (
                  <li
                    key={marca}
                    className="text-label-sm rounded-md border border-outline-variant px-4 py-2 font-mono uppercase text-primary"
                  >
                    {marca}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>
      )}

      {/* Franja final en amarillo señal, igual que en el home. El CTA va en azul
          porque el naranja se pierde sobre amarillo. */}
      <section className="bg-signal text-on-signal">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-14 md:flex-row md:items-center md:justify-between md:px-12">
          <div>
            <h2 className="text-headline-lg-mobile md:text-headline-lg">
              ¿Buscas un equipo específico?
            </h2>
            <p className="text-body-md mt-2 max-w-xl">
              Indícanos producto, marca o modelo, cantidad y aplicación. Evaluamos la
              alternativa adecuada para tu proceso.
            </p>
          </div>
          <div className="w-full shrink-0 md:w-auto">
            <ButtonLink href="/contacto" variant="azul" className="w-full md:w-auto">
              Solicitar cotización
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}
