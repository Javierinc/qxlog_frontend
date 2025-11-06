/**
 * Specialty Types (API Contract v1.7.0)
 * Hierarchical specialty system with base specialties and nested subspecialties
 */

export interface EspecialidadResponse {
  id: number;
  nombre: string;
  descripcion: string | null;
  tipo: "base" | "subespecialidad";
  padre_id: number | null;
  subespecialidades: EspecialidadResponse[];
}

export interface EspecialidadBasic {
  id: number;
  nombre: string;
  descripcion?: string | null;
}

// Helper type for flat list (useful for dropdowns)
export interface EspecialidadFlat {
  id: number;
  nombre: string;
  tipo: "base" | "subespecialidad";
  padre_id: number | null;
  nivel: number; // 0 = base, 1 = subspecialty
}

/**
 * Flatten hierarchical specialties into a single array
 * Useful for dropdowns/selects
 */
export function flattenEspecialidades(
  especialidades: EspecialidadResponse[],
  nivel: number = 0
): EspecialidadFlat[] {
  const result: EspecialidadFlat[] = [];

  for (const esp of especialidades) {
    result.push({
      id: esp.id,
      nombre: esp.nombre,
      tipo: esp.tipo,
      padre_id: esp.padre_id,
      nivel,
    });

    if (esp.subespecialidades && esp.subespecialidades.length > 0) {
      result.push(...flattenEspecialidades(esp.subespecialidades, nivel + 1));
    }
  }

  return result;
}

/**
 * Get only base specialties (tipo === 'base')
 */
export function getBaseEspecialidades(
  especialidades: EspecialidadResponse[]
): EspecialidadResponse[] {
  return especialidades.filter((esp) => esp.tipo === "base");
}

/**
 * Find specialty by ID in hierarchical structure
 */
export function findEspecialidadById(
  especialidades: EspecialidadResponse[],
  id: number
): EspecialidadResponse | null {
  for (const esp of especialidades) {
    if (esp.id === id) return esp;

    if (esp.subespecialidades && esp.subespecialidades.length > 0) {
      const found = findEspecialidadById(esp.subespecialidades, id);
      if (found) return found;
    }
  }

  return null;
}
