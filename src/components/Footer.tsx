import Image from 'next/image'
import Link from 'next/link'
import { siteConfig, esPendiente } from '@/config'
import { CallIcon, MailIcon, PinIcon } from '@/components/icons'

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
    <footer className="border-t-4 border-accent bg-primary py-20 text-white">
      <div
        className={`mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 md:px-12 ${redes.length > 0 ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}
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
          <h4 className="text-sm font-bold uppercase tracking-widest text-inverse-on-surface">
            Enlaces Rápidos
          </h4>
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
          <h4 className="text-sm font-bold uppercase tracking-widest text-inverse-on-surface">
            Contacto
          </h4>
          <div className="space-y-4">
            {correo && (
              <p className="flex items-center gap-2 text-sm text-white/70">
                <MailIcon className="h-4 w-4 text-inverse-on-surface" />{' '}
                <a
                  href={`mailto:${correo}`}
                  className="transition-colors hover:text-white"
                >
                  {correo}
                </a>
              </p>
            )}
            <p className="flex items-center gap-2 text-sm text-white/70">
              <CallIcon className="h-4 w-4 text-inverse-on-surface" />{' '}
              {siteConfig.contacto.telefono}
            </p>
            {direccion && (
              <p className="flex items-start gap-2 text-sm text-white/70">
                <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-inverse-on-surface" />{' '}
                {direccion}
              </p>
            )}
          </div>
        </div>
        {redes.length > 0 && (
          <div className="space-y-6">
            <h4 className="text-sm font-bold uppercase tracking-widest text-inverse-on-surface">
              Síguenos
            </h4>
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
      <div className="mx-auto mt-20 max-w-7xl border-t border-white/10 px-4 pt-10 text-center text-sm text-white/40 md:px-12">
        © {new Date().getFullYear()} {siteConfig.name}. Todos los derechos reservados.
      </div>
    </footer>
  )
}
