import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUpRight, ArrowDownRight, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

interface SummaryCardProps {
  title: string;
  value: string;
  trend?: number;
  trendLabel?: string;
  icon?: React.ReactNode;
  loading?: boolean;
}

export function SummaryCard({
  title,
  value,
  trend,
  trendLabel,
  icon = <Activity className="h-4 w-4 text-muted-foreground" />,
  loading = false,
}: SummaryCardProps) {
  return (
    <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 shadow-sm transition-all hover:shadow-md hover:border-border">
      <CardContent className="p-6">
        <div className="flex items-center justify-between pb-2">
          <p className="text-sm font-medium text-muted-foreground tracking-tight">
            {title}
          </p>
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
            {icon}
          </div>
        </div>
        <div className="space-y-1 mt-2">
          {loading ? (
            <Skeleton className="h-8 w-32" />
          ) : (
            <p className="text-3xl font-bold tracking-tight text-foreground">
              {value}
            </p>
          )}
          
          {trend !== undefined && (
            <div className="flex items-center gap-1.5 pt-1">
              {loading ? (
                <Skeleton className="h-4 w-24 mt-1" />
              ) : (
                <>
                  <span
                    className={cn(
                      "flex items-center text-xs font-medium px-1.5 py-0.5 rounded-full",
                      trend > 0
                        ? "text-emerald-700 bg-emerald-500/10 dark:text-emerald-400"
                        : "text-rose-700 bg-rose-500/10 dark:text-rose-400"
                    )}
                  >
                    {trend > 0 ? (
                      <ArrowUpRight className="h-3 w-3 mr-0.5" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3 mr-0.5" />
                    )}
                    {Math.abs(trend)}%
                  </span>
                  {trendLabel && (
                    <span className="text-xs text-muted-foreground">
                      {trendLabel}
                    </span>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
