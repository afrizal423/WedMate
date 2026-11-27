import { Cloud, Cpu, GitMerge } from 'lucide-react';
import type { InferenceSource, RequestedInferenceMode } from '@/types';
import { useAppStore } from '@/store/app.store';
import { DICTIONARY } from '@/constants/i18n';
import { cn } from '@/utils/cn';

interface InferenceBadgeProps {
  source?: InferenceSource;
  requestedMode?: RequestedInferenceMode;
  durationMs?: number;
  className?: string;
}

export function InferenceBadge({
  source,
  requestedMode,
  durationMs,
  className,
}: InferenceBadgeProps) {
  const language = useAppStore((s) => s.language);
  const labels = DICTIONARY[language].inference;

  const isLocal = source === 'ON_DEVICE';
  const isCloud = source === 'IN_CLOUD';

  const title = isLocal
    ? labels.localTitle
    : isCloud
      ? labels.cloudTitle
      : labels.hybridTitle;

  const desc = isLocal
    ? labels.localDesc
    : isCloud
      ? labels.cloudDesc
      : labels.hybridDesc;

  return (
    <div
      className={cn(
        'inline-flex flex-wrap items-center gap-2 rounded-lg border px-3 py-1.5 text-xs',
        isLocal
          ? 'border-[#66866C]/50 bg-[#66866C]/10 text-[#38332E]'
          : isCloud
            ? 'border-[#B89A63]/60 bg-[#E8DCC8]/50 text-[#38332E]'
            : 'border-[#E9E1D5] bg-[#F8F5EF] text-[#38332E]',
        className
      )}
    >
      {isLocal ? (
        <Cpu className="h-3.5 w-3.5 text-[#46664C]" aria-hidden="true" />
      ) : isCloud ? (
        <Cloud className="h-3.5 w-3.5 text-[#493E33]" aria-hidden="true" />
      ) : (
        <GitMerge className="h-3.5 w-3.5 text-[#493E33]" aria-hidden="true" />
      )}
      <span className="font-semibold tracking-wide">{title}</span>
      <span className="text-[#6B6257]">{desc}</span>
      {requestedMode ? (
        <span className="rounded bg-[#FFFDF9] px-1.5 py-0.5 font-mono text-[11px] text-[#493E33] border border-[#E9E1D5]">
          {requestedMode}
        </span>
      ) : null}
      {typeof durationMs === 'number' ? (
        <span className="text-[#6B6257]">{durationMs} ms</span>
      ) : null}
    </div>
  );
}
