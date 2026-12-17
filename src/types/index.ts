export interface NavItem {
  label: string
  href: string
  /**
   * Marca el item como desplegable en vez de enlace. El Header lo reemplaza por
   * el menú de servicios; el Footer lo omite, porque no hay página que enlazar.
   */
  menu?: 'servicios'
}

export interface SiteConfig {
  name: string
  description: string
  url: string
  nav: NavItem[]
  contacto: {
    email: string
    telefono: string
    direccion: string
    horario: string
    /** Pendiente #8 del brief: sin número no se renderiza la burbuja. */
    whatsapp?: string
    /** Zinfra opera en varias ciudades; /contacto los agrupa por sede. */
    sedes?: { ciudad: string; telefono: string }[]
  }
  redes: {
    facebook?: string
    instagram?: string
    linkedin?: string
  }
}

/**
 * Empresa que ZINFRA representa o distribuye, para la sección Socios comerciales
 * del home. Los datos viven en src/config.ts.
 */
export interface SocioComercial {
  nombre: string
  /** Una línea sobre qué hace la empresa. */
  descripcion: string
  /**
   * Logo en /public. Si el archivo no existe al construir, la tarjeta muestra el
   * nombre en texto: el logo aparece solo cuando se sube.
   */
  logo: string
  /** Categorías o líneas de producto, tal como las publica la empresa. */
  categorias: string[]
  /**
   * true en DE WIT: sus categorías son las líneas del sitio que tienen catálogo
   * PDF, y cada una enlaza a su descarga.
   */
  conCatalogos?: boolean
}
