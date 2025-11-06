/**
 * Wizard Step Indicator Component
 *
 * Visual progress indicator for multi-step wizards
 * Shows progress bar, step icons, and completion states
 */

import { LucideIcon, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// ============================================================================
// TYPES
// ============================================================================

export interface WizardStep {
  id: number;
  key: string;
  label: string;
  icon: LucideIcon;
  description: string;
  fields?: string[];
  autoFilled?: boolean;
}

interface WizardStepIndicatorProps {
  steps: WizardStep[];
  currentStep: number;
  completedSteps: number[];
}

// ============================================================================
// COMPONENT
// ============================================================================

export function WizardStepIndicator({
  steps,
  currentStep,
  completedSteps,
}: WizardStepIndicatorProps) {
  // Calculate progress percentage
  const progressPercentage = Math.round((completedSteps.length / steps.length) * 100);

  return (
    <div className="mb-8">
      {/* Progress Header */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-600">
          Paso {currentStep} de {steps.length}
        </span>
        <span className="text-sm font-semibold text-blue-600">
          {progressPercentage}% completado
        </span>
      </div>

      {/* Progress Bar */}
      <div className="h-2 bg-gray-200 rounded-full mb-6">
        <div
          className="h-full bg-blue-600 rounded-full transition-all duration-300"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      {/* Step Icons - Desktop */}
      <div className="hidden md:flex items-start justify-between gap-2">
        {steps.map((step) => {
          const isCompleted = completedSteps.includes(step.id);
          const isCurrent = currentStep === step.id;
          const isPending = !isCompleted && !isCurrent;

          return (
            <div
              key={step.id}
              className="flex flex-col items-center flex-1 min-w-0"
            >
              {/* Icon Circle */}
              <div
                className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-colors",
                  isCompleted && "bg-green-100 text-green-600",
                  isCurrent && "bg-blue-100 text-blue-600",
                  isPending && "bg-gray-100 text-gray-400"
                )}
              >
                {isCompleted ? (
                  <CheckCircle className="h-6 w-6" />
                ) : (
                  <step.icon className="h-6 w-6" />
                )}
              </div>

              {/* Label */}
              <span
                className={cn(
                  "text-xs text-center leading-tight",
                  isCurrent && "font-semibold text-blue-600",
                  isCompleted && "text-gray-700",
                  isPending && "text-gray-500"
                )}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Step Icons - Mobile (Current step only) */}
      <div className="md:hidden flex items-center justify-center">
        {steps.map((step) => {
          if (step.id !== currentStep) return null;

          return (
            <div key={step.id} className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-3">
                <step.icon className="h-8 w-8" />
              </div>
              <span className="text-sm font-semibold text-blue-600 text-center">
                {step.label}
              </span>
              <span className="text-xs text-gray-500 text-center mt-1">
                {step.description}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
