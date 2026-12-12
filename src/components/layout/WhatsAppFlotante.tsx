import { siteConfig, esPendiente } from '@/config'
import { WhatsAppIcon } from '@/components/ui/icons'

// El mensaje llega escrito para que el cliente solo tenga que tocar enviar, y para
// que en el chat se sepa que el contacto vino del sitio.
const MENSAJE = 'Hola, quiero cotizar un equipo.'

/**
 * WhatsApp es el canal principal del cliente, así que el acceso queda a mano en
 * todas las páginas. Va en el verde de WhatsApp y no en la paleta: es un botón que
 * se reconoce por su color antes que por su forma. Sin número confirmado no se
 * renderiza.
 */
export function WhatsAppFlotante() {
  const numero = siteConfig.contacto.whatsapp
  if (esPendiente(numero)) return null
  const url = `https://wa.me/${numero!.replace(/\D/g, '')}?text=${encodeURIComponent(MENSAJE)}`

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      title="Escríbenos por WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-lg shadow-primary/30 transition-[background-color,scale] duration-150 hover:bg-whatsapp/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary active:scale-[0.97] motion-reduce:active:scale-100 md:bottom-8 md:right-8"
    >
      <WhatsAppIcon aria-hidden="true" className="h-7 w-7" />
    </a>
  )
}
