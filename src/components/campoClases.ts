// Estilo del formulario de contacto, adaptado de codepen.io/ehermanson/pen/KwKWEv:
// campos sin relleno sobre el panel azul, borde fino claro, esquinas rectas y
// texto blanco. Al enfocar, el borde pasa al naranja de marca (el verde del
// original) y se engrosa. El engrosamiento va por sombra interior y no por
// border-width, porque cambiar el grosor correría el contenido del campo un
// píxel en cada foco. El autocompletado del navegador pinta su propio fondo
// claro: la sombra interior grande lo tapa con el azul y el texto sigue blanco.
export const CONTROL =
  'campo-control block w-full rounded-none border bg-transparent px-4 text-body-md text-white transition-[border-color,box-shadow] duration-250 focus:border-accent focus:shadow-[inset_0_0_0_1px_var(--color-accent)] focus:outline-none autofill:shadow-[inset_0_0_0_1000px_var(--color-primary)] autofill:[-webkit-text-fill-color:#ffffff] autofill:focus:shadow-[inset_0_0_0_1px_var(--color-accent),inset_0_0_0_1000px_var(--color-primary)]'

// Alto común de input y select. 48px es el mínimo cómodo para un control de
// 16px: por debajo, el texto queda pegado al borde.
export const ALTO_CONTROL = 'h-12'

// Sobre el azul el rojo de error no alcanza contraste: va el rosado claro del
// contenedor de error, que sí se lee.
export function bordeCampo(hayError: boolean) {
  return hayError ? 'border-error-container' : 'border-white/40'
}
