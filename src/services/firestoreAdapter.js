import { getFirebaseClients } from './firebaseClient.js';
import { generateClassCode } from '../data/seedData.js';

const HINT_KEY = 'classsync_v2_cloud_hint';
const PREFS_KEY = 'classsync_v2_teacher_prefs';

function readHint() {
  try {
    const raw = window.localStorage.getItem(HINT_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function writeHint(hint) {
  try {
    window.localStorage.setItem(HINT_KEY, JSON.stringify(hint));
  } catch (_) {}
}

/**
 * Firebase Firestore + Firebase Auth adapter strictly aligned with firestore.rules:
 * - Professors sign in with Email/Password and list classrooms where professorUid == uid.
 * - Students/CRs sign in anonymously (or Email/Password) and look up single classCodes/{code}.
 * - Students subscribe ONLY to their own members/{uid} doc (never listing members collection).
 */
export const firestoreAdapter = {
  isCloudMode: true,

  subscribe(callback) {
    let disposed = false;
    let unsubAuth = () => {};
    let unsubRoom = () => {};
    let unsubMembers = () => {};
    let unsubTasks = () => {};
    let unsubPersonal = () => {};
    let unsubProfRooms = () => {};

    const state = {
      isCloudMode: true,
      session: null,
      classroom: null,
      professorClassrooms: [],
      members: [],
      myMembership: null,
      tasks: [],
      personal: { completedTaskIds: [], attendanceBySubject: {} },
      teacherPrefs: (() => {
        try {
          return JSON.parse(window.localStorage.getItem(PREFS_KEY) || '{}');
        } catch (_) {
          return {};
        }
      })(),
      demoAccounts: null,
      pendingJoinMeta: null,
    };

    const emit = () => {
      if (!disposed) callback({ ...state });
    };

    const clearClassListeners = () => {
      unsubRoom();
      unsubMembers();
      unsubTasks();
      unsubPersonal();
      unsubRoom = () => {};
      unsubMembers = () => {};
      unsubTasks = () => {};
      unsubPersonal = () => {};
    };

    const attachClassListeners = (sdk, uid, portalRole, classId) => {
      clearClassListeners();
      if (!classId) {
        state.classroom = null;
        state.members = [];
        state.myMembership = null;
        state.tasks = [];
        emit();
        return;
      }

      const { db, fsMod } = sdk;
      const { doc, collection, onSnapshot, query, orderBy } = fsMod;

      const startFeedAndPersonal = () => {
        unsubRoom();
        unsubRoom = onSnapshot(doc(db, 'classrooms', classId), (snap) => {
          state.classroom = snap.exists() ? { id: snap.id, ...snap.data() } : null;
          emit();
        });

        unsubTasks();
        unsubTasks = onSnapshot(
          query(collection(db, 'classrooms', classId, 'tasks'), orderBy('dueAt', 'asc')),
          (snap) => {
            state.tasks = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            emit();
          }
        );

        unsubPersonal();
        unsubPersonal = onSnapshot(
          doc(db, 'classrooms', classId, 'members', uid, 'personal', 'state'),
          (snap) => {
            state.personal = snap.exists()
              ? snap.data()
              : { completedTaskIds: [], attendanceBySubject: {} };
            emit();
          }
        );
      };

      if (portalRole === 'professor') {
        startFeedAndPersonal();
        unsubMembers = onSnapshot(collection(db, 'classrooms', classId, 'members'), (snap) => {
          state.members = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          emit();
        });
      } else {
        // Student/CR strictly reads ONLY their own member doc first (anti-intruder rule)
        unsubMembers = onSnapshot(doc(db, 'classrooms', classId, 'members', uid), (snap) => {
          state.myMembership = snap.exists() ? { id: snap.id, ...snap.data() } : null;
          if (state.myMembership?.status === 'approved') {
            startFeedAndPersonal();
          } else {
            unsubRoom();
            unsubTasks();
            unsubPersonal();
            state.classroom = state.pendingJoinMeta || null;
            state.tasks = [];
            emit();
          }
        });
      }
    };

    getFirebaseClients().then((sdk) => {
      if (!sdk || disposed) {
        emit();
        return;
      }
      const { auth, db, authMod, fsMod } = sdk;

      unsubAuth = authMod.onAuthStateChanged(auth, (user) => {
        clearClassListeners();
        unsubProfRooms();

        if (!user) {
          state.session = null;
          state.classroom = null;
          state.professorClassrooms = [];
          state.members = [];
          state.myMembership = null;
          state.tasks = [];
          emit();
          return;
        }

        const hint = readHint();
        const portalRole = user.isAnonymous ? 'student' : hint.portalRole || 'professor';
        state.pendingJoinMeta = hint.pendingJoinMeta || null;
        state.session = {
          uid: user.uid,
          name: hint.name || user.displayName || (portalRole === 'professor' ? 'Professor' : 'Student'),
          email: user.email || hint.email || '',
          rollNumber: hint.rollNumber || '',
          portalRole,
          activeClassId: hint.activeClassId || null,
        };

        if (portalRole === 'professor') {
          const q = fsMod.query(
            fsMod.collection(db, 'classrooms'),
            fsMod.where('professorUid', '==', user.uid)
          );
          unsubProfRooms = fsMod.onSnapshot(q, (snap) => {
            state.professorClassrooms = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            const nextActive =
              state.session.activeClassId &&
              state.professorClassrooms.some((c) => c.id === state.session.activeClassId)
                ? state.session.activeClassId
                : state.professorClassrooms[0]?.id || null;

            if (nextActive !== state.session.activeClassId) {
              state.session.activeClassId = nextActive;
              writeHint({ ...readHint(), activeClassId: nextActive });
              attachClassListeners(sdk, user.uid, portalRole, nextActive);
            } else if (!state.classroom && nextActive) {
              attachClassListeners(sdk, user.uid, portalRole, nextActive);
            } else {
              emit();
            }
          });
        } else {
          attachClassListeners(sdk, user.uid, 'student', state.session.activeClassId);
        }
      });
    });

    return () => {
      disposed = true;
      unsubAuth();
      unsubProfRooms();
      clearClassListeners();
    };
  },

  async signInProfessor({ name, email, password, isSignUp }) {
    const sdk = await getFirebaseClients();
    if (!sdk) throw new Error('Firebase is not configured.');
    const { auth, authMod } = sdk;

    let cred;
    if (isSignUp) {
      cred = await authMod.createUserWithEmailAndPassword(auth, email.trim(), password);
      if (name && cred.user) {
        await authMod.updateProfile(cred.user, { displayName: name.trim() });
      }
    } else {
      cred = await authMod.signInWithEmailAndPassword(auth, email.trim(), password);
    }

    writeHint({
      ...readHint(),
      portalRole: 'professor',
      name: name?.trim() || cred.user.displayName || 'Professor',
      email: cred.user.email,
    });
  },

  async switchActiveClassroom(classId) {
    writeHint({ ...readHint(), activeClassId: classId });
    window.location.reload();
  },

  async createClassroom({ department, academicYear, semester, section, professorName, subjects = [], timetable = null }) {
    const sdk = await getFirebaseClients();
    const { auth, db, fsMod } = sdk;
    const user = auth.currentUser;
    if (!user) throw new Error('Sign in as Professor first.');

    let code = generateClassCode(department, section);
    const existingCodeSnap = await fsMod.getDoc(fsMod.doc(db, 'classCodes', code));
    if (existingCodeSnap.exists()) {
      code = generateClassCode(department, section);
    }

    const classRef = fsMod.doc(fsMod.collection(db, 'classrooms'));
    const nowIso = new Date().toISOString();
    const profName = String(professorName || user.displayName || 'Professor').trim();

    const classroomPayload = {
      classCode: code,
      department: String(department || '').trim(),
      academicYear: String(academicYear || '').trim(),
      semester: String(semester || '').trim(),
      section: String(section || '').trim(),
      professorUid: user.uid,
      professorName: profName,
      subjects,
      timetable: timetable || { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [] },
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await fsMod.setDoc(classRef, classroomPayload);
    await fsMod.setDoc(fsMod.doc(db, 'classCodes', code), {
      classId: classRef.id,
      department: classroomPayload.department,
      academicYear: classroomPayload.academicYear,
      semester: classroomPayload.semester,
      section: classroomPayload.section,
      professorName: profName,
      ownerUid: user.uid,
    });

    writeHint({ ...readHint(), portalRole: 'professor', name: profName, activeClassId: classRef.id });
    return { id: classRef.id, ...classroomPayload };
  },

  async updateClassroom(classId, patch) {
    const sdk = await getFirebaseClients();
    const { db, fsMod } = sdk;
    const roomRef = fsMod.doc(db, 'classrooms', classId);
    const snap = await fsMod.getDoc(roomRef);
    if (!snap.exists()) throw new Error('Classroom not found.');
    const existing = snap.data();

    await fsMod.updateDoc(roomRef, {
      ...patch,
      updatedAt: new Date().toISOString(),
    });

    if (existing.classCode) {
      await fsMod.updateDoc(fsMod.doc(db, 'classCodes', existing.classCode), {
        department: patch.department ?? existing.department,
        academicYear: patch.academicYear ?? existing.academicYear,
        semester: patch.semester ?? existing.semester,
        section: patch.section ?? existing.section,
        professorName: patch.professorName ?? existing.professorName,
      });
    }
  },

  async joinClassroomByCode({ name, rollNumber, email, classCode }) {
    const sdk = await getFirebaseClients();
    const { auth, db, authMod, fsMod } = sdk;
    let user = auth.currentUser;
    if (!user) {
      const cred = await authMod.signInAnonymously(auth);
      user = cred.user;
    }

    const cleanCode = String(classCode || '').trim().toUpperCase();
    const codeSnap = await fsMod.getDoc(fsMod.doc(db, 'classCodes', cleanCode));
    if (!codeSnap.exists()) {
      throw new Error(`Class code "${cleanCode}" not found. Check with your Professor or CR.`);
    }

    const codeMeta = codeSnap.data();
    const classId = codeMeta.classId;
    const nowIso = new Date().toISOString();
    const cleanEmail = String(email || '').trim().toLowerCase();

    await fsMod.setDoc(fsMod.doc(db, 'classrooms', classId, 'members', user.uid), {
      uid: user.uid,
      name: String(name || '').trim(),
      rollNumber: String(rollNumber || '').trim(),
      email: cleanEmail,
      status: 'pending',
      role: 'student',
      requestedAt: nowIso,
      updatedAt: nowIso,
    });

    writeHint({
      portalRole: 'student',
      name: String(name || '').trim(),
      rollNumber: String(rollNumber || '').trim(),
      email: cleanEmail,
      activeClassId: classId,
      pendingJoinMeta: {
        id: classId,
        classCode: cleanCode,
        department: codeMeta.department,
        academicYear: codeMeta.academicYear,
        semester: codeMeta.semester,
        section: codeMeta.section,
        professorName: codeMeta.professorName,
      },
    });
  },

  async updateMemberStatus(classId, targetUid, status) {
    const sdk = await getFirebaseClients();
    const { db, fsMod } = sdk;
    const patch = {
      status,
      updatedAt: new Date().toISOString(),
    };
    if (status !== 'approved') {
      patch.role = 'student';
    }
    await fsMod.updateDoc(fsMod.doc(db, 'classrooms', classId, 'members', targetUid), patch);
  },

  async updateMemberRole(classId, targetUid, role) {
    const sdk = await getFirebaseClients();
    const { db, fsMod } = sdk;
    await fsMod.updateDoc(fsMod.doc(db, 'classrooms', classId, 'members', targetUid), {
      role,
      updatedAt: new Date().toISOString(),
    });
  },

  async removeMember(classId, targetUid) {
    const sdk = await getFirebaseClients();
    const { auth, db, fsMod } = sdk;
    await fsMod.deleteDoc(fsMod.doc(db, 'classrooms', classId, 'members', targetUid));
    if (auth.currentUser?.uid === targetUid) {
      await this.signOut();
    }
  },

  async publishTask(classId, input) {
    const sdk = await getFirebaseClients();
    const { auth, db, fsMod } = sdk;
    const user = auth.currentUser;
    if (!user) throw new Error('Not authenticated.');

    const cleanSteps = (input.steps || [])
      .map((s) => String(s || '').trim())
      .filter(Boolean)
      .slice(0, 3);

    const payload = {
      subjectId: input.subjectId,
      type: input.type || 'assignment',
      title: String(input.title || '').trim(),
      steps: cleanSteps.length > 0 ? cleanSteps : ['Check details with subject faculty'],
      dueAt: input.dueAt,
      attachmentUrl: String(input.attachmentUrl || '').trim(),
      attachmentLabel: String(input.attachmentLabel || '').trim() || 'Open Reference / Link',
      postedBy: String(input.postedBy || 'Faculty').trim(),
      postedByUid: user.uid,
      createdAt: new Date().toISOString(),
    };

    const ref = await fsMod.addDoc(fsMod.collection(db, 'classrooms', classId, 'tasks'), payload);
    return { id: ref.id, ...payload };
  },

  async deleteTask(classId, taskId) {
    const sdk = await getFirebaseClients();
    const { db, fsMod } = sdk;
    await fsMod.deleteDoc(fsMod.doc(db, 'classrooms', classId, 'tasks', taskId));
  },

  async toggleTaskCompletion(classId, taskId, isDone) {
    const sdk = await getFirebaseClients();
    const { auth, db, fsMod } = sdk;
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const ref = fsMod.doc(db, 'classrooms', classId, 'members', uid, 'personal', 'state');
    const snap = await fsMod.getDoc(ref);
    const data = snap.exists() ? snap.data() : { completedTaskIds: [], attendanceBySubject: {} };
    const set = new Set(data.completedTaskIds || []);
    if (isDone) set.add(taskId);
    else set.delete(taskId);
    await fsMod.setDoc(
      ref,
      {
        ...data,
        completedTaskIds: Array.from(set),
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  },

  async updateAttendance(classId, subjectId, deltaAttended, deltaTotal) {
    const sdk = await getFirebaseClients();
    const { auth, db, fsMod } = sdk;
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const ref = fsMod.doc(db, 'classrooms', classId, 'members', uid, 'personal', 'state');
    const snap = await fsMod.getDoc(ref);
    const data = snap.exists() ? snap.data() : { completedTaskIds: [], attendanceBySubject: {} };
    const current = data.attendanceBySubject?.[subjectId] || { attended: 0, total: 0 };
    const nextTotal = Math.max(0, current.total + deltaTotal);
    const nextAttended = Math.min(nextTotal, Math.max(0, current.attended + deltaAttended));

    await fsMod.setDoc(
      ref,
      {
        ...data,
        attendanceBySubject: {
          ...(data.attendanceBySubject || {}),
          [subjectId]: { attended: nextAttended, total: nextTotal },
        },
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  },

  async saveTeacherDefaults(prefs) {
    try {
      const current = JSON.parse(window.localStorage.getItem(PREFS_KEY) || '{}');
      window.localStorage.setItem(PREFS_KEY, JSON.stringify({ ...current, ...prefs }));
    } catch (_) {}
  },

  async signOut() {
    const sdk = await getFirebaseClients();
    try {
      window.localStorage.removeItem(HINT_KEY);
    } catch (_) {}
    if (sdk) {
      await sdk.authMod.signOut(sdk.auth);
    }
  },
};
