import {
  buildSampleSandboxData,
  generateClassCode,
} from '../data/seedData.js';

const DB_KEY = 'classsync_v2_demo_db';
const TAB_SESSION_KEY = 'classsync_v2_tab_session';
const LAST_SESSION_KEY = 'classsync_v2_last_session';
const CHANNEL_NAME = 'classsync_v2_sync';

const bc =
  typeof window !== 'undefined' && 'BroadcastChannel' in window
    ? new window.BroadcastChannel(CHANNEL_NAME)
    : null;

function readDb() {
  try {
    const raw = window.localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          classrooms: parsed.classrooms || {},
          professors: parsed.professors || {},
          members: parsed.members || {},
          tasks: parsed.tasks || {},
          progress: parsed.progress || {},
          userJoined: parsed.userJoined || {},
        };
      }
    }
  } catch (err) {
    console.warn('[ClassSync DemoDB] Failed to read:', err);
  }
  return {
    classrooms: {},
    professors: {},
    members: {},
    tasks: {},
    progress: {},
    userJoined: {},
  };
}

function writeDb(db) {
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db));
    if (bc) {
      bc.postMessage({ type: 'db_updated', ts: Date.now() });
    }
  } catch (err) {
    console.warn('[ClassSync DemoDB] Failed to write:', err);
  }
}

function normalizeCode(code) {
  return String(code || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
}

function slugifyId(val) {
  return String(val || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

export const localStorageAdapter = {
  mode: 'demo',

  getCurrentSession() {
    try {
      const tabRaw = window.sessionStorage.getItem(TAB_SESSION_KEY);
      if (tabRaw) return JSON.parse(tabRaw);
      const lastRaw = window.localStorage.getItem(LAST_SESSION_KEY);
      if (lastRaw) return JSON.parse(lastRaw);
    } catch (_) {}
    return null;
  },

  saveCurrentSession(session) {
    try {
      const str = JSON.stringify(session);
      window.sessionStorage.setItem(TAB_SESSION_KEY, str);
      window.localStorage.setItem(LAST_SESSION_KEY, str);
    } catch (_) {}
  },

  clearCurrentSession() {
    try {
      window.sessionStorage.removeItem(TAB_SESSION_KEY);
      window.localStorage.removeItem(LAST_SESSION_KEY);
    } catch (_) {}
  },

  async signInProfessor({ isRegister, name, email, password, pin }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || '').trim() || 'Professor';
    const cleanPin = String(pin || password || '').trim();
    if (!cleanEmail) {
      throw new Error('Please enter your faculty email.');
    }
    if (!cleanPin || cleanPin.length < 4) {
      throw new Error('Please enter a Professor PIN / Password (at least 4 characters).');
    }

    const db = readDb();
    const uid = `prof_${slugifyId(cleanEmail)}`;
    const existing = db.professors[uid];

    if (isRegister) {
      if (existing) {
        throw new Error('A Professor account with this email already exists. Switch to Sign In.');
      }
      const profile = {
        uid,
        name: cleanName,
        email: cleanEmail,
        pin: cleanPin,
        createdAt: new Date().toISOString(),
      };
      db.professors[uid] = profile;
      writeDb(db);
      return { uid: profile.uid, name: profile.name, email: profile.email };
    }

    if (!existing) {
      // Allow first-time auto-setup only if no professor exists with this email? Better: ask to Register or match seeded demo
      throw new Error('Professor account not found. Click "Create Professor Account" first.');
    }
    if (existing.pin !== cleanPin) {
      throw new Error('Incorrect Professor PIN / Password.');
    }
    return { uid: existing.uid, name: existing.name, email: existing.email };
  },

  async signInStudent({ name, rollNumber }) {
    const cleanName = String(name || '').trim();
    const cleanRoll = String(rollNumber || '').trim().toUpperCase();
    const uid = `stu_${slugifyId(cleanRoll)}_${slugifyId(cleanName).slice(0, 12)}`;
    return {
      uid,
      name: cleanName,
      rollNumber: cleanRoll,
    };
  },

  async signOut() {
    this.clearCurrentSession();
  },

  async listProfessorClassrooms(professorUid) {
    const db = readDb();
    return Object.values(db.classrooms)
      .filter((c) => c.professorUid === professorUid)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async listAllDemoClassrooms() {
    const db = readDb();
    return Object.values(db.classrooms).map((c) => ({
      id: c.id,
      code: c.code,
      department: c.department,
      yearSemester: c.yearSemester,
      section: c.section,
      professorName: c.professorName,
    }));
  },

  async lookupClassroomByCode(code) {
    const cleanCode = normalizeCode(code);
    if (!cleanCode) return null;
    const db = readDb();
    const found = Object.values(db.classrooms).find(
      (c) => normalizeCode(c.code) === cleanCode
    );
    if (!found) return null;
    return {
      classId: found.id,
      code: found.code,
      department: found.department,
      yearSemester: found.yearSemester,
      section: found.section,
      professorName: found.professorName,
    };
  },

  async createClassroom({
    department,
    yearSemester,
    section,
    professorName,
    professorEmail,
    professorUid,
    subjects = [],
    timetable = [],
    demoPin = '1234',
  }) {
    const db = readDb();
    const existingCodes = new Set(
      Object.values(db.classrooms).map((c) => normalizeCode(c.code))
    );
    let code = generateClassCode(department, section);
    while (existingCodes.has(code)) {
      code = generateClassCode(department, section);
    }

    const now = new Date().toISOString();
    const classId = `cls_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const classroom = {
      id: classId,
      code,
      department: String(department || '').trim(),
      yearSemester: String(yearSemester || '').trim(),
      section: String(section || '').trim(),
      professorUid,
      professorName: String(professorName || '').trim() || 'Professor',
      professorEmail: String(professorEmail || '').trim(),
      demoPin: String(demoPin || '1234').trim(),
      defaultSubjectId: subjects[0]?.id || '',
      subjects,
      timetable,
      createdAt: now,
      updatedAt: now,
    };

    db.classrooms[classId] = classroom;
    db.members[classId] = db.members[classId] || {};
    db.tasks[classId] = db.tasks[classId] || [];
    writeDb(db);
    return classroom;
  },

  async updateClassroom(classId, patch) {
    const db = readDb();
    const existing = db.classrooms[classId];
    if (!existing) throw new Error('Classroom not found.');

    const updated = {
      ...existing,
      ...patch,
      id: existing.id,
      professorUid: existing.professorUid,
      updatedAt: new Date().toISOString(),
    };
    db.classrooms[classId] = updated;
    writeDb(db);
    return updated;
  },

  async regenerateClassCode(classId) {
    const db = readDb();
    const existing = db.classrooms[classId];
    if (!existing) throw new Error('Classroom not found.');

    const existingCodes = new Set(
      Object.values(db.classrooms).map((c) => normalizeCode(c.code))
    );
    let nextCode = generateClassCode(existing.department, existing.section);
    while (existingCodes.has(nextCode)) {
      nextCode = generateClassCode(existing.department, existing.section);
    }

    const updated = {
      ...existing,
      code: nextCode,
      updatedAt: new Date().toISOString(),
    };
    db.classrooms[classId] = updated;
    writeDb(db);
    return updated;
  },

  async requestJoinClassroom({ classCode, uid, name, rollNumber }) {
    const preview = await this.lookupClassroomByCode(classCode);
    if (!preview) {
      throw new Error(`No classroom found for code "${normalizeCode(classCode)}". Check the code with your Professor.`);
    }

    const db = readDb();
    const classId = preview.classId;
    db.members[classId] = db.members[classId] || {};
    const existing = db.members[classId][uid];
    const now = new Date().toISOString();

    let member;
    if (existing) {
      member = {
        ...existing,
        name: String(name || existing.name).trim(),
        rollNumber: String(rollNumber || existing.rollNumber).trim().toUpperCase(),
        updatedAt: now,
      };
    } else {
      member = {
        uid,
        classId,
        name: String(name || '').trim(),
        rollNumber: String(rollNumber || '').trim().toUpperCase(),
        role: 'student',
        status: 'pending',
        requestedAt: now,
        approvedAt: null,
        updatedAt: now,
      };
    }

    db.members[classId][uid] = member;
    db.userJoined[uid] = db.userJoined[uid] || {};
    db.userJoined[uid][classId] = {
      classId,
      code: preview.code,
      department: preview.department,
      yearSemester: preview.yearSemester,
      section: preview.section,
      professorName: preview.professorName,
    };

    writeDb(db);
    return { classPreview: preview, member };
  },

  async listStudentMemberships(uid) {
    const db = readDb();
    const joinedMap = db.userJoined[uid] || {};
    const results = [];

    for (const classId of Object.keys(joinedMap)) {
      const cls = db.classrooms[classId];
      const member = db.members[classId]?.[uid];
      if (!cls || !member) continue;
      results.push({
        classId,
        code: cls.code,
        department: cls.department,
        yearSemester: cls.yearSemester,
        section: cls.section,
        professorName: cls.professorName,
        status: member.status,
        role: member.role,
      });
    }
    return results;
  },

  subscribeClassroomBundle({ classId, uid, isProfessor }, onUpdate, onError) {
    const emit = () => {
      try {
        const db = readDb();
        const cls = db.classrooms[classId];
        if (!cls) {
          onError?.(new Error('Classroom no longer exists.'));
          return;
        }

        const classMembersMap = db.members[classId] || {};
        const myMember = isProfessor ? null : classMembersMap[uid] || null;
        const isApproved = isProfessor || myMember?.status === 'approved';

        const classPreview = {
          classId: cls.id,
          code: cls.code,
          department: cls.department,
          yearSemester: cls.yearSemester,
          section: cls.section,
          professorName: cls.professorName,
        };

        if (!isApproved) {
          onUpdate({
            classPreview,
            classroom: null,
            myMember,
            members: [],
            tasks: [],
            progress: { completedTaskIds: [], attendance: {} },
          });
          return;
        }

        const members = isProfessor
          ? Object.values(classMembersMap).sort(
              (a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime()
            )
          : [];

        const tasks = [...(db.tasks[classId] || [])].sort(
          (a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()
        );

        const progressKey = `${classId}__${uid}`;
        const progress = db.progress[progressKey] || {
          completedTaskIds: [],
          attendance: {},
        };

        onUpdate({
          classPreview,
          classroom: cls,
          myMember,
          members,
          tasks,
          progress,
        });
      } catch (err) {
        onError?.(err);
      }
    };

    emit();

    const onStorage = (e) => {
      if (e.key === DB_KEY) emit();
    };
    const onMessage = (e) => {
      if (e.data?.type === 'db_updated') emit();
    };

    window.addEventListener('storage', onStorage);
    if (bc) bc.addEventListener('message', onMessage);

    return () => {
      window.removeEventListener('storage', onStorage);
      if (bc) bc.removeEventListener('message', onMessage);
    };
  },

  async approveMember(classId, memberUid) {
    const db = readDb();
    const member = db.members[classId]?.[memberUid];
    if (!member) throw new Error('Student request not found.');
    const now = new Date().toISOString();
    db.members[classId][memberUid] = {
      ...member,
      status: 'approved',
      approvedAt: member.approvedAt || now,
      updatedAt: now,
    };
    writeDb(db);
    return db.members[classId][memberUid];
  },

  async rejectMember(classId, memberUid) {
    const db = readDb();
    const member = db.members[classId]?.[memberUid];
    if (!member) throw new Error('Student request not found.');
    db.members[classId][memberUid] = {
      ...member,
      status: 'rejected',
      role: 'student',
      updatedAt: new Date().toISOString(),
    };
    writeDb(db);
    return db.members[classId][memberUid];
  },

  async setMemberCrRole(classId, memberUid, isCr) {
    const db = readDb();
    const member = db.members[classId]?.[memberUid];
    if (!member) throw new Error('Member not found.');
    db.members[classId][memberUid] = {
      ...member,
      role: isCr ? 'cr' : 'student',
      updatedAt: new Date().toISOString(),
    };
    writeDb(db);
    return db.members[classId][memberUid];
  },

  async revokeMemberAccess(classId, memberUid) {
    return this.rejectMember(classId, memberUid);
  },

  async createTask(classId, task) {
    const db = readDb();
    const tasks = db.tasks[classId] || [];
    db.tasks[classId] = [task, ...tasks];
    writeDb(db);
    return task;
  },

  async deleteTask(classId, taskId) {
    const db = readDb();
    const tasks = db.tasks[classId] || [];
    db.tasks[classId] = tasks.filter((t) => t.id !== taskId);
    writeDb(db);
    return true;
  },

  async setTaskCompleted(classId, uid, taskId, isCompleted) {
    const db = readDb();
    const key = `${classId}__${uid}`;
    const existing = db.progress[key] || { completedTaskIds: [], attendance: {} };
    const nextSet = new Set(existing.completedTaskIds || []);
    if (isCompleted) nextSet.add(taskId);
    else nextSet.delete(taskId);

    const nextIds = Array.from(nextSet);
    db.progress[key] = {
      ...existing,
      completedTaskIds: nextIds,
      updatedAt: new Date().toISOString(),
    };
    writeDb(db);
    return nextIds;
  },

  async setSubjectAttendance(classId, uid, subjectId, attended, total) {
    const db = readDb();
    const key = `${classId}__${uid}`;
    const existing = db.progress[key] || { completedTaskIds: [], attendance: {} };
    const safeTotal = Math.max(0, Number(total) || 0);
    const safeAttended = Math.min(safeTotal, Math.max(0, Number(attended) || 0));

    db.progress[key] = {
      ...existing,
      attendance: {
        ...(existing.attendance || {}),
        [subjectId]: { attended: safeAttended, total: safeTotal },
      },
      updatedAt: new Date().toISOString(),
    };
    writeDb(db);
    return db.progress[key].attendance;
  },

  async seedDemoSandbox() {
    const db = readDb();
    const profUid = 'prof_professor_classsync_demo';
    const { classroom, tasks, members } = buildSampleSandboxData(profUid);

    db.professors[profUid] = {
      uid: profUid,
      name: classroom.professorName,
      email: classroom.professorEmail,
      pin: '1234',
      createdAt: new Date().toISOString(),
    };
    db.classrooms[classroom.id] = classroom;
    db.tasks[classroom.id] = tasks;
    db.members[classroom.id] = {};
    for (const m of members) {
      db.members[classroom.id][m.uid] = m;
      db.userJoined[m.uid] = db.userJoined[m.uid] || {};
      db.userJoined[m.uid][classroom.id] = {
        classId: classroom.id,
        code: classroom.code,
        department: classroom.department,
        yearSemester: classroom.yearSemester,
        section: classroom.section,
        professorName: classroom.professorName,
      };
    }

    writeDb(db);
    return {
      classroom,
      professorProfile: {
        uid: profUid,
        name: classroom.professorName,
        email: classroom.professorEmail,
      },
    };
  },
};
