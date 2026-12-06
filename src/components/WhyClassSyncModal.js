import { React, html } from '../utils/html.js';
import { CheckIcon, XIcon, ZapIcon } from './Icons.js';

const COMPARISONS = [
  {
    tool: 'WhatsApp Class Groups',
    problem: '200+ stickers & "sir syllabus kya hai?" messages bury real deadlines within 20 minutes.',
    solution: 'Zero-chat structured feed. Only subject, exact steps, and live deadline countdowns.',
  },
  {
    tool: 'College ERP / Google Classroom',
    problem: 'Slow logins and 6-click mobile forms mean teachers skip it and drop a hasty text on WhatsApp.',
    solution: '<15-second Teacher/CR post flow with 1-tap templates, Hinglish Voice-to-Notice, and WhatsApp Paste Parser.',
  },
  {
    tool: 'Manual Notion Setups',
    problem: 'Every student has to manually copy dates into Notion tables—and abandons it before mid-sems.',
    solution: 'Single class source of truth published once, with local per-student "Mark as Done" progress.',
  },
];

export function WhyClassSyncModal({ isOpen, onClose }) {
  const dialogRef = React.useRef(null);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  return html`
    <dialog
      ref=${dialogRef}
      onClose=${onClose}
      onClick=${handleBackdropClick}
      aria-labelledby="why-classsync-title"
      className="cs-dialog m-auto w-[calc(100%-2rem)] max-w-2xl rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
    >
      <div className="p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <${ZapIcon} className="h-5 w-5" />
            </div>
            <div>
              <h2 id="why-classsync-title" className="text-lg font-extrabold tracking-tight">
                Why ClassSync?
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Built for Indian college workflows — zero clutter for students, ${'<15s'} for teachers.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick=${onClose}
            aria-label="Close modal"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <${XIcon} className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3">
          ${COMPARISONS.map(
            (item) => html`
              <div
                key=${item.tool}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  vs. ${item.tool}
                </div>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl bg-rose-50/80 p-2.5 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
                    <span className="font-bold block mb-0.5">The Pain:</span>
                    ${item.problem}
                  </div>
                  <div className="rounded-xl bg-emerald-50/80 p-2.5 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                    <span className="font-bold flex items-center gap-1 mb-0.5">
                      <${CheckIcon} className="h-3.5 w-3.5" />
                      ClassSync Fix:
                    </span>
                    ${item.solution}
                  </div>
                </div>
              </div>
            `
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Strict RBAC · Firebase Cloud Sync + Demo Mode · PWA & Android Ready
          </span>
          <button
            type="button"
            onClick=${onClose}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
          >
            Got it
          </button>
        </div>
      </div>
    </dialog>
  `;
}
