import {
  buildDemoSeedState,
  generateClassCode,
} from '../data/seedData.js';

const DB_KEY = 'classsync_v2_db';
const SESSION_KEY = 'classsync_v2_session';
const PREFS_KEY = 'classsync_v2_teacher_prefs';
const CHANNEL_NAME = 'classsync_sync_v2';

let broadcastChannel = null;
try {
  if (typeof BroadcastChannel !== 'undefined') {
    broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
  }
} catch (_) {}

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`[DemoAdapter] Failed to save ${key}:`, err);
  }
}

function ensureDb() {
  const existing = readJson(DB_KEY, null);
  if (existing && existing.classrooms && existing.classCodes) {
    return existing;
  }
  const seeded = buildDemoSeedState();
  writeJson(DB_KEY, seeded);
  return seeded;
}

function notifyAll(listeners) {
  for (const fn of listeners) {
    try {
      fn();
    } catch (_) {}
  }
}

const listeners = new Set();

if (broadcastChannel) {
  broadcastChannel.onmessage = () => notifyAll(listeners);
}
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === DB_KEY || e.key === SESSION_KEY || e.key === PREFS_KEY) {
      notifyAll(listeners);
    }
  });
}

function commitDb(nextDb) {
  writeJson(DB_KEY, nextDb);
  try {
    broadcastChannel?.postMessage({ type: 'db_updated', at: Date.now() });
  } catch (_) {}
  notifyAll(listeners);
}

function commitSession(session) {
  if (session) {
    writeJson(SESSION_KEY, session);
  } else {
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  }
  notifyAll(listeners);
}

function computeSnapshot() {
  const db = ensureDb();
  const session = readJson(SESSION_KEY, null);
  const teacherPrefs = readJson(PREFS_KEY, { defaultSubjectId: '' });

  if (!session) {
    return {
      isCloudMode: false,
      session: null,
      classroom: null,
      professorClassrooms: [],
      members: [],
      myMembership: null,
      tasks: [],
      personal: { completedTaskIds: [], attendanceBySubject: {} },
      teacherPrefs,
      demoAccounts: db.demoAccounts,
    };
  }

  const allClassrooms = Object.values(db.classrooms || {});
  const professorClassrooms =
    session.portalRole === 'professor'
      ? allClassrooms.filter((c) => c.professorUid === session.uid)
      : [];

  const activeClassId =
    session.activeClassId ||
    (professorClassrooms[0] ? professorClassrooms[0].id : null);

  const classroom = activeClassId ? db.classrooms[activeClassId] || null : null;
  const members = activeClassId ? db.membersByClass[activeClassId] || [] : [];
  const myMembership =
    session.portalRole === 'professor'
      ? null
      : members.find((m) => m.uid === session.uid) || null;

  const isProfessorOwner = Boolean(
    classroom && session.portalRole === 'professor' && classroom.professorUid === session.uid
  );
  const isApprovedMember = Boolean(myMembership && myMembership.status === 'approved');

  // Strict RBAC enforcement in Demo Mode matching firestore.rules:
  // Pending/rejected students receive ZERO tasks or classroom data.
  const canReadClassFeed = isProfessorOwner || isApprovedMember;

  const rawTasks = canReadClassFeed && activeClassId ? db.tasksByClass[activeClassId] || [] : [];
  const tasks = [...rawTasks].sort(
    (a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()
  );

  const personal =
    canReadClassFeed && activeClassId
      ? (db.personalByClassAndUid[activeClassId] || {})[session.uid] || {
          completedTaskIds: [],
          attendanceBySubject: {},
        }
      : { completedTaskIds: [], attendanceBySubject: {} };

  return {
    isCloudMode: false,
    session,
    classroom: canReadClassFeed ? classroom : classroom ? {
      id: classroom.id,
      classCode: classroom.classCode,
      department: classroom.department,
      academicYear: classroom.academicYear,
      semester: classroom.semester,
      section: classroom.section,
      professorName: classroom.professorName,
    } : null,
    professorClassrooms,
    members: isProfessorOwner ? members : [],
    myMembership,
    tasks,
    personal,
    teacherPrefs,
    demoAccounts: db.demoAccounts,
  };
}

export const demoAdapter = {
  isCloudMode: false,

  subscribe(callback) {
    listeners.add(callback);
    callback(computeSnapshot());
    const handler = () => callback(computeSnapshot());
    listeners.delete(callback);
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  },

  async signInDemoPreset(presetKey) {
    const db = ensureDb();
    const acct = db.demoAccounts?.[presetKey];
    if (!acct) throw new Error('Demo account not found.');

    commitSession({
      uid: acct.uid,
      name: acct.name,
      email: acct.email,
      rollNumber: acct.rollNumber || '',
      portalRole: presetKey === 'professor' ? 'professor' : 'student',
      activeClassId: acct.activeClassId,
    });
  },

  async signInProfessor({ name, email }) {
    const db = ensureDb();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || '').trim() || 'Professor';

    // Reuse existing professor account if email matches, else create new UID
    const existingClass = Object.values(db.classrooms || {}).find(
      (c) => c.professorEmail && c.professorEmail.toLowerCase() === cleanEmail
    );
    const uid =
      existingClass?.professorUid ||
      (cleanEmail === db.demoAccounts?.professor?.email?.toLowerCase()
        ? db.demoAccounts.professor.uid
        : `prof_${Date.now()}`);

    const owned = Object.values(db.classrooms || {}).filter((c) => c.professorUid === uid);

    commitSession({
      uid,
      name: cleanName,
      email: cleanEmail || 'professor@college.edu',
      rollNumber: '',
      portalRole: 'professor',
      activeClassId: owned[0]?.id || null,
    });
  },

  async switchActiveClassroom(classId) {
    const session = readJson(SESSION_KEY, null);
    if (!session) return;
    commitSession({ ...session, activeClassId: classId });
  },

  async createClassroom({ department, academicYear, semester, section, professorName, subjects = [], timetable = null }) {
    const db = ensureDb();
    const session = readJson(SESSION_KEY, null);
    if (!session || session.portalRole !== 'professor') {
      throw new Error('Only Professors can create classrooms.');
    }

    let code = generateClassCode(department, section);
    while (db.classCodes[code]) {
      code = generateClassCode(department, section);
    }

    const classId = `class_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const nowIso = new Date().toISOString();
    const profName = String(professorName || session.name || 'Professor').trim();

    const classroom = {
      id: classId,
      classCode: code,
      department: String(department || '').trim(),
      academicYear: String(academicYear || '').trim(),
      semester: String(semester || '').trim(),
      section: String(section || '').trim(),
      professorUid: session.uid,
      professorEmail: session.email || '',
      professorName: profName,
      subjects: Array.isArray(subjects) ? subjects : [],
      timetable: timetable || { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [] },
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const nextDb = {
      ...db,
      classCodes: {
        ...db.classCodes,
        [code]: {
          code,
          classId,
          department: classroom.department,
          academicYear: classroom.academicYear,
          semester: classroom.semester,
          section: classroom.section,
          professorName: profName,
          ownerUid: session.uid,
        },
      },
      classrooms: {
        ...db.classrooms,
        [classId]: classroom,
      },
      membersByClass: {
        ...db.membersByClass,
        [classId]: [],
      },
      tasksByClass: {
        ...db.tasksByClass,
        [classId]: [],
      },
      personalByClassAndUid: {
        ...db.personalByClassAndUid,
        [classId]: {},
      },
    };

    commitDb(nextDb);
    commitSession({ ...session, name: profName, activeClassId: classId });
    return classroom;
  },

  async updateClassroom(classId, patch) {
    const db = ensureDb();
    const session = readJson(SESSION_KEY, null);
    const existing = db.classrooms[classId];
    if (!existing) throw new Error('Classroom not found.');
    if (!session || existing.professorUid !== session.uid) {
      throw new Error('Only the classroom Professor can modify curriculum settings.');
    }

    const updated = {
      ...existing,
      ...patch,
      updatedAt: new Date().toISOString(),
    };

    const nextCodes = { ...db.classCodes };
    if (nextCodes[existing.classCode]) {
      nextCodes[existing.classCode] = {
        ...nextCodes[existing.classCode],
        department: updated.department,
        academicYear: updated.academicYear,
        semester: updated.semester,
        section: updated.section,
        professorName: updated.professorName,
      };
    }

    commitDb({
      ...db,
      classCodes: nextCodes,
      classrooms: {
        ...db.classrooms,
        [classId]: updated,
      },
    });
    return updated;
  },

  async joinClassroomByCode({ name, rollNumber, email, classCode }) {
    const db = ensureDb();
    const cleanCode = String(classCode || '').trim().toUpperCase();
    const codeDoc = db.classCodes[cleanCode];
    if (!codeDoc) {
      throw new Error(`Class code "${cleanCode}" not found. Check with your Professor or CR.`);
    }

    const classId = codeDoc.classId;
    const cleanRoll = String(rollNumber || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase() ||
      `${cleanRoll.toLowerCase().replace(/[^a-z0-9]/g, '') || 'student'}@student.edu`;
    const cleanName = String(name || '').trim();

    const members = [...(db.membersByClass[classId] || [])];
    const existing = members.find(
      (m) => m.email.toLowerCase() === cleanEmail || m.rollNumber.toLowerCase() === cleanRoll.toLowerCase()
    );

    const uid = existing?.uid || `stu_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const nowIso = new Date().toISOString();

    const memberRecord = existing
      ? {
          ...existing,
          name: cleanName,
          rollNumber: cleanRoll,
          email: cleanEmail,
          status: existing.status === 'rejected' ? 'pending' : existing.status,
          updatedAt: nowIso,
        }
      : {
          uid,
          name: cleanName,
          rollNumber: cleanRoll,
          email: cleanEmail,
          status: 'pending',
          role: 'student',
          requestedAt: nowIso,
          updatedAt: nowIso,
        };

    const nextMembers = existing
      ? members.map((m) => (m.uid === uid ? memberRecord : m))
      : [memberRecord, ...members];

    commitDb({
      ...db,
      membersByClass: {
        ...db.membersByClass,
        [classId]: nextMembers,
      },
    });

    commitSession({
      uid,
      name: cleanName,
      rollNumber: cleanRoll,
      email: cleanEmail,
      portalRole: 'student',
      activeClassId: classId,
    });

    return { classId, member: memberRecord };
  },

  async updateMemberStatus(classId, targetUid, status) {
    const db = ensureDb();
    const session = readJson(SESSION_KEY, null);
    const classroom = db.classrooms[classId];
    if (!classroom || !session || classroom.professorUid !== session.uid) {
      throw new Error('Only the Professor can approve or reject join requests.');
    }

    const members = db.membersByClass[classId] || [];
    const nextMembers = members.map((m) =>
      m.uid === targetUid
        ? {
            ...m,
            status,
            role: status === 'approved' ? m.role : 'student',
            updatedAt: new Date().toISOString(),
          }
        : m
    );

    commitDb({
      ...db,
      membersByClass: {
        ...db.membersByClass,
        [classId]: nextMembers,
      },
    });
  },

  async updateMemberRole(classId, targetUid, role) {
    const db = ensureDb();
    const session = readJson(SESSION_KEY, null);
    const classroom = db.classrooms[classId];
    if (!classroom || !session || classroom.professorUid !== session.uid) {
      throw new Error('Only the Professor can grant or revoke CR access.');
    }

    const members = db.membersByClass[classId] || [];
    const nextMembers = members.map((m) =>
      m.uid === targetUid ? { ...m, role, updatedAt: new Date().toISOString() } : m
    );

    commitDb({
      ...db,
      membersByClass: {
        ...db.membersByClass,
        [classId]: nextMembers,
      },
    });
  },

  async removeMember(classId, targetUid) {
    const db = ensureDb();
    const session = readJson(SESSION_KEY, null);
    const classroom = db.classrooms[classId];
    if (!classroom || !session) return;

    const isSelf = session.uid === targetUid;
    const isProf = classroom.professorUid === session.uid;
    if (!isSelf && !isProf) {
      throw new Error('Permission denied.');
    }

    const nextMembers = (db.membersByClass[classId] || []).filter((m) => m.uid !== targetUid);
    commitDb({
      ...db,
      membersByClass: {
        ...db.membersByClass,
        [classId]: nextMembers,
      },
    });

    if (isSelf) {
      commitSession(null);
    }
  },

  async publishTask(classId, input) {
    const db = ensureDb();
    const session = readJson(SESSION_KEY, null);
    const classroom = db.classrooms[classId];
    if (!classroom || !session) throw new Error('No active classroom.');

    const isProf = classroom.professorUid === session.uid && session.portalRole === 'professor';
    const member = (db.membersByClass[classId] || []).find((m) => m.uid === session.uid);
    const isCR = member && member.status === 'approved' && member.role === 'cr';
    if (!isProf && !isCR) {
      throw new Error('Permission denied: only Professor or approved CR can post.');
    }

    const cleanSteps = (input.steps || [])
      .map((s) => String(s || '').trim())
      .filter(Boolean)
      .slice(0, 3);

    const newTask = {
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      subjectId: input.subjectId || classroom.subjects[0]?.id || '',
      type: input.type || 'assignment',
      title: String(input.title || '').trim(),
      steps: cleanSteps.length > 0 ? cleanSteps : ['Check details with subject faculty'],
      dueAt: input.dueAt,
      attachmentUrl: String(input.attachmentUrl || '').trim(),
      attachmentLabel: String(input.attachmentLabel || '').trim() || 'Open Reference / Link',
      postedBy: String(input.postedBy || session.name || 'Faculty').trim(),
      postedByUid: session.uid,
      createdAt: new Date().toISOString(),
    };

    const existingTasks = db.tasksByClass[classId] || [];
    commitDb({
      ...db,
      tasksByClass: {
        ...db.tasksByClass,
        [classId]: [newTask, ...existingTasks],
      },
    });
    return newTask;
  },

  async deleteTask(classId, taskId) {
    const db = ensureDb();
    const session = readJson(SESSION_KEY, null);
    const classroom = db.classrooms[classId];
    if (!classroom || !session) return;

    const existing = (db.tasksByClass[classId] || []).find((t) => t.id === taskId);
    if (!existing) return;

    const isProf = classroom.professorUid === session.uid && session.portalRole === 'professor';
    const member = (db.membersByClass[classId] || []).find((m) => m.uid === session.uid);
    const isCRAuthor =
      member &&
      member.status === 'approved' &&
      member.role === 'cr' &&
      existing.postedByUid === session.uid;

    if (!isProf && !isCRAuthor) {
      throw new Error('Permission denied: you can only remove your own notices.');
    }

    commitDb({
      ...db,
      tasksByClass: {
        ...db.tasksByClass,
        [classId]: (db.tasksByClass[classId] || []).filter((t) => t.id !== taskId),
      },
    });
  },

  async toggleTaskCompletion(classId, taskId, isDone) {
    const db = ensureDb();
    const session = readJson(SESSION_KEY, null);
    if (!session || !classId) return;

    const classPersonal = db.personalByClassAndUid[classId] || {};
    const mine = classPersonal[session.uid] || { completedTaskIds: [], attendanceBySubject: {} };
    const set = new Set(mine.completedTaskIds || []);
    if (isDone) set.add(taskId);
    else set.delete(taskId);

    commitDb({
      ...db,
      personalByClassAndUid: {
        ...db.personalByClassAndUid,
        [classId]: {
          ...classPersonal,
          [session.uid]: {
            ...mine,
            completedTaskIds: Array.from(set),
            updatedAt: new Date().toISOString(),
          },
        },
      },
    });
  },

  async updateAttendance(classId, subjectId, deltaAttended, deltaTotal) {
    const db = ensureDb();
    const session = readJson(SESSION_KEY, null);
    if (!session || !classId) return;

    const classPersonal = db.personalByClassAndUid[classId] || {};
    const mine = classPersonal[session.uid] || { completedTaskIds: [], attendanceBySubject: {} };
    const current = mine.attendanceBySubject?.[subjectId] || { attended: 0, total: 0 };

    const nextTotal = Math.max(0, current.total + deltaTotal);
    const nextAttended = Math.min(nextTotal, Math.max(0, current.attended + deltaAttended));

    commitDb({
      ...db,
      personalByClassAndUid: {
        ...db.personalByClassAndUid,
        [classId]: {
          ...classPersonal,
          [session.uid]: {
            ...mine,
            attendanceBySubject: {
              ...(mine.attendanceBySubject || {}),
              [subjectId]: { attended: nextAttended, total: nextTotal },
            },
            updatedAt: new Date().toISOString(),
          },
        },
      },
    });
  },

  async saveTeacherDefaults(prefs) {
    const current = readJson(PREFS_KEY, {});
    writeJson(PREFS_KEY, { ...current, ...prefs });
    notifyAll(listeners);
  },

  async signOut() {
    commitSession(null);
  },

  async resetDemoSandbox() {
    const fresh = buildDemoSeedState();
    writeJson(DB_KEY, fresh);
    commitSession(null);
  },
};
