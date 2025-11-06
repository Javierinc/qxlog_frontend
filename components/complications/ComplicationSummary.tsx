/**
 * ComplicationSummary Component
 *
 * Displays statistical summary of complications for a procedure
 */

import { GradeBadge, TimingBadge } from "./ComplicationBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ComplicationsSummary } from "@/types/complication";
import { CLAVIEN_DINDO_INFO, TIMING_CATEGORY_LABELS } from "@/lib/constants/clavien-dindo";
import { AlertCircle, CheckCircle, Activity } from "lucide-react";

interface ComplicationSummaryProps {
  summary: ComplicationsSummary;
}

export function ComplicationSummary({ summary }: ComplicationSummaryProps) {
  const hasComplications = summary.total_count > 0;

  return (
    <div className="space-y-4">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Complicaciones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <Activity className="h-4 w-4 text-muted-foreground mr-2" />
              <span className="text-2xl font-bold">{summary.total_count}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Resueltas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
              <span className="text-2xl font-bold text-green-600">
                {summary.resolved_count}
              </span>
              {summary.total_count > 0 && (
                <span className="ml-2 text-sm text-muted-foreground">
                  ({Math.round((summary.resolved_count / summary.total_count) * 100)}%)
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Activas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <AlertCircle className="h-4 w-4 text-red-600 mr-2" />
              <span className="text-2xl font-bold text-red-600">
                {summary.active_count}
              </span>
              {summary.total_count > 0 && (
                <span className="ml-2 text-sm text-muted-foreground">
                  ({Math.round((summary.active_count / summary.total_count) * 100)}%)
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Highest Grade */}
      {hasComplications && summary.highest_grade && (
        <Card className="border-2 border-orange-200 bg-orange-50/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Grado Más Severo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <GradeBadge grade={summary.highest_grade} />
              <span className="text-sm text-muted-foreground">
                {CLAVIEN_DINDO_INFO[summary.highest_grade]?.description}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Distribution by Grade */}
      {hasComplications && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Distribución por Grado Clavien-Dindo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(summary.by_grade).map(([grade, count]) => {
                if (count === 0) return null;

                const percentage = summary.total_count > 0
                  ? Math.round((count / summary.total_count) * 100)
                  : 0;

                return (
                  <div key={grade} className="flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-1">
                      <GradeBadge grade={grade as any} />
                      <div className="flex-1">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="ml-3 text-right min-w-[80px]">
                      <span className="font-semibold">{count}</span>
                      <span className="text-sm text-muted-foreground ml-1">
                        ({percentage}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Distribution by Timing */}
      {hasComplications && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Distribución por Momento</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(summary.by_timing).map(([timing, count]) => {
                if (count === 0) return null;

                const percentage = summary.total_count > 0
                  ? Math.round((count / summary.total_count) * 100)
                  : 0;

                return (
                  <div key={timing} className="flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-1">
                      <TimingBadge timing={timing as any} />
                      <div className="flex-1">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-purple-600 h-2 rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="ml-3 text-right min-w-[80px]">
                      <span className="font-semibold">{count}</span>
                      <span className="text-sm text-muted-foreground ml-1">
                        ({percentage}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!hasComplications && (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center text-muted-foreground">
            <CheckCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p className="font-medium">Sin complicaciones registradas</p>
            <p className="text-sm mt-1">
              Este procedimiento no tiene complicaciones documentadas
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
