import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

interface LoadingStateProps {
  message?: string;
  className?: string;
}

export function LoadingState({
  message = 'Loading...',
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex items-center justify-center gap-2.5 rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] px-6 py-10 text-sm text-[#6B6257]',
        className
      )}
    >
      <Loader2 className="h-4 w-4 animate-spin text-[#493E33]" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
