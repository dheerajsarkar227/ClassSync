import { html } from '../utils/html.js';

const TYPE_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'assignment', label: 'Assignments' },
  { id: 'lab-manual', label: 'Lab Manuals' },
  { id: 'practical', label: 'Practicals' },
];

export function FilterBar({
  subjects = [],
  typeFilter,
  onTypeChange,
  subjectFilter,
  onSubjectChange,
  urgentOnly,
  onUrgentOnlyChange,
  hideCompleted,
  onHideCompletedChange,
}) {
  return html`
    <section
      aria-label="Filter tasks"
      className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 space-y-3"
    >
      <!-- Row 1: Category Filter Chips + Toggles -->
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          ${TYPE_FILTERS.map((f) => {
            const active = typeFilter === f.id && !urgentOnly;
            return html`
              <button
                key=${f.id}
                type="button"
                onClick=${() => {
                  onUrgentOnlyChange(false);
                  onTypeChange(f.id);
                }}
                aria-pressed=${active}
                className=${`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                ${f.label}
              </button>
            `;
          })}

          <button
            type="button"
            onClick=${() => onUrgentOnlyChange(!urgentOnly)}
            aria-pressed=${urgentOnly}
            className=${`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
              urgentOnly
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-950'
            }`}
          >
            Due ≤48h
          </button>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 select-none">
          <input
            type="checkbox"
            checked=${hideCompleted}
            onChange=${(e) => onHideCompletedChange(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-800"
          />
          <span>Hide done</span>
        </label>
      </div>

      <!-- Row 2: Dynamic Subject Filter Chips -->
      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800/80">
        <span className="shrink-0 pr-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Subject:
        </span>
        <button
          type="button"
          onClick=${() => onSubjectChange('all')}
          className=${`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            subjectFilter === 'all'
              ? 'bg-brand-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
          }`}
        >
          All Subjects
        </button>

        ${subjects.map((subj) => {
          const active = subjectFilter === subj.id;
          return html`
            <button
              key=${subj.id}
              type="button"
              onClick=${() => onSubjectChange(active ? 'all' : subj.id)}
              className=${`shrink-0 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              <span className=${`h-2 w-2 rounded-full ${active ? 'bg-white' : subj.dotClass}`}></span>
              <span>${subj.shortName || subj.name}</span>
            </button>
          `;
        })}
      </div>
    </section>
  `;
}
