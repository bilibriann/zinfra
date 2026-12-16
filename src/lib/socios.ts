import { sociosComerciales } from '@/config'
import type { SocioComercial } from '@/types'
import { existeEnPublic } from '@/lib/servicios'

export interface Socio extends SocioComercial {
  /** true solo si el archivo de `logo` existe en /public al construir. */
  logoDisponible: boolean
}

/**
 * Socios del home con su logo comprobado en build, igual que las fotos de
 * servicio: un logo que aún no llega deja el nombre en texto, no una imagen rota.
 */
export async function getSocios(): Promise<Socio[]> {
  return Promise.all(
    sociosComerciales.map(async (socio) => ({
      ...socio,
      logoDisponible: await existeEnPublic(socio.logo),
    }))
  )
}
