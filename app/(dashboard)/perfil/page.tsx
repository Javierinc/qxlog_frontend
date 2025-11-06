"use client";

import { useState, useEffect, useRef } from "react";
import { Loader2, Save, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useUserProfile, useUpdateProfile } from "@/lib/queries/userProfile";
import { HospitalsManager } from "@/components/profile/HospitalsManager";
import { FormacionesManager } from "@/components/profile/FormacionesManager";
import { PublicProfileSection } from "@/components/profile/PublicProfileSection";
import type { UpdateProfileRequest } from "@/types/userProfile";
import { AxiosError } from "axios";
import { useAuth } from "@/context/AuthContext";

export default function PerfilPage() {
  const { toast } = useToast();
  const { data: user, isLoading: isLoadingProfile, error } = useUserProfile();
  const updateProfile = useUpdateProfile();
  const { updateUser } = useAuth();

  // Debug logging
  useEffect(() => {
    console.log("[PerfilPage] User data:", user);
    console.log("[PerfilPage] Has cirujano?", !!user?.cirujano);
    console.log("[PerfilPage] Error:", error);
  }, [user, error]);

  const [formData, setFormData] = useState<UpdateProfileRequest>({});
  const isInitialMount = useRef(true);

  // Initialize form data only on initial mount
  useEffect(() => {
    if (user?.cirujano && isInitialMount.current) {
      console.log("[PerfilPage] useEffect initializing formData from user (initial mount):", user.cirujano);
      isInitialMount.current = false;
      setFormData({
        // v1.8.0: Unified academic formations
        formaciones_especialidad: user.cirujano.formaciones_especialidad?.map(f => ({
          especialidad_id: f.especialidad.id,
          universidad: f.universidad,
          pais_universidad: f.pais_universidad || undefined,
          ano_graduacion: f.ano_graduacion || undefined,
          es_primaria: f.es_primaria,
          certificado: f.certificado,
          // Keep the full especialidad object for display purposes
          especialidad: f.especialidad,
        })) || [],

        perfil_publico: user.cirujano.perfil_publico,
        slug: user.cirujano.slug || undefined,
        perfil_description: user.cirujano.perfil_description || undefined,

        // Medical School Formation (separate from specialty training)
        universidad_medicina: user.cirujano.universidad_medicina || undefined,
        pais_universidad_medicina: user.cirujano.pais_universidad_medicina || undefined,
        ano_graduacion_medicina: user.cirujano.ano_graduacion_medicina || undefined,

        anos_experiencia: user.cirujano.anos_experiencia || undefined,
        foto_perfil_url: user.cirujano.foto_perfil_url || undefined,
        biografia: user.cirujano.biografia || undefined,
        telefono: user.cirujano.telefono || undefined,
        ciudad: user.cirujano.ciudad || undefined,
        pais: user.cirujano.pais || undefined,
        linkedin_url: user.cirujano.linkedin_url || undefined,
        orcid_id: user.cirujano.orcid_id || undefined,
        hospitales: user.cirujano.hospitales?.map(h => ({
          nombre_hospital: h.nombre_hospital,
          cargo: h.cargo || undefined,
          desde: h.desde || undefined,
          hasta: h.hasta || undefined,
          is_principal: h.is_principal,
        })) || [],
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate exactly one primary formacion
    const primaryCount = formData.formaciones_especialidad?.filter(f => f.es_primaria).length || 0;
    if (primaryCount === 0) {
      toast({
        title: "Formación primaria requerida",
        description: "Debes tener al menos una especialidad marcada como primaria.",
        variant: "destructive",
      });
      return;
    }
    if (primaryCount > 1) {
      toast({
        title: "Solo una especialidad primaria",
        description: "Solo puedes tener una especialidad marcada como primaria.",
        variant: "destructive",
      });
      return;
    }

    console.log("[PerfilPage] Sending PATCH with formData:", formData);
    console.log("[PerfilPage] Formaciones being sent:", formData.formaciones_especialidad);

    // Clean formaciones: remove the embedded 'especialidad' object before sending to backend
    // Backend only expects especialidad_id, not the full object
    const cleanedFormData = {
      ...formData,
      formaciones_especialidad: formData.formaciones_especialidad?.map(f => ({
        especialidad_id: f.especialidad_id,
        universidad: f.universidad,
        pais_universidad: f.pais_universidad,
        ano_graduacion: f.ano_graduacion,
        es_primaria: f.es_primaria,
        certificado: f.certificado,
        // DO NOT send 'especialidad' object - backend doesn't expect it
      })),
    };

    console.log("[PerfilPage] Cleaned formData for backend:", cleanedFormData);

    try {
      const updatedUser = await updateProfile.mutateAsync(cleanedFormData);
      console.log("[PerfilPage] Received updated user:", updatedUser);
      console.log("[PerfilPage] Updated formaciones:", updatedUser.cirujano?.formaciones_especialidad);

      // Update AuthContext with new user data
      updateUser(updatedUser);

      toast({
        title: "Perfil actualizado",
        description: "Tus cambios se han guardado correctamente.",
      });
    } catch (error) {
      if (error instanceof AxiosError) {
        if (error.response?.status === 400) {
          const detail = error.response?.data?.detail || "";
          if (detail.includes("slug")) {
            toast({
              title: "Slug inválido",
              description: "El slug ya está en uso o tiene un formato inválido.",
              variant: "destructive",
            });
          } else if (detail.includes("primaria")) {
            toast({
              title: "Error de especialidad primaria",
              description: detail,
              variant: "destructive",
            });
          } else if (detail.includes("duplicada")) {
            toast({
              title: "Especialidades duplicadas",
              description: "No puedes tener la misma especialidad más de una vez.",
              variant: "destructive",
            });
          } else if (detail.includes("especialidad") || detail.includes("universidad")) {
            toast({
              title: "Error en formación académica",
              description: detail,
              variant: "destructive",
            });
          } else {
            toast({
              title: "Error de validación",
              description: detail,
              variant: "destructive",
            });
          }
        } else if (error.response?.status === 422) {
          toast({
            title: "Datos inválidos",
            description: "Verifica que todos los campos tengan valores válidos.",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Error al actualizar",
            description: "Ocurrió un error inesperado. Intenta nuevamente.",
            variant: "destructive",
          });
        }
      }
    }
  };

  if (isLoadingProfile) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  // Check if user is a surgeon (not student/resident)
  if (user && user.role !== "surgeon") {
    return (
      <div className="container max-w-4xl mx-auto py-8">
        <Card className="p-6 text-center">
          <UserIcon className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <h3 className="text-lg font-medium mb-2">Perfil no disponible</h3>
          <p className="text-sm text-gray-500">
            Solo los cirujanos pueden acceder a esta sección. Tu rol actual es: {user.role}.
          </p>
        </Card>
      </div>
    );
  }

  // If surgeon but no cirujano profile yet, show welcome message but allow form
  const isNewProfile = user && user.role === "surgeon" && !user.cirujano;

  return (
    <div className="container max-w-4xl mx-auto py-8">
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Mi Perfil</h1>
            <p className="mt-1 text-sm text-gray-500">
              Gestiona tu información profesional y perfil público
            </p>
          </div>
          <Button type="submit" disabled={updateProfile.isPending}>
            {updateProfile.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Guardar Cambios
              </>
            )}
          </Button>
        </div>

        {/* Welcome message for new profiles */}
        {isNewProfile && (
          <Card className="p-6 bg-blue-50 border-blue-200">
            <h2 className="text-lg font-semibold text-blue-900 mb-2">
              👋 ¡Bienvenido a tu perfil profesional!
            </h2>
            <p className="text-sm text-blue-800">
              Completa tu información profesional para aprovechar todas las funcionalidades de QX Log.
              También puedes activar un perfil público para compartir con pacientes y colegas.
            </p>
          </Card>
        )}

        {/* Información Personal */}
        <Card className="p-6 space-y-6">
          <div>
            <h2 className="text-xl font-semibold">Información Personal</h2>
            <p className="text-sm text-gray-500 mt-1">Información básica y de contacto</p>
          </div>

          <Separator />

          <div className="grid gap-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ciudad">Ciudad</Label>
                <Input
                  id="ciudad"
                  placeholder="Santiago"
                  value={formData.ciudad || ""}
                  onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                  maxLength={100}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pais">País</Label>
                <Input
                  id="pais"
                  placeholder="Chile"
                  value={formData.pais || ""}
                  onChange={(e) => setFormData({ ...formData, pais: e.target.value })}
                  maxLength={100}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefono">Teléfono (Privado)</Label>
              <Input
                id="telefono"
                type="tel"
                placeholder="+56 9 1234 5678"
                value={formData.telefono || ""}
                onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                maxLength={20}
              />
              <p className="text-xs text-gray-500">Este campo es privado y está encriptado</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="foto_perfil_url">URL de Foto de Perfil</Label>
              <Input
                id="foto_perfil_url"
                type="url"
                placeholder="https://ejemplo.com/foto.jpg"
                value={formData.foto_perfil_url || ""}
                onChange={(e) => setFormData({ ...formData, foto_perfil_url: e.target.value })}
                maxLength={500}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="biografia">Biografía Privada</Label>
              <Textarea
                id="biografia"
                placeholder="Escribe tu biografía personal (solo visible para ti, encriptada)"
                value={formData.biografia || ""}
                onChange={(e) => setFormData({ ...formData, biografia: e.target.value })}
                rows={4}
              />
              <p className="text-xs text-gray-500">
                Esta biografía es privada y encriptada. Para perfil público, usa la "Descripción Pública" más abajo.
              </p>
            </div>
          </div>
        </Card>

        {/* Formación Académica - Medicina General */}
        <Card className="p-6 space-y-6">
          <div>
            <h2 className="text-xl font-semibold">Formación Médica General</h2>
            <p className="text-sm text-gray-500 mt-1">Tu formación en medicina general (pregrado)</p>
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="universidad_medicina">Universidad</Label>
              <Input
                id="universidad_medicina"
                placeholder="Universidad de Chile"
                value={formData.universidad_medicina || ""}
                onChange={(e) => setFormData({ ...formData, universidad_medicina: e.target.value })}
                maxLength={200}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pais_universidad_medicina">País</Label>
                <Input
                  id="pais_universidad_medicina"
                  placeholder="Chile"
                  value={formData.pais_universidad_medicina || ""}
                  onChange={(e) => setFormData({ ...formData, pais_universidad_medicina: e.target.value })}
                  maxLength={100}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ano_graduacion_medicina">Año de Graduación</Label>
                <Input
                  id="ano_graduacion_medicina"
                  type="number"
                  placeholder="2005"
                  value={formData.ano_graduacion_medicina || ""}
                  onChange={(e) => setFormData({ ...formData, ano_graduacion_medicina: parseInt(e.target.value) || undefined })}
                  min={1900}
                  max={2100}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label htmlFor="anos_experiencia">Años de Experiencia</Label>
              <Input
                id="anos_experiencia"
                type="number"
                placeholder="15"
                value={formData.anos_experiencia || ""}
                onChange={(e) => setFormData({ ...formData, anos_experiencia: parseInt(e.target.value) || undefined })}
                min={0}
                max={70}
              />
            </div>
          </div>
        </Card>

        {/* Formaciones de Especialidad (v1.8.0) */}
        <Card className="p-6">
          <FormacionesManager
            formaciones={formData.formaciones_especialidad || []}
            onChange={(formaciones) => {
              console.log("[PerfilPage] FormacionesManager onChange called with:", formaciones);
              setFormData((prev) => {
                const newFormData = { ...prev, formaciones_especialidad: formaciones };
                console.log("[PerfilPage] Setting new formData:", newFormData);
                console.log("[PerfilPage] Previous formData was:", prev);
                return newFormData;
              });
            }}
          />
        </Card>

        {/* Hospitales */}
        <Card className="p-6">
          <HospitalsManager
            hospitals={formData.hospitales || []}
            onChange={(hospitals) => setFormData((prev) => ({ ...prev, hospitales: hospitals }))}
          />
        </Card>

        {/* Redes Profesionales */}
        <Card className="p-6 space-y-6">
          <div>
            <h2 className="text-xl font-semibold">Redes Profesionales</h2>
            <p className="text-sm text-gray-500 mt-1">Enlaces a tus perfiles profesionales</p>
          </div>

          <Separator />

          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="linkedin_url">LinkedIn</Label>
              <Input
                id="linkedin_url"
                type="url"
                placeholder="https://linkedin.com/in/tu-perfil"
                value={formData.linkedin_url || ""}
                onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                maxLength={300}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="orcid_id">ORCID ID</Label>
              <Input
                id="orcid_id"
                placeholder="0000-0002-1234-5678"
                value={formData.orcid_id || ""}
                onChange={(e) => setFormData({ ...formData, orcid_id: e.target.value })}
                maxLength={50}
              />
              <p className="text-xs text-gray-500">
                Tu identificador ORCID para publicaciones científicas
              </p>
            </div>
          </div>
        </Card>

        {/* Perfil Público */}
        <Card className="p-6">
          <PublicProfileSection
            perfilPublico={formData.perfil_publico || false}
            slug={formData.slug}
            perfilDescription={formData.perfil_description}
            onPerfilPublicoChange={(enabled) => setFormData({ ...formData, perfil_publico: enabled })}
            onSlugChange={(slug) => setFormData({ ...formData, slug })}
            onDescriptionChange={(description) => setFormData({ ...formData, perfil_description: description })}
          />
        </Card>

        {/* Footer Actions */}
        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={updateProfile.isPending}>
            {updateProfile.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Guardando Cambios...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Guardar Cambios
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
