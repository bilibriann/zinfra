import Image from 'next/image'
import { Reveal } from '@/components/efectos/Reveal'
import { ResaltadoLista } from '@/components/efectos/ResaltadoLista'

interface Razon {
  titulo: string
  texto: string
}

/**
 * Sección «¿Por qué ZINFRA Solutions?», compartida por el home y las líneas de
 * servicio, que cambian solo las razones. En vertical: primero el título sobre una
 * foto de producto grande, como marca de agua, y debajo las razones a todo el ancho,
 * como filas de un documento separadas por reglas finas en vez de tarjetas.
 */
export function PorQueZinfra({ razones }: { razones: Razon[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-12 lg:py-24">
      {/* Marca de agua: la válvula de bola de la línea Válvulas, en gris y al
          10%, detrás del título. Decorativa (alt vacío). La foto viene sobre
          blanco y el multiply hace que ese blanco desaparezca en la sección,
          que también es blanca. El marco 2:1 con `cover` recorta solo el margen
          blanco de arriba y abajo (la válvula está algo bajo el centro, de ahí el
          68%), así se ve entera. Entra con el mismo
          acercamiento que el resto de las fotos (Reveal "foto"). */}
      <div className="relative isolate mx-auto flex aspect-[2/1] max-w-3xl items-center justify-center text-center">
        <Reveal
          variante="foto"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <Image
            src="/images/servicios/valvulas.webp"
            alt=""
            fill
            sizes="(min-width: 768px) 48rem, 100vw"
            className="object-cover object-[50%_68%] opacity-10 mix-blend-multiply grayscale"
          />
        </Reveal>
        <Reveal>
          <h2 className="text-headline-lg-mobile md:text-headline-xl text-on-surface">
            ¿Por qué ZINFRA Solutions?
          </h2>
        </Reveal>
      </div>
      {/* Las razones no son enlaces: el resaltado va más tenue (gris y barra
          azul suave) para no sugerir que se pueden clicar. */}
      <ResaltadoLista
        fondo="bg-surface-container"
        barra="bg-primary/50"
        atenuar
        className="mt-8 lg:mt-10"
      >
        <ul className="border-t border-outline-variant">
          {razones.map((razon, i) => (
            <li
              key={razon.titulo}
              data-resaltable
              className="group/fila border-b border-outline-variant"
            >
              {/* Escalonadas: en escritorio entran juntas y así se leen de
                  arriba abajo. */}
              <Reveal retraso={i * 80}>
                {/* Título a un lado, texto al otro desde md; en móvil
                  el título va sobre el texto. */}
                <div className="grid gap-2 py-6 md:grid-cols-[14rem_1fr] md:gap-8 md:py-7 lg:grid-cols-[20rem_1fr]">
                  <h3 className="text-body-md font-semibold text-on-surface transition-colors duration-200 group-data-[actual]/fila:text-primary">
                    {razon.titulo}
                  </h3>
                  <p className="text-body-md text-on-surface-variant transition-colors duration-200 group-data-[actual]/fila:text-on-surface">
                    {razon.texto}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </ResaltadoLista>
    </section>
  )
}
