/**
 * ComplicationBadge Components
 *
 * Badge components for displaying complication information:
 * - GradeBadge: Shows Clavien-Dindo grade with color coding
 * - TimingBadge: Shows timing category with distinctive colors
 * - StatusBadge: Shows resolved/active status
 */

import { Badge } from "@/components/ui/badge";
import {
  getClavienDindoColor,
  CLAVIEN_DINDO_INFO,
  TIMING_CATEGORY_LABELS,
  type ClavienDindoGrade
} from "@/lib/constants/clavien-dindo";
import type { TimingCategory } from "@/types/complication";
import { cn } from "@/lib/utils";

interface GradeBadgeProps {
  grade: ClavienDindoGrade;
  showLabel?: boolean;
}

export function GradeBadge({ grade, showLabel = true }: GradeBadgeProps) {
  const info = CLAVIEN_DINDO_INFO[grade];
  const color = getClavienDindoColor(grade);

  const colorClasses: Record<string, string> = {
    green: "bg-green-100 text-green-800 border-green-300",
    yellow: "bg-yellow-100 text-yellow-800 border-yellow-300",
    orange: "bg-orange-100 text-orange-800 border-orange-300",
    red: "bg-red-100 text-red-800 border-red-300",
    black: "bg-gray-900 text-white border-gray-900",
    gray: "bg-gray-100 text-gray-800 border-gray-300"
  };

  return (
    <Badge
      className={cn("font-semibold", colorClasses[color])}
      title={info?.description}
    >
      {showLabel ? info?.label : grade}
    </Badge>
  );
}

interface TimingBadgeProps {
  timing: TimingCategory;
}

export function TimingBadge({ timing }: TimingBadgeProps) {
  const label = TIMING_CATEGORY_LABELS[timing] || timing;

  const colorClasses: Record<string, string> = {
    intraoperative: "bg-purple-100 text-purple-800 border-purple-300",
    immediate_postop: "bg-blue-100 text-blue-800 border-blue-300",
    "30day_followup": "bg-indigo-100 text-indigo-800 border-indigo-300"
  };

  const icons: Record<string, string> = {
    intraoperative: "⚡",
    immediate_postop: "🏥",
    "30day_followup": "📅"
  };

  return (
    <Badge
      className={cn(colorClasses[timing] || "bg-gray-100 text-gray-800")}
      title={`Momento: ${label}`}
    >
      <span className="mr-1">{icons[timing]}</span>
      {label}
    </Badge>
  );
}

interface StatusBadgeProps {
  isResolved: boolean;
  durationDays?: number | null;
}

export function StatusBadge({ isResolved, durationDays }: StatusBadgeProps) {
  const label = isResolved ? "Resuelta" : "Activa";
  const colorClass = isResolved
    ? "bg-green-100 text-green-800 border-green-300"
    : "bg-red-100 text-red-800 border-red-300";

  const tooltipText = isResolved
    ? durationDays !== null && durationDays !== undefined
      ? `Resuelta en ${durationDays} días`
      : "Resuelta"
    : "Complicación activa";

  return (
    <Badge className={cn("font-medium", colorClass)} title={tooltipText}>
      {label}
      {isResolved && durationDays !== null && durationDays !== undefined && (
        <span className="ml-1 text-xs">({durationDays}d)</span>
      )}
    </Badge>
  );
}
