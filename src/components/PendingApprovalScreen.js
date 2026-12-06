import { html } from '../utils/html.js';
import { ClockIcon, LockIcon, LogOutIcon, UserXIcon } from './Icons.js';

export function PendingApprovalScreen({
  session,
  classroom,
  membership,
  onLeaveOrSignOut,
}) {
  const isRejected = membership?.status === 'rejected';

  return html`
    <div className="mx-auto max-w-lg cs-animate-in">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div
          className=${`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
            isRejected
              ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400'
              : 'bg-amber-100 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400'
          }`}
        >
          ${isRejected
            ? html`<${UserXIcon} className="h-7 w-7" />`
            : html`<${ClockIcon} className="h-7 w-7" />`}
        </div>

        <div>
          <span
            className=${`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wider ${
              isRejected
                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                : 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
            }`}
          >
            <${LockIcon} className="h-3.5 w-3.5" />
            <span>${isRejected ? 'Request Declined' : 'Pending Professor Approval'}</span>
          </span>

          <h1 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            ${isRejected
              ? 'Join Request Was Declined'
              : 'Waiting for Classroom Verification'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            ${isRejected
              ? 'The classroom Professor declined this request. Verify your Roll Number and Class Code before re-applying.'
              : 'You cannot view class deadlines, timetable, or subjects until your Professor approves your Roll Number.'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-xs space-y-2 dark:border-slate-800 dark:bg-slate-800/60">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Student</span>
            <span className="font-bold text-slate-900 dark:text-white">
              ${membership?.name || session?.name} (${membership?.rollNumber || session?.rollNumber})
            </span>
          </div>
          ${classroom &&
          html`
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400">Classroom</span>
              <span className="font-bold text-slate-900 dark:text-white text-right">
                ${classroom.department} · ${classroom.semester} · ${classroom.section}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400">Class Code</span>
              <span className="font-mono font-extrabold text-brand-600 dark:text-brand-400">
                ${classroom.classCode}
              </span>
            </div>
          `}
        </div>

        ${!isRejected &&
        html`
          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Listening for live approval — this screen unlocks automatically</span>
          </div>
        `}

        <button
          type="button"
          onClick=${onLeaveOrSignOut}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <${LogOutIcon} className="h-4 w-4" />
          <span>Sign Out / Try Another Class Code</span>
        </button>
      </section>
    </div>
  `;
}
