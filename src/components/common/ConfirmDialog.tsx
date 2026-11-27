import { useEffect } from 'react';
import { X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#38332E]/40 p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <h2
            id="confirm-dialog-title"
            className="font-serif text-2xl font-semibold text-[#38332E]"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#6B6257] hover:bg-[#F8F5EF]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[#6B6257]">{description}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="min-h-[44px] rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-4 py-2 text-sm font-medium text-[#38332E] hover:bg-[#F8F5EF]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={
              destructive
                ? 'min-h-[44px] rounded-lg bg-[#9B433D] px-4 py-2 text-sm font-medium text-[#FFFDF9] hover:bg-[#823631]'
                : 'min-h-[44px] rounded-lg bg-[#493E33] px-4 py-2 text-sm font-medium text-[#FFFDF9] hover:bg-[#38332E]'
            }
          >
            {busy ? 'Working...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
