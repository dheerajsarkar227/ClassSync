import { React, html } from '../utils/html.js';
import { WEEKDAYS, getAccentClasses } from '../data/seedData.js';
import { getCountdownInfo } from '../utils/dateUtils.js';
import { SummaryCards } from './SummaryCards.js';
import { FilterBar } from './FilterBar.js';
import { TaskCard } from './TaskCard.js';
import { CalendarIcon, CheckCircleIcon, PlusIcon } from './Icons.js';

function getTodayWeekdayId() {
  const map = ['mon', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return map[new Date().getDay()] || 'mon';
}

export function StudentDashboard({
  view = 'deadlines', // 'deadlines' | 'timetable' | 'attendance'
  classroom,
  session,
  effectiveRole, // 'student' | 'cr' | 'professor'
  tasks = [],
  personal,
  nowMs,
  typeFilter,
  onTypeChange,
  subjectFilter,
  onSubjectChange,
  urgentOnly,
  onUrgentOnlyChange,
  hideCompleted,
  onHideCompletedChange,
  onToggleDone,
  onUpdateAttendance,
  onDeleteTask,
}) {
  const subjects = classroom?.subjects || [];
  const completedIds = personal?.completedTaskIds || [];
  const attendanceMap = personal?.attendanceBySubject || {};
  const completedSet = new Set(completedIds);

  const [selectedDay, setSelectedDay] = React.useState(getTodayWeekdayId);

  const canDeleteTask = (task) => {
    if (effectiveRole === 'professor') return true;
    if (effectiveRole === 'cr' && task.postedByUid === session?.uid) return true;
    return false;
  };

  if (view === 'timetable') {
    const timetable = classroom?.timetable || {};
    const daySlots = timetable[selectedDay] || [];

    return html`
      <div className="space-y-4 cs-animate-in">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <${CalendarIcon} className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                <span>Class Timetable</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ${classroom?.department} · ${classroom?.semester} · ${classroom?.section}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            ${WEEKDAYS.map(
              (day) => html`
                <button
                  key=${day.id}
                  type="button"
                  onClick=${() => setSelectedDay(day.id)}
                  className=${`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                    selectedDay === day.id
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  ${day.full}
                </button>
              `
            )}
          </div>

          ${daySlots.length > 0
            ? html`
                <div className="space-y-2.5">
                  ${daySlots.map((slot) => {
                    const subj = subjects.find((s) => s.id === slot.subjectId) || {
                      name: 'Class Session',
                      code: '',
                      facultyName: '',
                      ...getAccentClasses('blue'),
                    };
                    return html`
                      <div
                        key=${slot.id}
                        className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
                      >
                        <div className="flex items-start gap-3">
                          <span className="rounded-lg bg-white px-2.5 py-1.5 font-mono text-xs font-extrabold text-slate-800 border border-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700 shrink-0">
                            ${slot.time}
                          </span>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className=${`h-2.5 w-2.5 rounded-full ${subj.dotClass}`}></span>
                              <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                                ${subj.name}
                              </span>
                              ${subj.code &&
                              html`
                                <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                                  ${subj.code}
                                </span>
                              `}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                              ${subj.facultyName ? `Faculty: ${subj.facultyName} · ` : ''}Room: ${slot.room || 'TBA'}
                            </p>
                          </div>
                        </div>

                        <span className="self-start sm:self-center rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                          ${slot.kind || 'Lecture'}
                        </span>
                      </div>
                    `;
                  })}
                </div>
              `
            : html`
                <p className="rounded-xl bg-slate-50 p-6 text-center text-sm font-medium text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
                  No classes scheduled for this day.
                </p>
              `}
        </section>
      </div>
    `;
  }

  if (view === 'attendance') {
    return html`
      <div className="space-y-4 cs-animate-in">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <${CheckCircleIcon} className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>Personal Attendance Tracker</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Private to your account · Tracks 75% eligibility across your semester subjects
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            ${subjects.map((subj) => {
              const record = attendanceMap[subj.id] || { attended: 0, total: 0 };
              const pct = record.total > 0 ? Math.round((record.attended / record.total) * 100) : 100;
              const isSafe = pct >= 75;
              const classesNeeded =
                record.total > 0 && !isSafe
                  ? Math.max(0, Math.ceil((0.75 * record.total - record.attended) / 0.25))
                  : 0;

              return html`
                <div
                  key=${subj.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className=${`h-2.5 w-2.5 shrink-0 rounded-full ${subj.dotClass}`}></span>
                        <h3 className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                          ${subj.name}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        ${subj.code}${subj.facultyName ? ` · ${subj.facultyName}` : ''}
                      </p>
                    </div>

                    <span
                      className=${`shrink-0 rounded-lg px-2.5 py-1 font-mono text-xs font-extrabold tabular-nums ${
                        record.total === 0
                          ? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                          : isSafe
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                      }`}
                    >
                      ${record.total === 0 ? '—' : `${pct}%`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                      Attended: ${record.attended} / ${record.total}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      ${record.total === 0
                        ? 'No classes logged yet'
                        : isSafe
                          ? 'Above 75% safe zone'
                          : `Attend next ${classesNeeded} to reach 75%`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick=${() => onUpdateAttendance(subj.id, 1, 1)}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <${PlusIcon} className="h-3.5 w-3.5" />
                      <span>Present</span>
                    </button>
                    <button
                      type="button"
                      onClick=${() => onUpdateAttendance(subj.id, 0, 1)}
                      className="flex-1 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:bg-slate-900 dark:text-rose-400"
                    >
                      + Absent
                    </button>
                    ${record.total > 0 &&
                    html`
                      <button
                        type="button"
                        onClick=${() =>
                          onUpdateAttendance(subj.id, record.attended > 0 ? -1 : 0, -1)
                        }
                        title="Undo last class"
                        className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      >
                        -1
                      </button>
                    `}
                  </div>
                </div>
              `;
            })}
          </div>
        </section>
      </div>
    `;
  }

  // Default: Deadlines View
  const filteredTasks = tasks.filter((task) => {
    const isDone = completedSet.has(task.id);
    if (hideCompleted && isDone) return false;
    if (subjectFilter !== 'all' && task.subjectId !== subjectFilter) return false;
    if (urgentOnly) {
      if (isDone) return false;
      const { isUrgent48h } = getCountdownInfo(task.dueAt, nowMs);
      if (!isUrgent48h) return false;
    } else if (typeFilter !== 'all' && task.type !== typeFilter) {
      return false;
    }
    return true;
  });

  const orderedTasks = [...filteredTasks].sort((a, b) => {
    const aDone = completedSet.has(a.id) ? 1 : 0;
    const bDone = completedSet.has(b.id) ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
  });

  const handleQuickFilter = ({ type, urgentOnly: nextUrgent }) => {
    onTypeChange(type);
    onUrgentOnlyChange(Boolean(nextUrgent));
  };

  return html`
    <div className="space-y-5">
      <${SummaryCards}
        tasks=${tasks}
        completedSet=${completedSet}
        nowMs=${nowMs}
        onQuickFilter=${handleQuickFilter}
      />

      <${FilterBar}
        subjects=${subjects}
        typeFilter=${typeFilter}
        onTypeChange=${onTypeChange}
        subjectFilter=${subjectFilter}
        onSubjectChange=${onSubjectChange}
        urgentOnly=${urgentOnly}
        onUrgentOnlyChange=${onUrgentOnlyChange}
        hideCompleted=${hideCompleted}
        onHideCompletedChange=${onHideCompletedChange}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          <h2 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
            Actionable Deadlines
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Personal progress for <span className="font-semibold text-slate-700 dark:text-slate-300">${session?.name}</span>${session?.rollNumber ? ` (${session.rollNumber})` : ''} · Private to your account
          </p>
        </div>
      </div>

      ${orderedTasks.length > 0
        ? html`
            <div className="grid grid-cols-1 gap-3.5">
              ${orderedTasks.map(
                (task) => html`
                  <${TaskCard}
                    key=${task.id}
                    task=${task}
                    subjects=${subjects}
                    isDone=${completedSet.has(task.id)}
                    nowMs=${nowMs}
                    onToggleDone=${onToggleDone}
                    onDeleteTask=${onDeleteTask}
                    canDelete=${canDeleteTask(task)}
                    showPersonalToggle=${effectiveRole !== 'professor'}
                  />
                `
              )}
            </div>
          `
        : html`
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900/60">
              <p className="text-base font-bold text-slate-800 dark:text-slate-200">
                No tasks match this filter
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Try clearing filters to view all active classroom deadlines.
              </p>
              <button
                type="button"
                onClick=${() => {
                  onTypeChange('all');
                  onSubjectChange('all');
                  onUrgentOnlyChange(false);
                  onHideCompletedChange(false);
                }}
                className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Clear Filters
              </button>
            </div>
          `}
    </div>
  `;
}
