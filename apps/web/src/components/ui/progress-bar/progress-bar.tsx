import { cn } from '@/lib/cn';

interface ProgressBarProps {
  value: number;
  className?: string;
}

export function ProgressBar({ value, className }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const isOverLimit = value > 100;

  return (
    <div
      className={cn(
        'h-3 w-full overflow-hidden rounded-full bg-slate-100',
        className,
      )}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          'h-full rounded-full transition-all duration-300',
          isOverLimit ? 'bg-red-500' : 'bg-emerald-500',
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
