import { firebaseConfig, isFirebaseConfigured } from '../config/firebaseConfig.js';
import { generateClassCode } from '../data/seedData.js';

const FIREBASE_CDN_BASE = 'https://www.gstatic.com/firebasejs/10.14.1';
const TAB_SESSION_KEY = 'classsync_v2_fb_session';

let sdkPromise = null;

async function getFirebaseSdk() {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase is not configured in src/config/firebaseConfig.js.');
  }
  if (!sdkPromise) {
    sdkPromise = (async () => {
      const [appMod, authMod, fsMod] = await Promise.all([
        import(`${FIREBASE_CDN_BASE}/firebase-app.js`),
        import(`${FIREBASE_CDN_BASE}/firebase-auth.js`),
        import(`${FIREBASE_CDN_BASE}/firebase-firestore.js`),
      ]);
      const existingApps = appMod.getApps();
      const app =
        existingApps.length > 0
          ? existingApps[0]
          : appMod.initializeApp(firebaseConfig);
      const auth = authMod.getAuth(app);
      const db = fsMod.getFirestore(app);
      return { app, auth, db, authMod, fsMod };
    })();
  }
  return sdkPromise;
}

function normalizeCode(code) {
  return String(code || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
}

export const firebaseAdapter = {
  mode: 'firebase',

  getCurrentSession() {
    try {
      const raw = window.localStorage.getItem(TAB_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  },

  saveCurrentSession(session) {
    try {
      window.localStorage.setItem(TAB_SESSION_KEY, JSON.stringify(session));
    } catch (_) {}
  },

  clearCurrentSession() {
    try {
      window.localStorage.removeItem(TAB_SESSION_KEY);
    } catch (_) {}
  },

  async signInProfessor({ isRegister, name, email, password }) {
    const { auth, authMod } = await getFirebaseSdk();
    const cleanEmail = String(email || '').trim();
    const cleanPass = String(password || '');
    const cleanName = String(name || '').trim() || 'Professor';

    let cred;
    if (isRegister) {
      cred = await authMod.createUserWithEmailAndPassword(auth, cleanEmail, cleanPass);
      if (cleanName) {
        await authMod.updateProfile(cred.user, { displayName: cleanName });
      }
    } else {
      cred = await authMod.signInWithEmailAndPassword(auth, cleanEmail, cleanPass);
    }

    return {
      uid: cred.user.uid,
      name: cred.user.displayName || cleanName,
      email: cred.user.email || cleanEmail,
    };
  },

  async signInStudent({ name, rollNumber }) {
    const { auth, authMod } = await getFirebaseSdk();
    let user = auth.currentUser;
    if (!user) {
      const cred = await authMod.signInAnonymously(auth);
      user = cred.user;
    }
    return {
      uid: user.uid,
      name: String(name || '').trim(),
      rollNumber: String(rollNumber || '').trim().toUpperCase(),
    };
  },

  async signOut() {
    try {
      const { auth, authMod } = await getFirebaseSdk();
      await authMod.signOut(auth);
    } catch (_) {}
    this.clearCurrentSession();
  },

  async listProfessorClassrooms(professorUid) {
    const { db, fsMod } = await getFirebaseSdk();
    const q = fsMod.query(
      fsMod.collection(db, 'classrooms'),
      fsMod.where('professorUid', '==', professorUid)
    );
    const snap = await fsMod.getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async listAllDemoClassrooms() {
    return [];
  },

  async lookupClassroomByCode(code) {
    const cleanCode = normalizeCode(code);
    if (!cleanCode) return null;
    const { db, fsMod } = await getFirebaseSdk();
    const snap = await fsMod.getDoc(fsMod.doc(db, 'classCodes', cleanCode));
    if (!snap.exists()) return null;
    return snap.data();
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
  }) {
    const { db, fsMod } = await getFirebaseSdk();

    let code = generateClassCode(department, section);
    for (let i = 0; i < 5; i += 1) {
      const existing = await this.lookupClassroomByCode(code);
      if (!existing) break;
      code = generateClassCode(department, section);
    }

    const now = new Date().toISOString();
    const classRef = fsMod.doc(fsMod.collection(db, 'classrooms'));
    const classId = classRef.id;

    const classroom = {
      id: classId,
      code,
      department: String(department || '').trim(),
      yearSemester: String(yearSemester || '').trim(),
      section: String(section || '').trim(),
      professorUid,
      professorName: String(professorName || '').trim() || 'Professor',
      professorEmail: String(professorEmail || '').trim(),
      defaultSubjectId: subjects[0]?.id || '',
      subjects,
      timetable,
      createdAt: now,
      updatedAt: now,
    };

    const batch = fsMod.writeBatch(db);
    batch.set(classRef, classroom);
    batch.set(fsMod.doc(db, 'classCodes', code), {
      classId,
      code,
      department: classroom.department,
      yearSemester: classroom.yearSemester,
      section: classroom.section,
      professorName: classroom.professorName,
      professorUid,
      updatedAt: now,
    });
    await batch.commit();

    return classroom;
  },

  async updateClassroom(classId, patch) {
    const { db, fsMod } = await getFirebaseSdk();
    const classRef = fsMod.doc(db, 'classrooms', classId);
    const snap = await fsMod.getDoc(classRef);
    if (!snap.exists()) throw new Error('Classroom not found.');

    const existing = snap.data();
    const now = new Date().toISOString();
    const merged = {
      ...existing,
      ...patch,
      id: classId,
      professorUid: existing.professorUid,
      updatedAt: now,
    };

    const batch = fsMod.writeBatch(db);
    batch.set(classRef, merged, { merge: true });
    batch.set(
      fsMod.doc(db, 'classCodes', merged.code),
      {
        classId,
        code: merged.code,
        department: merged.department,
        yearSemester: merged.yearSemester,
        section: merged.section,
        professorName: merged.professorName,
        professorUid: existing.professorUid,
        updatedAt: now,
      },
      { merge: true }
    );
    await batch.commit();
    return merged;
  },

  async regenerateClassCode(classId) {
    const { db, fsMod } = await getFirebaseSdk();
    const classRef = fsMod.doc(db, 'classrooms', classId);
    const snap = await fsMod.getDoc(classRef);
    if (!snap.exists()) throw new Error('Classroom not found.');
    const existing = snap.data();

    let nextCode = generateClassCode(existing.department, existing.section);
    for (let i = 0; i < 5; i += 1) {
      const taken = await this.lookupClassroomByCode(nextCode);
      if (!taken) break;
      nextCode = generateClassCode(existing.department, existing.section);
    }

    const now = new Date().toISOString();
    const batch = fsMod.writeBatch(db);
    if (existing.code) {
      batch.delete(fsMod.doc(db, 'classCodes', existing.code));
    }
    batch.update(classRef, { code: nextCode, updatedAt: now });
    batch.set(fsMod.doc(db, 'classCodes', nextCode), {
      classId,
      code: nextCode,
      department: existing.department,
      yearSemester: existing.yearSemester,
      section: existing.section,
      professorName: existing.professorName,
      professorUid: existing.professorUid,
      updatedAt: now,
    });
    await batch.commit();

    return { ...existing, code: nextCode, updatedAt: now };
  },

  async requestJoinClassroom({ classCode, uid, name, rollNumber }) {
    const { db, fsMod } = await getFirebaseSdk();
    const preview = await this.lookupClassroomByCode(classCode);
    if (!preview) {
      throw new Error(`No classroom found for code "${normalizeCode(classCode)}".`);
    }

    const classId = preview.classId;
    const memberRef = fsMod.doc(db, 'classrooms', classId, 'members', uid);
    const existingSnap = await fsMod.getDoc(memberRef);
    const now = new Date().toISOString();

    let member;
    if (existingSnap.exists()) {
      member = existingSnap.data();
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
      await fsMod.setDoc(memberRef, member);
    }

    await fsMod.setDoc(
      fsMod.doc(db, 'users', uid, 'joinedClasses', classId),
      {
        classId,
        code: preview.code,
        department: preview.department,
        yearSemester: preview.yearSemester,
        section: preview.section,
        professorName: preview.professorName,
        updatedAt: now,
      },
      { merge: true }
    );

    return { classPreview: preview, member };
  },

  async listStudentMemberships(uid) {
    const { db, fsMod } = await getFirebaseSdk();
    const snap = await fsMod.getDocs(fsMod.collection(db, 'users', uid, 'joinedClasses'));
    const items = [];
    for (const d of snap.docs) {
      const data = d.data();
      let status = 'pending';
      let role = 'student';
      try {
        const mSnap = await fsMod.getDoc(
          fsMod.doc(db, 'classrooms', data.classId, 'members', uid)
        );
        if (mSnap.exists()) {
          status = mSnap.data().status;
          role = mSnap.data().role;
        }
      } catch (_) {}
      items.push({ ...data, status, role });
    }
    return items;
  },

  subscribeClassroomBundle({ classId, uid, isProfessor }, onUpdate, onError) {
    let active = true;
    const unsubs = [];

    const state = {
      classPreview: null,
      classroom: null,
      myMember: null,
      members: [],
      tasks: [],
      progress: { completedTaskIds: [], attendance: {} },
    };

    const emit = () => {
      if (active) onUpdate({ ...state });
    };

    (async () => {
      try {
        const { db, fsMod } = await getFirebaseSdk();

        const attachApprovedListeners = () => {
          if (state._approvedAttached) return;
          state._approvedAttached = true;

          unsubs.push(
            fsMod.onSnapshot(
              fsMod.doc(db, 'classrooms', classId),
              (snap) => {
                if (snap.exists()) {
                  const data = { id: snap.id, ...snap.data() };
                  state.classroom = data;
                  state.classPreview = {
                    classId: data.id,
                    code: data.code,
                    department: data.department,
                    yearSemester: data.yearSemester,
                    section: data.section,
                    professorName: data.professorName,
                  };
                  emit();
                }
              },
              (err) => onError?.(err)
            )
          );

          unsubs.push(
            fsMod.onSnapshot(
              fsMod.collection(db, 'classrooms', classId, 'tasks'),
              (snap) => {
                state.tasks = snap.docs
                  .map((d) => ({ id: d.id, ...d.data() }))
                  .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
                emit();
              },
              (err) => onError?.(err)
            )
          );

          if (isProfessor) {
            unsubs.push(
              fsMod.onSnapshot(
                fsMod.collection(db, 'classrooms', classId, 'members'),
                (snap) => {
                  state.members = snap.docs
                    .map((d) => d.data())
                    .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
                  emit();
                },
                (err) => onError?.(err)
              )
            );
          } else {
            unsubs.push(
              fsMod.onSnapshot(
                fsMod.doc(db, 'classrooms', classId, 'studentProgress', uid),
                (snap) => {
                  state.progress = snap.exists()
                    ? snap.data()
                    : { completedTaskIds: [], attendance: {} };
                  emit();
                },
                (err) => onError?.(err)
              )
            );
          }
        };

        if (isProfessor) {
          attachApprovedListeners();
        } else {
          // Listen ONLY to own membership doc first (anti-intruder isolation)
          unsubs.push(
            fsMod.onSnapshot(
              fsMod.doc(db, 'classrooms', classId, 'members', uid),
              async (snap) => {
                state.myMember = snap.exists() ? snap.data() : null;
                if (!state.classPreview) {
                  try {
                    const joinedSnap = await fsMod.getDoc(
                      fsMod.doc(db, 'users', uid, 'joinedClasses', classId)
                    );
                    if (joinedSnap.exists()) {
                      state.classPreview = joinedSnap.data();
                    }
                  } catch (_) {}
                }
                if (state.myMember?.status === 'approved') {
                  attachApprovedListeners();
                } else {
                  state.classroom = null;
                  state.tasks = [];
                  emit();
                }
              },
              (err) => onError?.(err)
            )
          );
        }
      } catch (err) {
        onError?.(err);
      }
    })();

    return () => {
      active = false;
      unsubs.forEach((u) => {
        try {
          u();
        } catch (_) {}
      });
    };
  },

  async approveMember(classId, memberUid) {
    const { db, fsMod } = await getFirebaseSdk();
    const now = new Date().toISOString();
    await fsMod.updateDoc(fsMod.doc(db, 'classrooms', classId, 'members', memberUid), {
      status: 'approved',
      approvedAt: now,
      updatedAt: now,
    });
  },

  async rejectMember(classId, memberUid) {
    const { db, fsMod } = await getFirebaseSdk();
    await fsMod.updateDoc(fsMod.doc(db, 'classrooms', classId, 'members', memberUid), {
      status: 'rejected',
      role: 'student',
      updatedAt: new Date().toISOString(),
    });
  },

  async setMemberCrRole(classId, memberUid, isCr) {
    const { db, fsMod } = await getFirebaseSdk();
    await fsMod.updateDoc(fsMod.doc(db, 'classrooms', classId, 'members', memberUid), {
      role: isCr ? 'cr' : 'student',
      updatedAt: new Date().toISOString(),
    });
  },

  async revokeMemberAccess(classId, memberUid) {
    return this.rejectMember(classId, memberUid);
  },

  async createTask(classId, task) {
    const { db, fsMod } = await getFirebaseSdk();
    const ref = fsMod.doc(db, 'classrooms', classId, 'tasks', task.id);
    await fsMod.setDoc(ref, task);
    return task;
  },

  async deleteTask(classId, taskId) {
    const { db, fsMod } = await getFirebaseSdk();
    await fsMod.deleteDoc(fsMod.doc(db, 'classrooms', classId, 'tasks', taskId));
    return true;
  },

  async setTaskCompleted(classId, uid, taskId, isCompleted) {
    const { db, fsMod } = await getFirebaseSdk();
    const ref = fsMod.doc(db, 'classrooms', classId, 'studentProgress', uid);
    const snap = await fsMod.getDoc(ref);
    const existing = snap.exists() ? snap.data() : { completedTaskIds: [], attendance: {} };
    const nextSet = new Set(existing.completedTaskIds || []);
    if (isCompleted) nextSet.add(taskId);
    else nextSet.delete(taskId);

    const nextIds = Array.from(nextSet);
    await fsMod.setDoc(
      ref,
      {
        ...existing,
        completedTaskIds: nextIds,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
    return nextIds;
  },

  async setSubjectAttendance(classId, uid, subjectId, attended, total) {
    const { db, fsMod } = await getFirebaseSdk();
    const ref = fsMod.doc(db, 'classrooms', classId, 'studentProgress', uid);
    const snap = await fsMod.getDoc(ref);
    const existing = snap.exists() ? snap.data() : { completedTaskIds: [], attendance: {} };
    const safeTotal = Math.max(0, Number(total) || 0);
    const safeAttended = Math.min(safeTotal, Math.max(0, Number(attended) || 0));

    const nextAttendance = {
      ...(existing.attendance || {}),
      [subjectId]: { attended: safeAttended, total: safeTotal },
    };

    await fsMod.setDoc(
      ref,
      {
        ...existing,
        attendance: nextAttendance,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
    return nextAttendance;
  },

  async seedDemoSandbox() {
    throw new Error('Sample sandbox is only available in Demo Mode.');
  },
};
