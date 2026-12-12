import Image from 'next/image'
import Link from 'next/link'
import { siteConfig, esPendiente } from '@/config'
import { CallIcon, MailIcon, PinIcon } from '@/components/ui/icons'

const NOMBRES_REDES: Record<keyof typeof siteConfig.redes, string> = {
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  facebook: 'Facebook',
}

export function Footer() {
  // Ningún pendiente del cliente llega al HTML: el correo aparece cuando esté
  // confirmado, y la columna de redes cuando haya al menos una URL real.
  const correo = esPendiente(siteConfig.contacto.email) ? null : siteConfig.contacto.email
  const direccion = esPendiente(siteConfig.contacto.direccion)
    ? null
    : siteConfig.contacto.direccion
  const redes = (Object.keys(NOMBRES_REDES) as (keyof typeof NOMBRES_REDES)[])
    .map((red) => ({ nombre: NOMBRES_REDES[red], url: siteConfig.redes[red] }))
    .filter((red): red is { nombre: string; url: string } => !esPendiente(red.url))

  return (
    // Los rótulos de columna ("Enlaces Rápidos", "Contacto"…) son <p> y no <h4>:
    // como títulos saltaban de h2 a h4 y desordenaban la navegación por
    // encabezados de los lectores de pantalla.
    // En celular el aire va a la mitad (py-14, mt-12, pt-8): con los 80px de
    // escritorio el footer ocupaba más de una pantalla de puro espacio.
    <footer className="border-t-4 border-accent bg-primary py-14 text-white md:py-20">
      <div
        className={`mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 md:gap-6 md:px-12 ${redes.length > 0 ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}
      >
        <div className="space-y-8">
          <Link href="/" className="inline-block shrink-0">
            <Image
              src="/logo/zinfra-logo-claro.png"
              alt="ZINFRA Solutions"
              width={1400}
              height={372}
              className="h-16 w-auto object-contain"
            />
          </Link>
          <p className="leading-relaxed text-white/60">{siteConfig.description}</p>
        </div>
        <div className="space-y-6">
          <p className="text-sm font-bold uppercase tracking-widest text-inverse-on-surface">
            Enlaces Rápidos
          </p>
          <ul className="space-y-4">
            {siteConfig.nav
              .filter((item) => !item.menu)
              .map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="nav-indicador inline-block text-white/70 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
        <div className="space-y-6">
          <p className="text-sm font-bold uppercase tracking-widest text-inverse-on-surface">
            Contacto
          </p>
          <div className="space-y-4">
            {correo && (
              <p className="text-sm text-white/70">
                {/* El enlace ocupa toda la fila (py-1 suma área para el dedo). */}
                <a
                  href={`mailto:${correo}`}
                  className="flex items-center gap-2 py-1 transition-colors hover:text-white"
                >
                  <MailIcon
                    aria-hidden="true"
                    className="h-4 w-4 text-inverse-on-surface"
                  />
                  {correo}
                </a>
              </p>
            )}
            {/* tel: para que en el celular se llame con un toque. */}
            <p className="text-sm text-white/70">
              <a
                href={`tel:${siteConfig.contacto.telefono.replace(/[^\d+]/g, '')}`}
                className="flex items-center gap-2 py-1 transition-colors hover:text-white"
              >
                <CallIcon
                  aria-hidden="true"
                  className="h-4 w-4 text-inverse-on-surface"
                />
                {siteConfig.contacto.telefono}
              </a>
            </p>
            {direccion && (
              <p className="text-sm text-white/70">
                {/* A Maps, igual que en contacto: en el celular abre la app. */}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 py-1 transition-colors hover:text-white"
                >
                  <PinIcon
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-inverse-on-surface"
                  />
                  {direccion}
                </a>
              </p>
            )}
          </div>
        </div>
        {redes.length > 0 && (
          <div className="space-y-6">
            <p className="text-sm font-bold uppercase tracking-widest text-inverse-on-surface">
              Síguenos
            </p>
            <ul className="space-y-4">
              {redes.map((red) => (
                <li key={red.nombre}>
                  <a
                    href={red.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nav-indicador inline-block text-white/70 transition-colors hover:text-white"
                  >
                    {red.nombre}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {/* Blanco al 60% y no al 40%: al 40% el © daba ~3.5:1 sobre el azul y
          reprobaba AA (4.5:1) para texto chico. */}
      <div className="mx-auto mt-12 max-w-7xl border-t border-white/10 px-4 pt-8 text-center text-sm text-white/60 md:mt-20 md:px-12 md:pt-10">
        © {new Date().getFullYear()} {siteConfig.name}
      </div>
    </footer>
  )
}
