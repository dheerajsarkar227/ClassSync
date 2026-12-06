import { isFirebaseConfigured } from '../config/firebaseConfig.js';
import { localStorageAdapter } from './storageAdapter.js';
import { firebaseAdapter } from './firebaseAdapter.js';

const activeAdapter = isFirebaseConfigured() ? firebaseAdapter : localStorageAdapter;

export const taskService = {
  getMode() {
    return activeAdapter.mode; // 'firebase' | 'demo'
  },

  getCurrentSession() {
    return activeAdapter.getCurrentSession();
  },

  saveCurrentSession(session) {
    return activeAdapter.saveCurrentSession(session);
  },

  clearCurrentSession() {
    return activeAdapter.clearCurrentSession();
  },

  async signInProfessor(credentials) {
    return activeAdapter.signInProfessor(credentials);
  },

  async signInStudent(profile) {
    return activeAdapter.signInStudent(profile);
  },

  async signOut() {
    return activeAdapter.signOut();
  },

  async listProfessorClassrooms(professorUid) {
    return activeAdapter.listProfessorClassrooms(professorUid);
  },

  async listAllDemoClassrooms() {
    return activeAdapter.listAllDemoClassrooms();
  },

  async lookupClassroomByCode(code) {
    return activeAdapter.lookupClassroomByCode(code);
  },

  async createClassroom(input) {
    return activeAdapter.createClassroom(input);
  },

  async updateClassroom(classId, patch) {
    return activeAdapter.updateClassroom(classId, patch);
  },

  async regenerateClassCode(classId) {
    return activeAdapter.regenerateClassCode(classId);
  },

  async requestJoinClassroom(input) {
    return activeAdapter.requestJoinClassroom(input);
  },

  async listStudentMemberships(uid) {
    return activeAdapter.listStudentMemberships(uid);
  },

  subscribeClassroomBundle(params, onUpdate, onError) {
    return activeAdapter.subscribeClassroomBundle(params, onUpdate, onError);
  },

  async approveMember(classId, memberUid) {
    return activeAdapter.approveMember(classId, memberUid);
  },

  async rejectMember(classId, memberUid) {
    return activeAdapter.rejectMember(classId, memberUid);
  },

  async setMemberCrRole(classId, memberUid, isCr) {
    return activeAdapter.setMemberCrRole(classId, memberUid, isCr);
  },

  async revokeMemberAccess(classId, memberUid) {
    return activeAdapter.revokeMemberAccess(classId, memberUid);
  },

  async publishTask(classId, input, actor) {
    const cleanSteps = (input.steps || [])
      .map((step) => String(step || '').trim())
      .filter(Boolean)
      .slice(0, 3);

    const newTask = {
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      subjectId: input.subjectId || '',
      type: input.type || 'assignment',
      title: String(input.title || '').trim(),
      steps: cleanSteps.length > 0 ? cleanSteps : ['Check instructions with subject faculty'],
      dueAt: input.dueAt,
      attachmentUrl: String(input.attachmentUrl || '').trim(),
      attachmentLabel: String(input.attachmentLabel || '').trim() || 'Reference Link',
      postedBy: String(input.postedBy || actor?.name || 'Faculty / CR').trim(),
      postedByUid: actor?.uid || '',
      postedByRole: actor?.role === 'professor' ? 'professor' : 'cr',
      createdAt: new Date().toISOString(),
    };

    return activeAdapter.createTask(classId, newTask);
  },

  async removeTask(classId, taskId) {
    return activeAdapter.deleteTask(classId, taskId);
  },

  async toggleTaskCompletion(classId, uid, taskId, nextCompleted) {
    return activeAdapter.setTaskCompleted(classId, uid, taskId, nextCompleted);
  },

  async setSubjectAttendance(classId, uid, subjectId, attended, total) {
    return activeAdapter.setSubjectAttendance(classId, uid, subjectId, attended, total);
  },

  async seedDemoSandbox() {
    return activeAdapter.seedDemoSandbox();
  },
};
