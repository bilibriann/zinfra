import type { Metadata } from 'next'
import Link from 'next/link'
import { getAllServicios } from '@/lib/servicios'
import { ButtonLink } from '@/components/ui/Button'

export const metadata: Metadata = {
  title: 'Página no encontrada',
}

// Con export estático esto sale como out/404.html, que es lo que el .htaccess
// sirve ante cualquier ruta inexistente. En vez de un callejón sin salida, ofrece
// las cuatro líneas: quien llega aquí casi siempre buscaba un producto.
export default async function NotFound() {
  const servicios = await getAllServicios()

  return (
    <section className="bg-primary text-on-primary">
      <div className="mx-auto max-w-7xl px-4 py-20 md:px-12 lg:py-28">
        <p className="text-label-sm font-mono uppercase text-white/60">Error 404</p>
        <h1 className="text-display md:text-display-md mt-4 max-w-3xl">
          Esta página no existe
        </h1>
        <p className="text-body-md mt-5 max-w-2xl text-white/80">
          Puede que el enlace esté mal escrito o que la página se haya movido. Estas son
          nuestras líneas de producto:
        </p>
        <ul className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-2">
          {servicios.map((servicio) => (
            <li key={servicio.slug}>
              <Link
                href={`/${servicio.slug}`}
                className="text-body-md group flex items-center justify-between rounded-md border border-white/25 px-5 py-3 font-semibold transition-colors duration-200 hover:bg-white/10"
              >
                {servicio.titulo}
                <span
                  aria-hidden="true"
                  className="text-accent transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/contacto" variant="primary">
            Solicitar cotización
          </ButtonLink>
          <ButtonLink href="/" variant="white" flecha={false}>
            Volver al inicio
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
