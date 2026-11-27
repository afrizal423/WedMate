import { AlertCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface ErrorStateProps {
  title?: string;
  message: string;
  action?: ReactNode;
  className?: string;
}

export function ErrorState({
  title = 'Unable to complete request',
  message,
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'rounded-xl border border-[#B85F58]/50 bg-[#FFFDF9] p-5 text-[#38332E]',
        className
      )}
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#9B433D]" aria-hidden="true" />
        <div className="flex-1 space-y-1">
          <h2 className="text-sm font-semibold text-[#9B433D]">{title}</h2>
          <p className="text-sm text-[#38332E]">{message}</p>
          {action ? <div className="pt-2">{action}</div> : null}
        </div>
      </div>
    </div>
  );
}
