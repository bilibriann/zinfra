import type { MetadataRoute } from 'next'
import { siteConfig } from '@/config'

// output: 'export' exige declararlo en estas rutas especiales: se generan una vez
// en build y quedan como archivo estático en out/.
export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: new URL('/sitemap.xml', siteConfig.url).href,
  }
}
