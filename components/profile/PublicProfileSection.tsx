import { useState, useEffect } from "react";
import { Globe, Copy, Check, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { validateSlug } from "@/types/userProfile";

interface PublicProfileSectionProps {
  perfilPublico: boolean;
  slug: string | null | undefined;
  perfilDescription: string | null | undefined;
  onPerfilPublicoChange: (enabled: boolean) => void;
  onSlugChange: (slug: string) => void;
  onDescriptionChange: (description: string) => void;
}

export function PublicProfileSection({
  perfilPublico,
  slug,
  perfilDescription,
  onPerfilPublicoChange,
  onSlugChange,
  onDescriptionChange,
}: PublicProfileSectionProps) {
  const [slugInput, setSlugInput] = useState(slug || "");
  const [slugError, setSlugError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSlugInput(slug || "");
  }, [slug]);

  const handleSlugChange = (value: string) => {
    // Convert to lowercase and replace spaces with hyphens
    const cleaned = value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    setSlugInput(cleaned);

    if (cleaned && !validateSlug(cleaned)) {
      setSlugError("Solo minúsculas, números y guiones (mínimo 3 caracteres)");
    } else {
      setSlugError("");
      onSlugChange(cleaned);
    }
  };

  const publicUrl = slug
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/perfil/${slug}`
    : "";

  const copyToClipboard = () => {
    if (publicUrl) {
      navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const openPublicProfile = () => {
    if (publicUrl) {
      window.open(publicUrl, "_blank");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Perfil Público</h3>
        <p className="text-sm text-gray-500">
          Comparte tu perfil profesional con pacientes y colegas
        </p>
      </div>

      {/* Enable/Disable Toggle */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="perfil-publico" className="text-base">
            Activar perfil público
          </Label>
          <p className="text-sm text-gray-500">
            Tu perfil estará disponible públicamente en una URL única
          </p>
        </div>
        <Switch
          id="perfil-publico"
          checked={perfilPublico}
          onCheckedChange={onPerfilPublicoChange}
        />
      </div>

      {perfilPublico && (
        <div className="space-y-4">
          {/* Slug Input */}
          <div className="space-y-2">
            <Label htmlFor="slug">
              URL Personalizada {slug && <span className="text-sm text-gray-500">(inmutable una vez creada)</span>}
            </Label>
            <Input
              id="slug"
              placeholder="ej: dr-juan-perez"
              value={slugInput}
              onChange={(e) => handleSlugChange(e.target.value)}
              disabled={!!slug} // Slug is immutable after creation
              maxLength={100}
            />
            {slugError && <p className="text-sm text-red-600">{slugError}</p>}
            {!slug && !slugError && (
              <p className="text-sm text-gray-500">
                Si lo dejas vacío, se generará automáticamente desde tu nombre
              </p>
            )}
            {slug && (
              <p className="text-sm text-yellow-600">
                ⚠️ La URL no puede cambiar después de crearse para mantener enlaces estables
              </p>
            )}
          </div>

          {/* Public URL Preview */}
          {(slug || slugInput) && !slugError && (
            <Card className="p-4 bg-blue-50 border-blue-200">
              <div className="flex items-start gap-3">
                <Globe className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <p className="text-sm font-medium text-blue-900">Tu URL pública:</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-sm bg-white px-3 py-2 rounded border">
                      {publicUrl || `...perfil/${slugInput}`}
                    </code>
                    {slug && (
                      <>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={copyToClipboard}
                          className="flex-shrink-0"
                        >
                          {copied ? (
                            <Check className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={openPublicProfile}
                          className="flex-shrink-0"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Public Description */}
          <div className="space-y-2">
            <Label htmlFor="perfil-description">Descripción Pública</Label>
            <Textarea
              id="perfil-description"
              placeholder="Ej: Cirujano general especializado en cirugía laparoscópica con más de 15 años de experiencia..."
              value={perfilDescription || ""}
              onChange={(e) => onDescriptionChange(e.target.value)}
              maxLength={500}
              rows={4}
            />
            <p className="text-sm text-gray-500">
              Esta descripción aparecerá en tu perfil público. Máximo 500 caracteres.
              {perfilDescription && ` (${perfilDescription.length}/500)`}
            </p>
          </div>

          {/* Privacy Notice */}
          <Card className="p-4 bg-gray-50">
            <h4 className="text-sm font-medium mb-2">ℹ️ Información Pública</h4>
            <div className="space-y-1 text-sm text-gray-600">
              <p>✅ <strong>Se mostrará:</strong> Nombre, especialidad, formación académica, hospitales actuales, estadísticas agregadas, redes profesionales</p>
              <p>❌ <strong>Nunca se mostrará:</strong> Email, teléfono, biografía privada, datos de pacientes</p>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
