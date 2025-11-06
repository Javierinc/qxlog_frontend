"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Loader2, MapPin, GraduationCap, Building2, TrendingUp, Linkedin, ExternalLink, Copy, Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { usePublicProfile } from "@/lib/queries/userProfile";
import Image from "next/image";

export default function PublicProfilePage() {
  const params = useParams();
  const slug = params.slug as string;
  const { data: profile, error, isLoading } = usePublicProfile(slug);
  const [copied, setCopied] = useState(false);
  const [retryAfter, setRetryAfter] = useState<number | null>(null);

  // Debug logging
  useEffect(() => {
    if (profile) {
      console.log("[PublicProfile] Full profile data:", profile);
      console.log("[PublicProfile] Statistics:", profile.estadisticas);
    }
  }, [profile]);

  // Handle rate limit countdown
  useEffect(() => {
    if (error?.message?.startsWith("RATE_LIMITED")) {
      const seconds = parseInt(error.message.split(":")[1] || "60");
      setRetryAfter(seconds);

      const interval = setInterval(() => {
        setRetryAfter((prev) => {
          if (prev === null || prev <= 1) {
            clearInterval(interval);
            return null;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [error]);

  const copyToClipboard = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper: Get specialty name (handles both v1.6 string and v1.7.0 object)
  const getSpecialtyName = (especialidad: string | { id: number; nombre: string }): string => {
    return typeof especialidad === "string" ? especialidad : especialidad.nombre;
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-gray-400" />
      </div>
    );
  }

  // Rate Limited
  if (error?.message?.startsWith("RATE_LIMITED")) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md p-8 text-center">
          <div className="mb-4">
            <div className="mx-auto h-16 w-16 rounded-full bg-yellow-100 flex items-center justify-center">
              <TrendingUp className="h-8 w-8 text-yellow-600" />
            </div>
          </div>
          <h1 className="text-2xl font-bold mb-2">Demasiadas solicitudes</h1>
          <p className="text-gray-600 mb-4">
            Has excedido el límite de visualizaciones. Por favor, intenta de nuevo en{" "}
            <strong>{retryAfter || "unos"} segundos</strong>.
          </p>
        </Card>
      </div>
    );
  }

  // Not Found
  if (error?.message === "NOT_FOUND" || !profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md p-8 text-center">
          <div className="mb-4">
            <div className="mx-auto h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center">
              <Building2 className="h-8 w-8 text-gray-400" />
            </div>
          </div>
          <h1 className="text-2xl font-bold mb-2">Perfil no encontrado</h1>
          <p className="text-gray-600">
            Este perfil no existe o es privado.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container max-w-5xl mx-auto px-4 py-8">
          <div className="flex items-start gap-6">
            {profile.foto_url && (
              <Image
                src={profile.foto_url}
                alt={profile.nombre}
                width={120}
                height={120}
                className="rounded-full object-cover border-4 border-gray-100"
              />
            )}
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-gray-900">{profile.nombre}</h1>
              <p className="text-xl text-gray-600 mt-2">{getSpecialtyName(profile.especialidad)}</p>
              {(profile.ciudad || profile.pais) && (
                <div className="flex items-center gap-2 mt-3 text-gray-500">
                  <MapPin className="h-4 w-4" />
                  <span>
                    {[profile.ciudad, profile.pais].filter(Boolean).join(", ")}
                  </span>
                </div>
              )}
              <div className="flex gap-2 mt-4">
                <Button onClick={copyToClipboard} variant="outline" size="sm">
                  {copied ? (
                    <>
                      <Check className="mr-2 h-4 w-4 text-green-600" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="mr-2 h-4 w-4" />
                      Compartir
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container max-w-5xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="md:col-span-2 space-y-6">
            {/* Description */}
            {profile.descripcion && (
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-3">Acerca de</h2>
                <p className="text-gray-700 whitespace-pre-line">{profile.descripcion}</p>
              </Card>
            )}

            {/* Academic Formation */}
            {(profile.formacion.medicina || profile.formacion.especializacion) && (
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <GraduationCap className="h-5 w-5 text-gray-600" />
                  <h2 className="text-lg font-semibold">Formación Académica</h2>
                </div>
                <div className="space-y-4">
                  {profile.formacion.medicina && (
                    <div>
                      <p className="font-medium text-gray-900">Medicina General</p>
                      <p className="text-gray-600">
                        {profile.formacion.medicina.universidad}
                        {profile.formacion.medicina.pais && `, ${profile.formacion.medicina.pais}`}
                      </p>
                      {profile.formacion.medicina.ano_graduacion && (
                        <p className="text-sm text-gray-500">
                          Graduado en {profile.formacion.medicina.ano_graduacion}
                        </p>
                      )}
                    </div>
                  )}
                  {profile.formacion.especializacion && (
                    <div>
                      <p className="font-medium text-gray-900">Especialización</p>
                      <p className="text-gray-600">
                        {profile.formacion.especializacion.universidad}
                        {profile.formacion.especializacion.pais && `, ${profile.formacion.especializacion.pais}`}
                      </p>
                      {profile.formacion.especializacion.ano_graduacion && (
                        <p className="text-sm text-gray-500">
                          Graduado en {profile.formacion.especializacion.ano_graduacion}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Hospitals */}
            {profile.hospitales.length > 0 && (
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Building2 className="h-5 w-5 text-gray-600" />
                  <h2 className="text-lg font-semibold">Hospitales</h2>
                </div>
                <div className="space-y-3">
                  {profile.hospitales.map((hospital, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="mt-1">
                        <div className="h-2 w-2 rounded-full bg-blue-500" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{hospital.nombre}</p>
                        {hospital.cargo && (
                          <p className="text-sm text-gray-600">{hospital.cargo}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Statistics */}
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="h-5 w-5 text-gray-600" />
                <h2 className="text-lg font-semibold">Estadísticas</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-3xl font-bold text-blue-600">
                    {profile.estadisticas.total_procedimientos}
                  </p>
                  <p className="text-sm text-gray-600">Procedimientos totales</p>
                </div>
                <Separator />
                <div>
                  <p className="text-2xl font-semibold text-gray-900">
                    {profile.estadisticas.procedimientos_ultimos_3_meses}
                  </p>
                  <p className="text-sm text-gray-600">Últimos 3 meses</p>
                </div>
                {profile.estadisticas.anos_experiencia && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-2xl font-semibold text-gray-900">
                        {profile.estadisticas.anos_experiencia} años
                      </p>
                      <p className="text-sm text-gray-600">De experiencia</p>
                    </div>
                  </>
                )}
              </div>
            </Card>

            {/* Social Links */}
            {(profile.redes.linkedin || profile.redes.orcid) && (
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4">Redes Profesionales</h2>
                <div className="space-y-3">
                  {profile.redes.linkedin && (
                    <a
                      href={profile.redes.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      <Linkedin className="h-5 w-5" />
                      <span>LinkedIn</span>
                      <ExternalLink className="h-4 w-4 ml-auto" />
                    </a>
                  )}
                  {profile.redes.orcid && (
                    <a
                      href={`https://orcid.org/${profile.redes.orcid}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 text-green-600 hover:text-green-700 hover:underline"
                    >
                      <GraduationCap className="h-5 w-5" />
                      <span>ORCID</span>
                      <ExternalLink className="h-4 w-4 ml-auto" />
                    </a>
                  )}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-white border-t mt-12">
        <div className="container max-w-5xl mx-auto px-4 py-6 text-center text-sm text-gray-500">
          <p>Perfil profesional generado con QX Log</p>
        </div>
      </div>
    </div>
  );
}
