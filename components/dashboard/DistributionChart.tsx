import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info, BarChart3 } from "lucide-react";

interface DistributionItem {
  label: string;
  value: number;
  color: string;
}

interface DistributionChartProps {
  title: string;
  description: string;
  data: DistributionItem[];
  total: number;
  tooltipContent?: string;
}

export function DistributionChart({ title, description, data, total, tooltipContent }: DistributionChartProps) {
  return (
    <Card className="transition-smooth hover:shadow-md">
      <CardHeader>
        <div className="flex items-center gap-2">
          <CardTitle>{title}</CardTitle>
          {tooltipContent && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p className="text-white">{tooltipContent}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.map((item, index) => {
            const percentage = total > 0 ? (item.value / total) * 100 : 0;
            return (
              <div
                key={item.label}
                className="space-y-2 animate-fade-in-up"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{item.label}</span>
                  <span className="text-muted-foreground">
                    {item.value} ({percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full transition-all duration-1000 ease-out"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: item.color,
                      transitionDelay: `${index * 80}ms`,
                    }}
                  />
                </div>
              </div>
            );
          })}
          {total === 0 && (
            <div className="flex flex-col items-center justify-center py-8 space-y-3">
              <div className="rounded-full bg-gray-100 p-3">
                <BarChart3 className="h-6 w-6 text-gray-400" />
              </div>
              <div className="text-center space-y-1">
                <p className="text-sm font-medium text-gray-900">No hay datos disponibles</p>
                <p className="text-xs text-muted-foreground max-w-[250px]">
                  Los datos aparecerán aquí cuando registres procedimientos
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
