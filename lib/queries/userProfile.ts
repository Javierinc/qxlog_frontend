/**
 * User Profile Query Hooks
 * TanStack Query hooks for user profile endpoints
 * API Contract v1.6.0
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { User } from "@/types/auth";
import type { UpdateProfileRequest, PublicProfileResponse } from "@/types/userProfile";

/**
 * Hook to fetch current user profile with full surgeon details
 * Includes cirujano data with hospitals and specialties
 *
 * @returns TanStack Query result with user profile data
 *
 * @example
 * ```tsx
 * const { data: user, isLoading } = useUserProfile();
 *
 * // user.cirujano contains full surgeon profile
 * // user.cirujano.hospitales contains hospitals array
 * // user.cirujano.especialidades_secundarias contains specialties array
 * ```
 */
export const useUserProfile = () => {
  return useQuery({
    queryKey: ["user", "profile"],
    queryFn: async () => {
      const response = await api.get<User>("/users/me");
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes - profile doesn't change frequently
    retry: 1, // Only retry once on failure
  });
};

/**
 * Hook to update current user profile
 * Supports partial updates (PATCH)
 * Automatically invalidates user profile cache on success
 *
 * @returns TanStack Mutation hook
 *
 * @example
 * ```tsx
 * const updateProfile = useUpdateProfile();
 *
 * const handleSave = async (data: UpdateProfileRequest) => {
 *   try {
 *     await updateProfile.mutateAsync(data);
 *     toast.success("Perfil actualizado correctamente");
 *   } catch (error) {
 *     if (error.response?.status === 400) {
 *       toast.error("Slug inválido o ya existe");
 *     } else {
 *       toast.error("Error al actualizar perfil");
 *     }
 *   }
 * };
 * ```
 */
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateProfileRequest) => {
      const response = await api.patch<User>("/users/me", data);
      return response.data;
    },
    onSuccess: (updatedUser) => {
      // Update cache immediately with fresh data from backend
      queryClient.setQueryData(["user", "profile"], updatedUser);

      // Also invalidate to ensure consistency
      queryClient.invalidateQueries({ queryKey: ["user", "profile"] });

      // Optionally update AuthContext user if needed
      // The AuthContext's updateUser function can be called from the component

      // If public profile was updated, invalidate public profile cache
      if (updatedUser.cirujano?.perfil_publico && updatedUser.cirujano?.slug) {
        queryClient.invalidateQueries({
          queryKey: ["public-profile", updatedUser.cirujano.slug]
        });
      }
    },
  });
};

/**
 * Hook to fetch public surgeon profile by slug
 * No authentication required
 * Handles 404 (not found/private) and 429 (rate limit) errors
 *
 * @param slug - Surgeon's unique URL slug
 * @returns TanStack Query result with public profile data
 *
 * @example
 * ```tsx
 * const { data: profile, error, isLoading } = usePublicProfile("dr-juan-garcia");
 *
 * if (error?.message === 'NOT_FOUND') {
 *   return <NotFoundPage />;
 * }
 *
 * if (error?.message?.startsWith('RATE_LIMITED')) {
 *   const retryAfter = error.message.split(':')[1];
 *   return <RateLimitedPage retryAfter={retryAfter} />;
 * }
 * ```
 */
export const usePublicProfile = (slug: string) => {
  return useQuery({
    queryKey: ["public-profile", slug],
    queryFn: async () => {
      try {
        const response = await api.get<PublicProfileResponse>(`/public/surgeon/${slug}`);
        return response.data;
      } catch (error: any) {
        // Handle specific error cases
        if (error.response?.status === 404) {
          throw new Error("NOT_FOUND");
        }

        if (error.response?.status === 429) {
          const retryAfter = error.response.headers["retry-after"] || "60";
          throw new Error(`RATE_LIMITED:${retryAfter}`);
        }

        throw error;
      }
    },
    enabled: !!slug && slug.length > 0, // Only fetch if slug is provided
    staleTime: 5 * 60 * 1000, // 5 minutes - matches backend Redis cache TTL
    retry: (failureCount, error: any) => {
      // Don't retry on 404 (not found)
      if (error.message === "NOT_FOUND") return false;

      // Don't retry on rate limit (429)
      if (error.message?.startsWith("RATE_LIMITED")) return false;

      // Retry up to 2 times for other errors
      return failureCount < 2;
    },
  });
};
