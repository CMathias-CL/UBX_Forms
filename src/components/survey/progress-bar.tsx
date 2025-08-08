import { Progress } from "@/components/ui/progress";

interface ProgressBarProps {
  current: number;
  total: number;
}

export function ProgressBar({ current, total }: ProgressBarProps) {
  const progressPercentage = total > 0 ? ((current + 1) / total) * 100 : 0;

  return (
    <div className="w-full flex items-center gap-4">
      <Progress value={progressPercentage} className="h-2" />
      <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
        {current + 1} / {total}
      </span>
    </div>
  );
}
