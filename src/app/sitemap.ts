import type { MetadataRoute } from 'next'
import { siteConfig } from '@/config'
import { getAllServicios } from '@/lib/servicios'

// output: 'export' exige force-static en esta ruta: se genera una vez en build
// como out/sitemap.xml. Las URLs llevan la barra final porque trailingSlash: true
// es la forma canónica del sitio.
export const dynamic = 'force-static'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const servicios = await getAllServicios()
  const url = (ruta: string) => new URL(ruta, siteConfig.url).href

  return [
    { url: url('/'), changeFrequency: 'monthly', priority: 1 },
    ...servicios.map((s) => ({
      url: url(`/${s.slug}/`),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    { url: url('/contacto/'), changeFrequency: 'yearly', priority: 0.6 },
  ]
}
