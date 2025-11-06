"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Valida RUT chileno usando el algoritmo de módulo 11
 */
const validateRut = (rut: string): boolean => {
  const cleanRut = rut.replace(/\./g, "").replace(/-/g, "").trim();

  if (cleanRut.length < 2) {
    return false;
  }

  const rutNumber = cleanRut.slice(0, -1);
  const verifier = cleanRut.slice(-1).toUpperCase();

  if (!/^\d+$/.test(rutNumber)) {
    return false;
  }

  let sum = 0;
  let multiplier = 2;

  for (let i = rutNumber.length - 1; i >= 0; i--) {
    sum += parseInt(rutNumber[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const expectedVerifier = 11 - (sum % 11);
  const calculatedVerifier =
    expectedVerifier === 11 ? "0" : expectedVerifier === 10 ? "K" : expectedVerifier.toString();

  return verifier === calculatedVerifier;
};

/**
 * Formatea un RUT chileno con puntos y guión
 * Ejemplo: 12345678-5 -> 12.345.678-5
 */
const formatRut = (value: string): string => {
  // Eliminar todo excepto números y K/k
  const cleaned = value.replace(/[^\dKk]/g, "").toUpperCase();

  if (cleaned.length === 0) {
    return "";
  }

  // Separar cuerpo del dígito verificador
  let rutBody = cleaned.slice(0, -1);
  const verifier = cleaned.slice(-1);

  // Si solo hay un carácter, no formatear aún
  if (cleaned.length === 1) {
    return cleaned;
  }

  // Agregar puntos cada 3 dígitos desde la derecha
  const reversed = rutBody.split("").reverse().join("");
  const withDots = reversed.match(/.{1,3}/g)?.join(".") || "";
  rutBody = withDots.split("").reverse().join("");

  // Agregar guión antes del dígito verificador
  return `${rutBody}-${verifier}`;
};

export interface RutInputProps extends Omit<React.ComponentProps<"input">, "onChange" | "type"> {
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onValidationChange?: (isValid: boolean | null) => void;
}

const RutInput = React.forwardRef<HTMLInputElement, RutInputProps>(
  ({ className, value, onChange, onValidationChange, ...props }, ref) => {
    const [internalValue, setInternalValue] = React.useState(value || "");
    const [validationState, setValidationState] = React.useState<boolean | null>(null);

    // Sincronizar con el valor externo si cambia
    React.useEffect(() => {
      if (value !== undefined && value !== internalValue) {
        setInternalValue(value);
      }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;

      // Formatear el RUT
      const formatted = formatRut(inputValue);
      setInternalValue(formatted);

      // Validar solo si tiene suficiente longitud (mínimo 9 caracteres: 1.234.567-8)
      const cleanValue = formatted.replace(/\./g, "").replace(/-/g, "");

      let isValid: boolean | null = null;
      if (cleanValue.length >= 2) {
        // Solo validar si tiene al menos cuerpo + verificador
        if (cleanValue.length >= 8) {
          isValid = validateRut(formatted);
        } else {
          // Aún está escribiendo, no validar
          isValid = null;
        }
      }

      setValidationState(isValid);

      if (onValidationChange) {
        onValidationChange(isValid);
      }

      // Propagar el evento con el valor formateado
      if (onChange) {
        const syntheticEvent = {
          ...e,
          target: {
            ...e.target,
            value: formatted,
          },
        } as React.ChangeEvent<HTMLInputElement>;
        onChange(syntheticEvent);
      }
    };

    // Determinar clases de borde según validación
    const getBorderClasses = () => {
      if (validationState === true) {
        return "border-green-500 focus-visible:ring-green-500";
      }
      if (validationState === false) {
        return "border-red-500 focus-visible:ring-red-500";
      }
      return "";
    };

    return (
      <div className="relative">
        <input
          type="text"
          className={cn(
            "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
            getBorderClasses(),
            className
          )}
          ref={ref}
          value={internalValue}
          onChange={handleChange}
          placeholder="12.345.678-5"
          maxLength={12} // XX.XXX.XXX-X
          {...props}
        />
        {validationState === false && (
          <p className="mt-1 text-sm text-red-500">RUT inválido</p>
        )}
      </div>
    );
  }
);

RutInput.displayName = "RutInput";

export { RutInput };
