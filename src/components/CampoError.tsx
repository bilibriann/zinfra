// Rosado claro y no el rojo de error: el formulario va sobre el panel azul, donde
// el rojo no alcanza contraste.
export default function CampoError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="text-body-sm mt-1.5 text-error-container">
      {children}
    </p>
  )
}
