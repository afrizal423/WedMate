import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E9E1D5] bg-[#FFFDF9] px-6 py-10 text-center',
        className
      )}
    >
      {icon ? (
        <div
          className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#F8F5EF] text-[#493E33]"
          aria-hidden="true"
        >
          {icon}
        </div>
      ) : null}
      <h2 className="font-serif text-xl font-semibold text-[#38332E]">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm text-[#6B6257]">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
