import { html } from '../utils/html.js';
import {
  BookOpenIcon,
  CalendarIcon,
  CheckCircleIcon,
  CloudIcon,
  HelpCircleIcon,
  LogOutIcon,
  MoonIcon,
  PlusIcon,
  SettingsIcon,
  ShieldIcon,
  SunIcon,
  UsersIcon,
  ZapIcon,
} from './Icons.js';

export function Header({
  isCloudMode,
  session,
  classroom,
  professorClassrooms = [],
  effectiveRole, // 'professor' | 'cr' | 'student' | 'pending' | null
  activeTab,
  onTabChange,
  pendingApprovalsCount = 0,
  pendingTasksCount = 0,
  theme,
  onToggleTheme,
  onOpenWhyModal,
  onSwitchClassroom,
  onStartNewClassroom,
  onSignOut,
}) {
  const roleBadge =
    effectiveRole === 'professor'
      ? {
          label: 'Professor · Admin',
          cls: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-200',
        }
      : effectiveRole === 'cr'
        ? {
            label: 'CR · Delegated Editor',
            cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-200',
          }
        : effectiveRole === 'student'
          ? {
              label: 'Student',
              cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-200',
            }
          : null;

  // Strictly role-scoped navigation tabs (no Teacher/CR tabs rendered for Students!)
  let navTabs = [];
  if (effectiveRole === 'professor') {
    navTabs = [
      { id: 'post', label: 'Post Notice', icon: PlusIcon, badge: '<15s', badgeTone: 'amber' },
      {
        id: 'manage',
        label: 'Manage Class',
        icon: UsersIcon,
        badge: pendingApprovalsCount > 0 ? String(pendingApprovalsCount) : '',
        badgeTone: 'rose',
      },
      { id: 'customize', label: 'Customize Class', icon: SettingsIcon },
      { id: 'feed', label: 'Class Feed', icon: BookOpenIcon },
    ];
  } else if (effectiveRole === 'cr') {
    navTabs = [
      {
        id: 'deadlines',
        label: 'Deadlines',
        icon: BookOpenIcon,
        badge: pendingTasksCount > 0 ? String(pendingTasksCount) : '',
        badgeTone: 'brand',
      },
      { id: 'timetable', label: 'Timetable', icon: CalendarIcon },
      { id: 'attendance', label: 'Attendance', icon: CheckCircleIcon },
      { id: 'post', label: 'Post Notice / Task', icon: PlusIcon, badge: 'CR', badgeTone: 'amber' },
    ];
  } else if (effectiveRole === 'student') {
    navTabs = [
      {
        id: 'deadlines',
        label: 'Deadlines',
        icon: BookOpenIcon,
        badge: pendingTasksCount > 0 ? String(pendingTasksCount) : '',
        badgeTone: 'brand',
      },
      { id: 'timetable', label: 'Timetable', icon: CalendarIcon },
      { id: 'attendance', label: 'Attendance', icon: CheckCircleIcon },
    ];
  }

  return html`
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-950/95">
      <div className="mx-auto max-w-5xl px-4 py-3 sm:px-6 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <!-- Brand + Dynamic Classroom Subtitle -->
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm shadow-brand-600/30">
              <${ZapIcon} className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                  ClassSync
                </span>
                <span
                  className=${`hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    isCloudMode
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <${CloudIcon} className="h-3 w-3" />
                  <span>${isCloudMode ? 'Firebase Cloud' : 'Demo Sync'}</span>
                </span>
                ${roleBadge &&
                html`
                  <span className=${`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${roleBadge.cls}`}>
                    ${effectiveRole === 'professor' && html`<${ShieldIcon} className="h-3 w-3" />`}
                    <span>${roleBadge.label}</span>
                  </span>
                `}
              </div>

              <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                ${classroom
                  ? `${classroom.department} · ${classroom.academicYear} ${classroom.semester} · ${classroom.section}`
                  : session
                    ? `Signed in as ${session.name}`
                    : 'Role-Based College Classroom & Deadline Tracker'}
              </p>
            </div>
          </div>

          <!-- Utility Buttons -->
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            ${effectiveRole === 'professor' &&
            professorClassrooms.length > 0 &&
            html`
              <select
                aria-label="Active classroom"
                value=${classroom?.id || ''}
                onChange=${(e) => {
                  if (e.target.value === '__new__') {
                    onStartNewClassroom();
                  } else {
                    onSwitchClassroom(e.target.value);
                  }
                }}
                className="max-w-[150px] sm:max-w-[200px] rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                ${professorClassrooms.map(
                  (room) => html`
                    <option key=${room.id} value=${room.id}>
                      ${room.classCode} · ${room.section}
                    </option>
                  `
                )}
                <option value="__new__">+ Create Classroom...</option>
              </select>
            `}

            <button
              type="button"
              onClick=${onOpenWhyModal}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              <${HelpCircleIcon} className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
              <span className="hidden md:inline">Why ClassSync?</span>
            </button>

            <button
              type="button"
              onClick=${onToggleTheme}
              aria-label=${theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              ${theme === 'dark'
                ? html`<${SunIcon} className="h-4 w-4 text-amber-400" />`
                : html`<${MoonIcon} className="h-4 w-4 text-slate-700" />`}
            </button>

            ${session &&
            html`
              <button
                type="button"
                onClick=${onSignOut}
                title="Sign out / Switch role"
                aria-label="Sign out"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 transition-colors"
              >
                <${LogOutIcon} className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            `}
          </div>
        </div>

        <!-- Strictly Role-Based Tab Bar -->
        ${navTabs.length > 0 &&
        html`
          <nav
            aria-label="Role navigation"
            className=${`grid gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 ${
              navTabs.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'
            }`}
          >
            ${navTabs.map((tab) => {
              const active = activeTab === tab.id;
              const IconComp = tab.icon;
              const badgeCls =
                tab.badgeTone === 'rose'
                  ? 'bg-rose-600 text-white'
                  : tab.badgeTone === 'amber'
                    ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-200'
                    : 'bg-brand-600 text-white';

              return html`
                <button
                  key=${tab.id}
                  type="button"
                  onClick=${() => onTabChange(tab.id)}
                  aria-pressed=${active}
                  className=${`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <${IconComp} className="h-3.5 w-3.5 shrink-0" />
                  <span>${tab.label}</span>
                  ${tab.badge &&
                  html`
                    <span className=${`inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${badgeCls}`}>
                      ${tab.badge}
                    </span>
                  `}
                </button>
              `;
            })}
          </nav>
        `}
      </div>
    </header>
  `;
}
