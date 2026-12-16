import type { Metadata } from 'next'
import { IBM_Plex_Sans, JetBrains_Mono } from 'next/font/google'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { SmoothScroll } from '@/components/efectos/SmoothScroll'
import { FocoCursor } from '@/components/efectos/FocoCursor'
import { WhatsAppFlotante } from '@/components/layout/WhatsAppFlotante'
import { siteConfig, esPendiente, sociosComerciales } from '@/config'
import { getAllServicios } from '@/lib/servicios'
import './globals.css'

// IBM Plex Sans: sans de origen técnico, sobria y legible en fichas y tablas.
// Reemplaza a Poppins, que se leía demasiado amistosa para un proveedor
// industrial.
const plexSans = IBM_Plex_Sans({
  variable: '--font-plex-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  weight: ['500'],
})

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} — Soluciones industriales`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
  // La imagen la pone src/app/opengraph-image.jpg, que Next enlaza solo en cada
  // página. Aquí va lo que la acompaña en la vista previa de WhatsApp o LinkedIn.
  openGraph: {
    type: 'website',
    locale: 'es_CL',
    siteName: siteConfig.name,
  },
  twitter: { card: 'summary_large_image' },
}

/**
 * Ficha de empresa para buscadores (schema.org). Todo dato pendiente del cliente
 * se omite en vez de publicarse: cuando llegue y se complete en src/config.ts,
 * entra solo en el próximo build.
 */
function datosEstructurados() {
  const { contacto } = siteConfig
  const valor = (v: string | undefined) => (esPendiente(v) ? undefined : v)
  const redes = Object.values(siteConfig.redes).filter((url) => !esPendiente(url))
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: siteConfig.name,
    description: siteConfig.description,
    url: valor(siteConfig.url),
    image: valor(siteConfig.url) && new URL('/opengraph-image.jpg', siteConfig.url).href,
    logo:
      valor(siteConfig.url) &&
      new URL('/logo/zinfra-logo-color.png', siteConfig.url).href,
    telephone: valor(contacto.telefono),
    email: valor(contacto.email),
    openingHours: valor(contacto.horario),
    address: valor(contacto.direccion) && {
      '@type': 'PostalAddress',
      streetAddress: contacto.direccion,
      addressCountry: 'CL',
    },
    areaServed: { '@type': 'Country', name: 'Chile' },
    brand: sociosComerciales.map((socio) => ({ '@type': 'Brand', name: socio.nombre })),
    sameAs: redes.length > 0 ? redes : undefined,
  }
}

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  // El Header es cliente y no puede leer el contenido: la lista del desplegable
  // de Soluciones se resuelve aquí, en build.
  const servicios = await getAllServicios()
  const enlacesServicios = servicios.map((s) => ({ slug: s.slug, titulo: s.titulo }))

  return (
    <html lang="es">
      <head>
        {/* Sin JS el IntersectionObserver nunca corre y los bloques envueltos en
            <Reveal> se quedarían en opacidad 0. Esto los deja visibles y quietos. */}
        <noscript>
          <style>{`.al-ver,.al-ver-izq,.al-ver-der,.al-ver-enfoque{opacity:1!important;transform:none!important;filter:none!important}.al-ver-foto img{scale:none!important}`}</style>
        </noscript>
      </head>
      <body
        className={`${plexSans.variable} ${jetbrainsMono.variable} flex min-h-screen flex-col bg-background font-sans text-on-background antialiased`}
      >
        <SmoothScroll />
        <FocoCursor />
        <Header servicios={enlacesServicios} />
        <main className="flex-1 pt-14">{children}</main>
        <Footer />
        <WhatsAppFlotante />
        {/* `<` escapado: la doc de Next lo pide para que un texto del JSON no
            pueda cerrar el <script>. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(datosEstructurados()).replace(/</g, '\\u003c'),
          }}
        />
      </body>
    </html>
  )
}
