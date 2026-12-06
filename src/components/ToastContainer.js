import { html } from '../utils/html.js';
import { CheckIcon, XIcon } from './Icons.js';

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return html`
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2 pointer-events-none"
    >
      ${toasts.map((toast) => {
        const toneClass =
          toast.tone === 'error'
            ? 'border-rose-500 bg-rose-950 text-white'
            : toast.tone === 'success'
              ? 'border-emerald-500 bg-slate-900 text-white dark:bg-emerald-950'
              : 'border-slate-700 bg-slate-900 text-white';

        return html`
          <div
            key=${toast.id}
            role=${toast.tone === 'error' ? 'alert' : 'status'}
            className=${`cs-toast-in pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-xl ${toneClass}`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                <${CheckIcon} className="h-3.5 w-3.5" />
              </span>
              <span className="leading-snug">${toast.message}</span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              ${toast.actionLabel &&
              html`
                <button
                  type="button"
                  onClick=${() => {
                    toast.onAction?.();
                    onDismiss(toast.id);
                  }}
                  className="rounded-lg bg-brand-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-brand-500"
                >
                  ${toast.actionLabel}
                </button>
              `}
              <button
                type="button"
                onClick=${() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <${XIcon} className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        `;
      })}
    </div>
  `;
}
