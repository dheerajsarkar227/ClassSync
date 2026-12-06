import { React, html } from '../utils/html.js';
import {
  CloudIcon,
  LockIcon,
  RotateCcwIcon,
  ShieldIcon,
  UserCheckIcon,
  UsersIcon,
  ZapIcon,
} from './Icons.js';

export function RoleEntryGate({
  isCloudMode,
  onJoinClassroom,
  onSignInProfessor,
  onDemoPreset,
  onResetDemo,
  onNotify,
}) {
  const [mode, setMode] = React.useState('student'); // 'student' | 'professor'
  const [busy, setBusy] = React.useState(false);

  // Student / CR Join Form
  const [stuName, setStuName] = React.useState('');
  const [stuRoll, setStuRoll] = React.useState('');
  const [stuEmail, setStuEmail] = React.useState('');
  const [classCode, setClassCode] = React.useState('');

  // Professor Form
  const [profName, setProfName] = React.useState('');
  const [profEmail, setProfEmail] = React.useState('');
  const [profPassword, setProfPassword] = React.useState('');
  const [isSignUp, setIsSignUp] = React.useState(false);

  const handleStudentJoin = async (e) => {
    e.preventDefault();
    if (!stuName.trim() || !stuRoll.trim() || !classCode.trim()) {
      onNotify('Enter your Name, Roll Number, and Class Code.', 'error');
      return;
    }
    setBusy(true);
    try {
      await onJoinClassroom({
        name: stuName.trim(),
        rollNumber: stuRoll.trim(),
        email:
          stuEmail.trim() ||
          `${stuRoll.trim().toLowerCase().replace(/[^a-z0-9]/g, '') || 'student'}@student.edu`,
        classCode: classCode.trim().toUpperCase(),
      });
    } catch (err) {
      onNotify(err.message || 'Could not join classroom.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleProfessorSubmit = async (e) => {
    e.preventDefault();
    if (!profEmail.trim()) {
      onNotify('Enter your faculty email address.', 'error');
      return;
    }
    if (isCloudMode && profPassword.length < 6) {
      onNotify('Password must be at least 6 characters.', 'error');
      return;
    }
    setBusy(true);
    try {
      await onSignInProfessor({
        name: profName.trim() || 'Professor',
        email: profEmail.trim(),
        password: profPassword,
        isSignUp,
      });
    } catch (err) {
      onNotify(err.message || 'Professor sign-in failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return html`
    <div className="mx-auto max-w-xl space-y-5 cs-animate-in">
      <!-- Hero Card -->
      <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-sm shadow-brand-600/30">
              <${ZapIcon} className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Welcome to ClassSync
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Role-verified college deadlines, lab manuals & schedules
              </p>
            </div>
          </div>

          <span
            className=${`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
              isCloudMode
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
            }`}
          >
            <${CloudIcon} className="h-3.5 w-3.5" />
            <span>${isCloudMode ? 'Live Cloud Sync' : 'Demo Mode'}</span>
          </span>
        </div>

        <!-- Role Selector Tabs -->
        <div className="mt-5 grid grid-cols-2 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700">
          <button
            type="button"
            onClick=${() => setMode('student')}
            className=${`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition-all ${
              mode === 'student'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <${UsersIcon} className="h-4 w-4" />
            <span>Student / CR Join</span>
          </button>

          <button
            type="button"
            onClick=${() => setMode('professor')}
            className=${`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition-all ${
              mode === 'professor'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <${ShieldIcon} className="h-4 w-4" />
            <span>Professor Portal</span>
          </button>
        </div>

        ${mode === 'student'
          ? html`
              <form onSubmit=${handleStudentJoin} className="mt-5 space-y-3.5">
                <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300 flex items-start gap-2">
                  <${LockIcon} className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400 mt-0.5" />
                  <span>
                    Enter the Class Code shared by your Professor. Your join request enters <strong>Pending Approval</strong> until verified—keeping unauthorized users out.
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="stu-name" className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Full Name
                    </label>
                    <input
                      id="stu-name"
                      type="text"
                      required
                      value=${stuName}
                      onChange=${(e) => setStuName(e.target.value)}
                      placeholder="e.g., Aarav Patel"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="stu-roll" className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Roll Number
                    </label>
                    <input
                      id="stu-roll"
                      type="text"
                      required
                      value=${stuRoll}
                      onChange=${(e) => setStuRoll(e.target.value)}
                      placeholder="e.g., G1-32"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="stu-email" className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                      College Email
                    </label>
                    <input
                      id="stu-email"
                      type="email"
                      required=${isCloudMode}
                      value=${stuEmail}
                      onChange=${(e) => setStuEmail(e.target.value)}
                      placeholder="aarav@college.edu"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="stu-code" className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Class Code
                    </label>
                    <input
                      id="stu-code"
                      type="text"
                      required
                      value=${classCode}
                      onChange=${(e) => setClassCode(e.target.value.toUpperCase())}
                      placeholder="e.g., CSE-G1-842"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm font-bold uppercase tracking-wider text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled=${busy}
                  className="w-full rounded-xl bg-brand-600 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60 transition-all"
                >
                  ${busy ? 'Submitting Request...' : 'Request to Join Classroom'}
                </button>
              </form>
            `
          : html`
              <form onSubmit=${handleProfessorSubmit} className="mt-5 space-y-3.5">
                <div className="rounded-xl bg-indigo-50/70 p-3 text-xs text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 flex items-start gap-2">
                  <${ShieldIcon} className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400 mt-0.5" />
                  <span>
                    Super Admin access: create & customize classrooms, manage subjects & faculty, approve student requests, and delegate CR posting permissions.
                  </span>
                </div>

                <div>
                  <label htmlFor="prof-name" className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Professor Name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    required=${!isCloudMode || isSignUp}
                    value=${profName}
                    onChange=${(e) => setProfName(e.target.value)}
                    placeholder="e.g., Prof. A. Sharma"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label htmlFor="prof-email" className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Faculty Email
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    required
                    value=${profEmail}
                    onChange=${(e) => setProfEmail(e.target.value)}
                    placeholder="faculty@college.edu"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                ${isCloudMode &&
                html`
                  <div>
                    <label htmlFor="prof-pass" className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Password
                    </label>
                    <input
                      id="prof-pass"
                      type="password"
                      required
                      value=${profPassword}
                      onChange=${(e) => setProfPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                `}

                <button
                  type="submit"
                  disabled=${busy}
                  className="w-full rounded-xl bg-slate-900 py-3 text-sm font-extrabold text-white hover:bg-slate-800 dark:bg-brand-600 dark:hover:bg-brand-700 disabled:opacity-60 transition-all"
                >
                  ${busy
                    ? 'Signing In...'
                    : isCloudMode && isSignUp
                      ? 'Create Professor Account'
                      : 'Enter Professor Portal'}
                </button>

                ${isCloudMode &&
                html`
                  <button
                    type="button"
                    onClick=${() => setIsSignUp(!isSignUp)}
                    className="w-full text-center text-xs font-bold text-brand-600 hover:underline dark:text-brand-400"
                  >
                    ${isSignUp ? 'Already have an account? Sign in' : 'New Professor? Create an account'}
                  </button>
                `}
              </form>
            `}
      </section>

      <!-- Demo Sandbox Quick-Access Cards (shown ONLY when Firebase keys are empty) -->
      ${!isCloudMode &&
      html`
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/70 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Demo Mode · Instant Role Testing
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Test all 3 RBAC roles on sample class <span className="font-mono font-bold">CSE-G1-842</span> (syncs across browser tabs!)
              </p>
            </div>
            <button
              type="button"
              onClick=${onResetDemo}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <${RotateCcwIcon} className="h-3 w-3" />
              <span>Reset Sandbox</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick=${() => onDemoPreset('professor')}
              className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-left hover:border-indigo-400 dark:border-indigo-900/70 dark:bg-indigo-950/40 transition-colors"
            >
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-900 dark:text-indigo-200">
                <${ShieldIcon} className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Professor</span>
              </div>
              <p className="mt-1 text-[11px] text-indigo-700 dark:text-indigo-300">
                Full admin, subjects, approvals & CR control
              </p>
            </button>

            <button
              type="button"
              onClick=${() => onDemoPreset('cr')}
              className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-left hover:border-amber-400 dark:border-amber-900/70 dark:bg-amber-950/40 transition-colors"
            >
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900 dark:text-amber-200">
                <${UserCheckIcon} className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                <span>Delegated CR</span>
              </div>
              <p className="mt-1 text-[11px] text-amber-800 dark:text-amber-300">
                Ananya (G1-07) · Student feed + Post button
              </p>
            </button>

            <button
              type="button"
              onClick=${() => onDemoPreset('student')}
              className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-left hover:border-emerald-400 dark:border-emerald-900/70 dark:bg-emerald-950/40 transition-colors"
            >
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900 dark:text-emerald-200">
                <${UsersIcon} className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Student</span>
              </div>
              <p className="mt-1 text-[11px] text-emerald-800 dark:text-emerald-300">
                Rohan (G1-24) · Strictly read & own tracker
              </p>
            </button>
          </div>
        </section>
      `}
    </div>
  `;
}
