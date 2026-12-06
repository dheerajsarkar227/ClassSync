import { html } from '../utils/html.js';
import {
  CheckIcon,
  CopyIcon,
  ShieldIcon,
  TrashIcon,
  UserCheckIcon,
  UserXIcon,
  UsersIcon,
} from './Icons.js';

export function AccessManager({
  classroom,
  members,
  onApproveMember,
  onRejectMember,
  onToggleCR,
  onRemoveMember,
  onNotify,
}) {
  if (!classroom) return null;

  const pendingMembers = members.filter((m) => m.status === 'pending');
  const approvedMembers = members.filter((m) => m.status === 'approved');
  const rejectedMembers = members.filter((m) => m.status === 'rejected');

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(classroom.classCode);
      onNotify(`Copied Class Code ${classroom.classCode}`, 'success');
    } catch (_) {
      onNotify(`Class Code: ${classroom.classCode}`, 'info');
    }
  };

  const handleCopyInvite = async () => {
    const msg = `Join our ClassSync classroom (${classroom.department} · ${classroom.academicYear} ${classroom.semester} · ${classroom.section}) using Class Code: ${classroom.classCode}`;
    try {
      await navigator.clipboard.writeText(msg);
      onNotify('Copied classroom invite message for students!', 'success');
    } catch (_) {
      onNotify(msg, 'info');
    }
  };

  return html`
    <div className="space-y-5 cs-animate-in">
      <!-- Class Code Sharing Banner -->
      <section className="rounded-2xl border border-brand-200 bg-brand-50/90 p-4 sm:p-5 dark:border-brand-800/70 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-brand-700 dark:text-brand-400">
              Classroom Join Code (Anti-Intruder Protection Active)
            </p>
            <div className="mt-1 flex items-center gap-3">
              <span className="font-mono text-2xl sm:text-3xl font-extrabold tracking-widest text-slate-900 dark:text-white">
                ${classroom.classCode}
              </span>
              <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                ${classroom.section}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Students entering this code wait in Pending Approval until you verify their Roll Number.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick=${handleCopyCode}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-brand-700 shadow-sm"
            >
              <${CopyIcon} className="h-3.5 w-3.5" />
              <span>Copy Code</span>
            </button>
            <button
              type="button"
              onClick=${handleCopyInvite}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <span>Copy Invite</span>
            </button>
          </div>
        </div>
      </section>

      <!-- Pending Join Requests -->
      <section className="rounded-2xl border border-amber-200 bg-white p-4 sm:p-5 shadow-sm dark:border-amber-900/60 dark:bg-slate-900 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Pending Student Join Requests
            </h3>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 tabular-nums">
              ${pendingMembers.length}
            </span>
          </div>
        </div>

        ${pendingMembers.length > 0
          ? html`
              <div className="space-y-2.5">
                ${pendingMembers.map(
                  (m) => html`
                    <div
                      key=${m.uid}
                      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-amber-200/80 bg-amber-50/40 p-3.5 dark:border-amber-900/50 dark:bg-amber-950/20"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                            ${m.name}
                          </span>
                          <span className="rounded-md bg-white px-2 py-0.5 font-mono text-xs font-bold text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700">
                            Roll: ${m.rollNumber}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          ${m.email}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick=${() => onApproveMember(m.uid)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm"
                        >
                          <${CheckIcon} className="h-3.5 w-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick=${() => onRejectMember(m.uid)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:bg-slate-900 dark:text-rose-400"
                        >
                          <${UserXIcon} className="h-3.5 w-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </div>
                  `
                )}
              </div>
            `
          : html`
              <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                No pending join requests right now.
              </p>
            `}
      </section>

      <!-- Approved Roster & CR Access Delegation -->
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <${UsersIcon} className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Approved Students & CR Permissions
            </h3>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300 tabular-nums">
              ${approvedMembers.length}
            </span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            CRs can post notices/tasks; only you can manage curriculum & members.
          </span>
        </div>

        ${approvedMembers.length > 0
          ? html`
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                ${approvedMembers.map((m) => {
                  const isCR = m.role === 'cr';
                  return html`
                    <div
                      key=${m.uid}
                      className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            ${m.name}
                          </span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            ${m.rollNumber}
                          </span>
                          ${isCR
                            ? html`
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                                  <${ShieldIcon} className="h-3 w-3" />
                                  <span>CR · Delegated Editor</span>
                                </span>
                              `
                            : html`
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                                  Student
                                </span>
                              `}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          ${m.email}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick=${() => onToggleCR(m.uid, isCR ? 'student' : 'cr')}
                          className=${`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                            isCR
                              ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
                              : 'border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-300'
                          }`}
                        >
                          <${UserCheckIcon} className="h-3.5 w-3.5" />
                          <span>${isCR ? 'Revoke CR Access' : 'Grant CR Access'}</span>
                        </button>

                        <button
                          type="button"
                          onClick=${() => onRemoveMember(m.uid)}
                          title="Revoke classroom access"
                          aria-label=${`Remove ${m.name}`}
                          className="rounded-xl border border-slate-200 p-2 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                        >
                          <${TrashIcon} className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  `;
                })}
              </div>
            `
          : html`
              <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                No approved students yet. Share Class Code <span className="font-mono font-bold">${classroom.classCode}</span> to invite your class.
              </p>
            `}

        ${rejectedMembers.length > 0 &&
        html`
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            Declined requests (${rejectedMembers.length}): ${rejectedMembers.map((r) => `${r.name} (${r.rollNumber})`).join(', ')}
          </div>
        `}
      </section>
    </div>
  `;
}
