import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface PasswordStrengthIndicatorProps {
  password: string;
  className?: string;
}

interface Requirement {
  label: string;
  test: (password: string) => boolean;
}

const requirements: Requirement[] = [
  {
    label: "Mínimo 8 caracteres",
    test: (pwd) => pwd.length >= 8,
  },
  {
    label: "Al menos una letra",
    test: (pwd) => /[A-Za-z]/.test(pwd),
  },
  {
    label: "Al menos un número",
    test: (pwd) => /\d/.test(pwd),
  },
];

export function PasswordStrengthIndicator({
  password,
  className,
}: PasswordStrengthIndicatorProps) {
  const metRequirements = requirements.filter((req) => req.test(password));
  const strength = metRequirements.length;
  const isStrong = strength === requirements.length;

  // Don't show anything if password is empty
  if (!password) return null;

  return (
    <div className={cn("space-y-2 mt-2", className)}>
      {/* Strength bar */}
      <div className="flex gap-1">
        {[1, 2, 3].map((level) => (
          <div
            key={level}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              strength >= level
                ? strength === 1
                  ? "bg-red-500"
                  : strength === 2
                  ? "bg-yellow-500"
                  : "bg-green-500"
                : "bg-gray-200"
            )}
          />
        ))}
      </div>

      {/* Requirements list */}
      <div className="space-y-1">
        {requirements.map((req, index) => {
          const isMet = req.test(password);
          return (
            <div
              key={index}
              className="flex items-center gap-2 text-xs"
            >
              {isMet ? (
                <Check className="h-3 w-3 text-green-600" />
              ) : (
                <X className="h-3 w-3 text-gray-400" />
              )}
              <span
                className={cn(
                  "transition-colors",
                  isMet ? "text-green-700" : "text-gray-500"
                )}
              >
                {req.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
