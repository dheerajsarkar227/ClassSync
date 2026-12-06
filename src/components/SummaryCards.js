import { html } from '../utils/html.js';
import { getCountdownInfo } from '../utils/dateUtils.js';
import { CheckCircleIcon, FlameIcon, FlaskIcon } from './Icons.js';

export function SummaryCards({
  tasks,
  completedSet,
  nowMs,
  onQuickFilter,
}) {
  const pendingTasks = tasks.filter((t) => !completedSet.has(t.id));

  const urgentTasks = pendingTasks
    .map((task) => ({
      task,
      countdown: getCountdownInfo(task.dueAt, nowMs),
    }))
    .filter((item) => item.countdown.isUrgent48h)
    .sort((a, b) => a.countdown.diffMs - b.countdown.diffMs);

  const pendingLabManuals = pendingTasks.filter((t) => t.type === 'lab-manual');
  const completedCount = tasks.filter((t) => completedSet.has(t.id)).length;
  const totalCount = tasks.length;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const nextUrgent = urgentTasks[0];

  return html`
    <section aria-label="Deadline summary" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <!-- 1. Urgent Deadlines (<= 48 hours) -->
      <button
        type="button"
        onClick=${() => onQuickFilter({ type: 'all', urgentOnly: true })}
        className="group text-left rounded-2xl border border-rose-200/90 bg-white p-4 shadow-sm hover:border-rose-300 hover:shadow-md dark:border-rose-900/60 dark:bg-slate-900/90 dark:hover:border-rose-700 transition-all"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Urgent Deadlines (≤48h)
            </p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white tabular-nums">
                ${urgentTasks.length}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                ${urgentTasks.length === 1 ? 'task due soon' : 'tasks due soon'}
              </span>
            </div>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400">
            <${FlameIcon} className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 min-w-0">
          ${nextUrgent
            ? html`
                <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg bg-rose-600 px-2.5 py-1 font-mono text-xs font-bold text-white tabular-nums shadow-sm">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white animate-pulse"></span>
                  <span>${nextUrgent.countdown.badgeText}</span>
                </span>
                <span className="min-w-0 flex-1 truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                  ${nextUrgent.task.title}
                </span>
              `
            : html`
                <span className="inline-flex items-center rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  No 48h crunch right now
                </span>
              `}
        </div>
      </button>

      <!-- 2. Pending Lab Manuals -->
      <button
        type="button"
        onClick=${() => onQuickFilter({ type: 'lab-manual', urgentOnly: false })}
        className="group text-left rounded-2xl border border-amber-200/90 bg-white p-4 shadow-sm hover:border-amber-300 hover:shadow-md dark:border-amber-900/60 dark:bg-slate-900/90 dark:hover:border-amber-700 transition-all"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Pending Lab Manuals
            </p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white tabular-nums">
                ${pendingLabManuals.length}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                awaiting sign-off
              </span>
            </div>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
            <${FlaskIcon} className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400 group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
          Tap to filter Lab Manuals →
        </p>
      </button>

      <!-- 3. Completed Tasks (Personal Local Tracker) -->
      <div className="rounded-2xl border border-emerald-200/90 bg-white p-4 shadow-sm dark:border-emerald-900/60 dark:bg-slate-900/90">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Completed Tasks
            </p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white tabular-nums">
                ${completedCount}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                of ${totalCount} total (${completionPct}%)
              </span>
            </div>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
            <${CheckCircleIcon} className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-3">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style=${{ width: `${completionPct}%` }}
            ></div>
          </div>
        </div>
      </div>
    </section>
  `;
}
