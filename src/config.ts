import type { SiteConfig, SocioComercial } from '@/types'

// Fuente única de todo dato que se repite en el sitio. Ningún componente escribe un
// teléfono, un correo ni una URL a mano: todo importa de aquí.
//
// Los valores TODO son pendientes del cliente (§21 del brief) y se dejan visibles a
// propósito: un hueco marcado es preferible a un dato inventado.

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? 'TODO@zinfra.cl'

export const siteConfig: SiteConfig = {
  name: 'ZINFRA Solutions',
  description:
    'Instrumentación, neumática, vapor y válvulas para la industria. Distribuidor DE WIT en Chile.',
  // Dominio definitivo, con www: la redirección de public/.htaccess (variante B)
  // lleva http y el dominio sin www a esta forma.
  url: 'https://www.zinfrasolutions.com',
  nav: [
    { label: 'Inicio', href: '/' },
    // El desplegable lo arma el Header desde src/content/servicios.
    { label: 'Soluciones', href: '#', menu: 'servicios' },
    { label: 'Contacto', href: '/contacto' },
  ],
  contacto: {
    email: CONTACT_EMAIL,
    // Confirmados por el cliente: WhatsApp y dirección de la oficina. El horario
    // sigue pendiente: va como TODO hasta que llegue.
    telefono: '+56 9 2631 3009',
    direccion: 'Los Militares 5620, oficina 905, Las Condes, Santiago',
    horario: 'TODO',
    whatsapp: '+56 9 2631 3009',
    sedes: [{ ciudad: 'Santiago de Chile', telefono: '+56 9 2631 3009' }],
  },
  redes: { linkedin: '', facebook: '', instagram: '' },
}

// Socios comerciales del home, en orden de aparición. El cliente confirmó que
// tiene autorización para mostrarlos. Logos: subir el archivo a la ruta de `logo`
// (PNG o webp, recortado sin márgenes); mientras no esté, la fila va solo con
// el nombre en texto.
export const sociosComerciales: SocioComercial[] = [
  {
    nombre: 'DE WIT',
    descripcion:
      'Instrumentación, neumática, vapor y válvulas para aplicaciones industriales de medición y control.',
    logo: '/logo/socios/dewit.png',
    categorias: ['Instrumentación', 'Neumática', 'Vapor', 'Válvulas'],
  },
  {
    nombre: 'Filcar',
    descripcion:
      'Filtros de aire, aceite y separadores para maquinaria, compresores y equipos industriales.',
    logo: '/logo/socios/filcar.png',
    web: 'https://www.filcar.cl/',
    categorias: [
      'Filtros de aire',
      'Filtros especiales',
      'Separadores aire/aceite y agua/combustible',
      'Filtros de aceite',
      'Filtros industriales',
      'Filtros para compresores',
      'Filtros de amoníaco',
    ],
  },
  {
    nombre: 'Stahlpro',
    descripcion:
      'Aceros, válvulas, bombas y equipos para los sectores minero e industrial.',
    logo: '/logo/socios/stahlpro.png',
    web: 'https://stahlpro.cl/',
    categorias: ['Aceros', 'Válvulas', 'Poleas', 'Bombas', 'HDPE', 'Maquinaria'],
  },
]

// Un pendiente del cliente no debe llegar al HTML publicado (ni al JSON-LD, ni a un
// href). Esta guarda es el filtro único que decide si un valor ya es real.
export function esPendiente(valor: string | undefined | null): boolean {
  return !valor || valor.trim() === '' || valor.includes('TODO')
}
