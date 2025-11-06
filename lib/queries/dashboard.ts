// Dashboard Query Hooks
// TanStack Query hooks for fetching dashboard statistics

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { DashboardStatsResponse } from "@/types/dashboard";

/**
 * Hook para obtener estadísticas del dashboard
 * Incluye métricas generales, distribuciones y procedimientos recientes
 * Filtrado automáticamente por cirujano autenticado
 * @returns Query result con estadísticas del dashboard
 */
export const useDashboardStats = () => {
  return useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: async () => {
      const response = await api.get<DashboardStatsResponse>("/reports/dashboard");
      return response.data;
    },
    staleTime: 60000, // Los datos son frescos por 1 minuto
    refetchOnWindowFocus: true, // Refrescar al volver a la ventana
  });
};
