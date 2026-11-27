import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface StatCardProps {
  label: string;
  value: string;
  helper?: string;
  icon?: ReactNode;
  tone?: 'default' | 'success' | 'warning' | 'error';
  className?: string;
}

const toneBorder: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'border-[#E9E1D5]',
  success: 'border-[#66866C]/50',
  warning: 'border-[#C4934F]/60',
  error: 'border-[#B85F58]/60',
};

export function StatCard({
  label,
  value,
  helper,
  icon,
  tone = 'default',
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border bg-[#FFFDF9] p-5 transition-colors',
        toneBorder[tone],
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#6B6257]">
          {label}
        </span>
        {icon ? (
          <span className="text-[#493E33]" aria-hidden="true">
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-2 font-serif text-2xl font-semibold text-[#38332E] sm:text-3xl">
        {value}
      </p>
      {helper ? <p className="mt-1.5 text-xs text-[#6B6257]">{helper}</p> : null}
    </div>
  );
}
