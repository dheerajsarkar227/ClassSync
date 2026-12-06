import { html } from '../utils/html.js';
import { TASK_TYPES, getAccentClasses } from '../data/seedData.js';
import { formatExactDueDate, getCountdownInfo } from '../utils/dateUtils.js';
import { CheckIcon, ClockIcon, LinkIcon, TrashIcon } from './Icons.js';

export function TaskCard({
  task,
  subjects = [],
  isDone,
  nowMs,
  onToggleDone,
  onDeleteTask,
  canDelete = false,
  showPersonalToggle = true,
}) {
  const subject = subjects.find((s) => s.id === task.subjectId) || {
    name: 'General',
    code: 'CLS',
    ...getAccentClasses('blue'),
  };
  const taskType = TASK_TYPES.find((t) => t.id === task.type) || TASK_TYPES[0];
  const countdown = getCountdownInfo(task.dueAt, nowMs);

  const urgencyBadgeClass = countdown.isOverdue
    ? 'bg-rose-600 text-white'
    : countdown.isUrgent48h
      ? 'bg-rose-100 text-rose-800 ring-1 ring-inset ring-rose-300 dark:bg-rose-950/80 dark:text-rose-200 dark:ring-rose-800'
      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';

  return html`
    <article
      className=${`cs-animate-in relative rounded-2xl border p-4 sm:p-5 transition-all ${
        isDone
          ? 'border-emerald-200/80 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/15'
          : countdown.isUrgent48h
            ? 'border-rose-200 bg-white shadow-sm dark:border-rose-900/60 dark:bg-slate-900'
            : 'border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900'
      }`}
    >
      <!-- Top Badges Row -->
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className=${`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${subject.badgeClass}`}
          >
            <span className=${`h-2 w-2 rounded-full ${subject.dotClass}`}></span>
            <span>${subject.name}</span>
            <span className="opacity-70 font-mono text-[11px]">${subject.code}</span>
          </span>

          <span
            className=${`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-bold ${taskType.badgeClass}`}
          >
            ${taskType.label}
          </span>
        </div>

        <div className="flex items-center gap-2">
          ${!isDone
            ? html`
                <span
                  className=${`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-xs font-bold tabular-nums ${urgencyBadgeClass}`}
                >
                  <${ClockIcon} className="h-3.5 w-3.5" />
                  <span>${countdown.badgeText}</span>
                </span>
              `
            : html`
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white">
                  <${CheckIcon} className="h-3.5 w-3.5" />
                  <span>Done</span>
                </span>
              `}

          ${canDelete &&
          html`
            <button
              type="button"
              onClick=${() => onDeleteTask(task.id)}
              title="Delete notice"
              aria-label="Delete notice"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 transition-colors"
            >
              <${TrashIcon} className="h-4 w-4" />
            </button>
          `}
        </div>
      </div>

      <!-- Title -->
      <h3
        className=${`mt-3 text-base sm:text-lg font-extrabold tracking-tight ${
          isDone
            ? 'line-through text-slate-500 dark:text-slate-400'
            : 'text-slate-900 dark:text-white'
        }`}
      >
        ${task.title}
      </h3>

      <!-- Exact "What to Do" Bullet Points (max 3) -->
      <div className="mt-3 rounded-xl bg-slate-50/90 p-3 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
          What to Do
        </p>
        <ul className="space-y-1.5">
          ${(task.steps || []).slice(0, 3).map(
            (step, idx) => html`
              <li
                key=${idx}
                className=${`flex items-start gap-2.5 text-sm leading-snug ${
                  isDone
                    ? 'text-slate-400 dark:text-slate-500'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[10px] font-extrabold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                  ${idx + 1}
                </span>
                <span>${step}</span>
              </li>
            `
          )}
        </ul>
      </div>

      <!-- Footer -->
      <div className="mt-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-slate-100 pt-3 dark:border-slate-800/80">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <div className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
            <${ClockIcon} className="h-3.5 w-3.5 text-slate-400" />
            <span>Due: ${formatExactDueDate(task.dueAt)}</span>
          </div>

          ${task.postedBy &&
          html`
            <span className="text-slate-500 dark:text-slate-400">
              By ${task.postedBy}
            </span>
          `}

          ${task.attachmentUrl &&
          html`
            <a
              href=${task.attachmentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:text-brand-700 underline decoration-brand-300 underline-offset-2 dark:text-brand-400 dark:hover:text-brand-300"
            >
              <${LinkIcon} className="h-3.5 w-3.5" />
              <span>${task.attachmentLabel || 'Attachment'}</span>
            </a>
          `}
        </div>

        ${showPersonalToggle &&
        html`
          <label
            className=${`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold select-none transition-all ${
              isDone
                ? 'border-emerald-500 bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
                : 'border-slate-300 bg-white text-slate-800 hover:border-brand-500 hover:bg-brand-50/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-brand-500'
            }`}
          >
            <input
              type="checkbox"
              checked=${isDone}
              onChange=${(e) => onToggleDone(task.id, e.target.checked)}
              className="sr-only"
            />
            <span
              className=${`flex h-4 w-4 items-center justify-center rounded border ${
                isDone
                  ? 'border-white bg-white text-emerald-600'
                  : 'border-slate-400 dark:border-slate-500'
              }`}
            >
              ${isDone && html`<${CheckIcon} className="h-3 w-3 stroke-[3]" />`}
            </span>
            <span>${isDone ? 'Marked Done (Personal)' : 'Mark as Done'}</span>
          </label>
        `}
      </div>
    </article>
  `;
}
