import { React, html } from './utils/html.js';
import { classSyncService } from './services/classSyncService.js';
import { Header } from './components/Header.js';
import { RoleEntryGate } from './components/RoleEntryGate.js';
import { PendingApprovalScreen } from './components/PendingApprovalScreen.js';
import { StudentDashboard } from './components/StudentDashboard.js';
import { TeacherPortal } from './components/TeacherPortal.js';
import { AccessManager } from './components/AccessManager.js';
import { ClassroomCustomizer } from './components/ClassroomCustomizer.js';
import { WhyClassSyncModal } from './components/WhyClassSyncModal.js';
import { ToastContainer } from './components/ToastContainer.js';

const THEME_STORAGE_KEY = 'classsync_theme_v1';

function getInitialTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch (_) {}
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function App() {
  const [theme, setTheme] = React.useState(getInitialTheme);
  const [storeState, setStoreState] = React.useState(null);
  const [activeTab, setActiveTab] = React.useState('deadlines');
  const [creatingClassroom, setCreatingClassroom] = React.useState(false);
  const [nowMs, setNowMs] = React.useState(() => Date.now());

  // Student Feed Filters
  const [typeFilter, setTypeFilter] = React.useState('all');
  const [subjectFilter, setSubjectFilter] = React.useState('all');
  const [urgentOnly, setUrgentOnly] = React.useState(false);
  const [hideCompleted, setHideCompleted] = React.useState(false);

  const [isWhyOpen, setIsWhyOpen] = React.useState(false);
  const [toasts, setToasts] = React.useState([]);

  const dismissToast = React.useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = React.useCallback(
    (message, tone = 'success', actionLabel = '', onAction = null) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone, actionLabel, onAction }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  React.useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    root.style.colorScheme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (_) {}
  }, [theme]);

  React.useEffect(() => {
    const unsub = classSyncService.subscribe((next) => {
      setStoreState(next);
    });
    return unsub;
  }, []);

  React.useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const session = storeState?.session || null;
  const classroom = storeState?.classroom || null;
  const members = storeState?.members || [];
  const myMembership = storeState?.myMembership || null;
  const tasks = storeState?.tasks || [];
  const personal = storeState?.personal || { completedTaskIds: [], attendanceBySubject: {} };

  // Compute strict effective role
  let effectiveRole = null;
  if (session) {
    if (session.portalRole === 'professor') {
      effectiveRole = 'professor';
    } else if (myMembership?.status === 'approved') {
      effectiveRole = myMembership.role === 'cr' ? 'cr' : 'student';
    } else {
      effectiveRole = 'pending';
    }
  }

  // Keep activeTab strictly within permitted role tabs (auto-demote if CR access revoked!)
  React.useEffect(() => {
    if (effectiveRole === 'professor') {
      if (!['post', 'manage', 'customize', 'feed'].includes(activeTab)) {
        setActiveTab('post');
      }
    } else if (effectiveRole === 'cr') {
      if (!['deadlines', 'timetable', 'attendance', 'post'].includes(activeTab)) {
        setActiveTab('deadlines');
      }
    } else if (effectiveRole === 'student') {
      if (!['deadlines', 'timetable', 'attendance'].includes(activeTab)) {
        setActiveTab('deadlines');
      }
    }
  }, [effectiveRole, activeTab]);

  const pendingApprovalsCount = members.filter((m) => m.status === 'pending').length;
  const completedIds = personal.completedTaskIds || [];
  const pendingTasksCount = tasks.filter((t) => !completedIds.includes(t.id)).length;

  const handlePublishTask = async (payload) => {
    if (!classroom?.id) return;
    const created = await classSyncService.publishTask(classroom.id, payload);
    const feedTab = effectiveRole === 'professor' ? 'feed' : 'deadlines';
    addToast(`Published "${created.title}"!`, 'success', 'View Feed', () => {
      setTypeFilter('all');
      setSubjectFilter('all');
      setUrgentOnly(false);
      setActiveTab(feedTab);
    });
  };

  const handleSaveClassroom = async (payload) => {
    if (creatingClassroom || !classroom) {
      const created = await classSyncService.createClassroom(payload);
      setCreatingClassroom(false);
      setActiveTab('manage');
      addToast(`Created classroom! Share Code: ${created.classCode}`, 'success');
    } else {
      await classSyncService.updateClassroom(classroom.id, payload);
      addToast('Classroom & curriculum updated for all students!', 'success');
    }
  };

  return html`
    <div className="min-h-screen flex flex-col">
      <${Header}
        isCloudMode=${Boolean(storeState?.isCloudMode)}
        session=${session}
        classroom=${classroom}
        professorClassrooms=${storeState?.professorClassrooms || []}
        effectiveRole=${effectiveRole}
        activeTab=${activeTab}
        onTabChange=${(tab) => {
          setCreatingClassroom(false);
          setActiveTab(tab);
        }}
        pendingApprovalsCount=${pendingApprovalsCount}
        pendingTasksCount=${pendingTasksCount}
        theme=${theme}
        onToggleTheme=${() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onOpenWhyModal=${() => setIsWhyOpen(true)}
        onSwitchClassroom=${(cid) => {
          setCreatingClassroom(false);
          classSyncService.switchActiveClassroom(cid);
        }}
        onStartNewClassroom=${() => setCreatingClassroom(true)}
        onSignOut=${() => {
          setCreatingClassroom(false);
          classSyncService.signOut();
          addToast('Signed out cleanly.', 'info');
        }}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6 sm:py-7">
        ${!storeState
          ? html`
              <div className="space-y-4">
                <div className="h-32 rounded-2xl bg-slate-200/70 dark:bg-slate-800/70 animate-pulse"></div>
                <div className="h-48 rounded-2xl bg-slate-200/70 dark:bg-slate-800/70 animate-pulse"></div>
              </div>
            `
          : !session
            ? html`
                <${RoleEntryGate}
                  isCloudMode=${Boolean(storeState.isCloudMode)}
                  onJoinClassroom=${async (form) => {
                    await classSyncService.joinClassroomByCode(form);
                    addToast('Join request submitted! Waiting for Professor approval.', 'info');
                  }}
                  onSignInProfessor=${async (form) => {
                    await classSyncService.signInProfessor(form);
                    addToast('Signed in to Professor Portal.', 'success');
                  }}
                  onDemoPreset=${async (presetKey) => {
                    await classSyncService.signInDemoPreset?.(presetKey);
                    addToast(`Entered Demo Mode as ${presetKey.toUpperCase()}.`, 'success');
                  }}
                  onResetDemo=${async () => {
                    await classSyncService.resetDemoSandbox?.();
                    addToast('Demo sandbox reset.', 'info');
                  }}
                  onNotify=${addToast}
                />
              `
            : effectiveRole === 'pending'
              ? html`
                  <${PendingApprovalScreen}
                    session=${session}
                    classroom=${classroom}
                    membership=${myMembership}
                    onLeaveOrSignOut=${() => classSyncService.signOut()}
                  />
                `
              : effectiveRole === 'professor' && (creatingClassroom || !classroom)
                ? html`
                    <${ClassroomCustomizer}
                      classroom=${null}
                      session=${session}
                      isCreatingNew=${true}
                      onSaveClassroom=${handleSaveClassroom}
                      onCancelCreate=${classroom ? () => setCreatingClassroom(false) : null}
                      onNotify=${addToast}
                    />
                  `
                : effectiveRole === 'professor'
                  ? activeTab === 'manage'
                    ? html`
                        <${AccessManager}
                          classroom=${classroom}
                          members=${members}
                          onApproveMember=${async (uid) => {
                            await classSyncService.updateMemberStatus(classroom.id, uid, 'approved');
                            addToast('Student approved! Classroom unlocked for them.', 'success');
                          }}
                          onRejectMember=${async (uid) => {
                            await classSyncService.updateMemberStatus(classroom.id, uid, 'rejected');
                            addToast('Join request declined.', 'info');
                          }}
                          onToggleCR=${async (uid, nextRole) => {
                            await classSyncService.updateMemberRole(classroom.id, uid, nextRole);
                            addToast(
                              nextRole === 'cr' ? 'Granted CR posting access!' : 'Revoked CR access.',
                              'success'
                            );
                          }}
                          onRemoveMember=${async (uid) => {
                            await classSyncService.removeMember(classroom.id, uid);
                            addToast('Removed member from classroom.', 'info');
                          }}
                          onNotify=${addToast}
                        />
                      `
                    : activeTab === 'customize'
                      ? html`
                          <${ClassroomCustomizer}
                            classroom=${classroom}
                            session=${session}
                            isCreatingNew=${false}
                            onSaveClassroom=${handleSaveClassroom}
                            onNotify=${addToast}
                          />
                        `
                      : activeTab === 'feed'
                        ? html`
                            <${StudentDashboard}
                              view="deadlines"
                              classroom=${classroom}
                              session=${session}
                              effectiveRole="professor"
                              tasks=${tasks}
                              personal=${personal}
                              nowMs=${nowMs}
                              typeFilter=${typeFilter}
                              onTypeChange=${setTypeFilter}
                              subjectFilter=${subjectFilter}
                              onSubjectChange=${setSubjectFilter}
                              urgentOnly=${urgentOnly}
                              onUrgentOnlyChange=${setUrgentOnly}
                              hideCompleted=${hideCompleted}
                              onHideCompletedChange=${setHideCompleted}
                              onToggleDone=${() => {}}
                              onUpdateAttendance=${() => {}}
                              onDeleteTask=${async (tid) => {
                                await classSyncService.deleteTask(classroom.id, tid);
                                addToast('Task removed from classroom feed.', 'info');
                              }}
                            />
                          `
                        : html`
                            <${TeacherPortal}
                              classroom=${classroom}
                              session=${session}
                              effectiveRole="professor"
                              teacherPrefs=${storeState.teacherPrefs}
                              onSaveDefaultSubject=${async (sid) => {
                                await classSyncService.saveTeacherDefaults({ defaultSubjectId: sid });
                                addToast('Default subject saved!', 'success');
                              }}
                              onPublishTask=${handlePublishTask}
                              onNotify=${addToast}
                              onPreviewFeed=${() => setActiveTab('feed')}
                            />
                          `
                  : effectiveRole === 'cr' && activeTab === 'post'
                    ? html`
                        <${TeacherPortal}
                          classroom=${classroom}
                          session=${session}
                          effectiveRole="cr"
                          teacherPrefs=${storeState.teacherPrefs}
                          onSaveDefaultSubject=${async (sid) => {
                            await classSyncService.saveTeacherDefaults({ defaultSubjectId: sid });
                            addToast('Default subject saved!', 'success');
                          }}
                          onPublishTask=${handlePublishTask}
                          onNotify=${addToast}
                          onPreviewFeed=${() => setActiveTab('deadlines')}
                        />
                      `
                    : html`
                        <${StudentDashboard}
                          view=${activeTab}
                          classroom=${classroom}
                          session=${session}
                          effectiveRole=${effectiveRole}
                          tasks=${tasks}
                          personal=${personal}
                          nowMs=${nowMs}
                          typeFilter=${typeFilter}
                          onTypeChange=${setTypeFilter}
                          subjectFilter=${subjectFilter}
                          onSubjectChange=${setSubjectFilter}
                          urgentOnly=${urgentOnly}
                          onUrgentOnlyChange=${setUrgentOnly}
                          hideCompleted=${hideCompleted}
                          onHideCompletedChange=${setHideCompleted}
                          onToggleDone=${async (tid, isDone) => {
                            await classSyncService.toggleTaskCompletion(classroom.id, tid, isDone);
                            addToast(
                              isDone ? 'Marked done on your personal tracker!' : 'Moved back to pending.',
                              isDone ? 'success' : 'info'
                            );
                          }}
                          onUpdateAttendance=${async (sid, dAtt, dTot) => {
                            await classSyncService.updateAttendance(classroom.id, sid, dAtt, dTot);
                          }}
                          onDeleteTask=${async (tid) => {
                            await classSyncService.deleteTask(classroom.id, tid);
                            addToast('Removed your CR notice.', 'info');
                          }}
                        />
                      `}
      </main>

      <footer className="border-t border-slate-200/80 py-4 text-center text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
        ClassSync v2 · Strict RBAC · ${storeState?.isCloudMode ? 'Firebase Cloud Sync' : 'Demo Mode (Multi-Tab Sync)'} · PWA & Android Ready
      </footer>

      <${WhyClassSyncModal}
        isOpen=${isWhyOpen}
        onClose=${() => setIsWhyOpen(false)}
      />

      <${ToastContainer}
        toasts=${toasts}
        onDismiss=${dismissToast}
      />
    </div>
  `;
}
