export const SUBJECT_ACCENTS = {
  blue: {
    id: 'blue',
    label: 'Blue',
    badgeClass:
      'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800/80',
    dotClass: 'bg-blue-500',
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald',
    badgeClass:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800/80',
    dotClass: 'bg-emerald-500',
  },
  purple: {
    id: 'purple',
    label: 'Purple',
    badgeClass:
      'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/60 dark:text-purple-200 dark:border-purple-800/80',
    dotClass: 'bg-purple-500',
  },
  amber: {
    id: 'amber',
    label: 'Amber',
    badgeClass:
      'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800/80',
    dotClass: 'bg-amber-500',
  },
  cyan: {
    id: 'cyan',
    label: 'Cyan',
    badgeClass:
      'bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-200 dark:border-cyan-800/80',
    dotClass: 'bg-cyan-500',
  },
  rose: {
    id: 'rose',
    label: 'Rose',
    badgeClass:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800/80',
    dotClass: 'bg-rose-500',
  },
};

export function getAccentClasses(accentId = 'blue') {
  return SUBJECT_ACCENTS[accentId] || SUBJECT_ACCENTS.blue;
}

export const DEPARTMENT_SUGGESTIONS = [
  'Computer Science & Engineering (CSE)',
  'CSE (Data Science)',
  'Information Technology (IT)',
  'Electronics & Communication (ECE)',
  'Mechanical Engineering',
  'Civil Engineering',
  'Artificial Intelligence & Machine Learning',
];

export const YEAR_SEMESTER_SUGGESTIONS = [
  { academicYear: '1st Year', semester: 'Sem 1' },
  { academicYear: '1st Year', semester: 'Sem 2' },
  { academicYear: '2nd Year', semester: 'Sem 3' },
  { academicYear: '2nd Year', semester: 'Sem 4' },
  { academicYear: '3rd Year', semester: 'Sem 5' },
  { academicYear: '3rd Year', semester: 'Sem 6' },
  { academicYear: '4th Year', semester: 'Sem 7' },
  { academicYear: '4th Year', semester: 'Sem 8' },
];

export const WEEKDAYS = [
  { id: 'mon', label: 'Mon', full: 'Monday' },
  { id: 'tue', label: 'Tue', full: 'Tuesday' },
  { id: 'wed', label: 'Wed', full: 'Wednesday' },
  { id: 'thu', label: 'Thu', full: 'Thursday' },
  { id: 'fri', label: 'Fri', full: 'Friday' },
  { id: 'sat', label: 'Sat', full: 'Saturday' },
];

export const TASK_TYPES = [
  {
    id: 'assignment',
    label: 'Assignment',
    pluralLabel: 'Assignments',
    badgeClass:
      'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-200',
  },
  {
    id: 'lab-manual',
    label: 'Lab Manual',
    pluralLabel: 'Lab Manuals',
    badgeClass:
      'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200',
  },
  {
    id: 'practical',
    label: 'Practical',
    pluralLabel: 'Practicals',
    badgeClass:
      'bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-200',
  },
  {
    id: 'notice',
    label: 'Class Notice',
    pluralLabel: 'Notices',
    badgeClass:
      'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
  },
];

export const QUICK_TEMPLATES = [
  {
    id: 'lab-manual-range',
    label: 'Lab Manual Exp [X] to [Y]',
    shortLabel: 'Lab Manual Exp X–Y',
    taskType: 'lab-manual',
    title: 'Lab Manual Exp 5 to 6 Submission',
    steps: [
      'Write aim, algorithm, and clean code/observations for Exp 5 & 6',
      'Attach printed output screenshots with roll number header',
      'Get index page signed during lab check',
    ],
  },
  {
    id: 'assignment-x',
    label: 'Assignment [X] Submission',
    shortLabel: 'Assignment X',
    taskType: 'assignment',
    title: 'Assignment 3 Submission',
    steps: [
      'Solve all questions on A4 ruled sheets (blue/black pen)',
      'Write Name, Roll No., and Section on top-right of page 1',
      'Submit single PDF or hardcopy before deadline',
    ],
  },
  {
    id: 'bring-manual-journal',
    label: 'Bring Manual & Journal Tomorrow',
    shortLabel: 'Bring Manual & Journal',
    taskType: 'practical',
    title: 'Bring Lab Manual & Certified Journal',
    steps: [
      'Bring updated practical journal for internal sign-off',
      'Carry printed lab manual & ID card to the lab',
      'Be ready for 5-minute spot viva on last experiment',
    ],
  },
  {
    id: 'class-rescheduled',
    label: 'Class Rescheduled',
    shortLabel: 'Class Rescheduled',
    taskType: 'notice',
    title: 'Lecture Slot Rescheduled — Room Update',
    steps: [
      'Today’s morning lecture shifted to 2:15 PM – 3:15 PM',
      'Venue changed to Academic Block B, Room 304',
      'Attendance will be marked at 2:15 PM sharp',
    ],
  },
];

export const SAMPLE_WHATSAPP_MESSAGES = [
  {
    label: 'Messy Lab Notice',
    text: `🚨 *IMPORTANT LAB UPDATE* 🚨
Forwarded as received
Dear students,
Digital Logic Lab Manual Exp 4 to 5 must be submitted tomorrow 10 am sharp in Lab 302!
1. Draw neat K-map & logic gate diagrams
2. Attach verified truth table printouts
3. Bring certified journal for sign
Ref PDF: https://drive.google.com/file/d/lab-exp4-5-manual`,
  },
  {
    label: 'Hinglish Assignment',
    text: `Guys Data Structures assignment 3 submit karna hai Friday 5 baje tak!!
- Implement Stack & Queue using Linked List
- Dry run 2 test cases on paper
- Upload code + PDF on link: https://classroom.google.com/c/assign-3`,
  },
  {
    label: 'Math Tutorial',
    text: `*Engineering Mathematics* Reminder 📌
Tutorial 4 on Eigenvalues & Differential Equations due Next Monday 10:00 AM.
- Complete Q1 to Q6 in tutorial notebook
- Highlight final answers clearly
- Submit to CR before 10 AM`,
  },
];

export const SAMPLE_VOICE_PHRASES = [
  'Data Structures assignment 2 submit karna hai Friday 5 baje tak',
  'Digital Logic lab manual experiment 4 and 5 tomorrow 10 am',
  'Engineering Mathematics practical viva next Monday',
];

/**
 * Generates an uppercase classroom join code like "CSE-G1-842"
 * matching firestore.rules regex ^[A-Z0-9_-]+$ (3..40 chars).
 */
export function generateClassCode(department = 'CLS', section = 'A') {
  const deptToken =
    String(department)
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 3) || 'CLS';
  const secToken =
    String(section)
      .toUpperCase()
      .replace(/^(SECTION|BATCH|DIVISION|DIV|SEC)\s*/i, '')
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 4) || 'A1';
  const digits = Math.floor(100 + Math.random() * 900);
  return `${deptToken}-${secToken}-${digits}`;
}

/**
 * Builds a clean subject object with auto-derived keywords for smart parsing.
 */
export function createSubjectItem({
  id,
  name,
  shortName,
  code,
  facultyName = '',
  accent = 'blue',
}) {
  const cleanName = String(name || '').trim();
  const cleanShort = String(shortName || cleanName.split(' ').slice(0, 2).join(' ')).trim();
  const cleanCode = String(code || '').trim().toUpperCase();
  const accentStyle = getAccentClasses(accent);

  const initials = cleanName
    .split(/\s+/)
    .filter((w) => w.length > 2 || /^[A-Z0-9]+$/i.test(w))
    .map((w) => w[0])
    .join('')
    .toLowerCase();

  const keywords = Array.from(
    new Set(
      [
        cleanName.toLowerCase(),
        cleanShort.toLowerCase(),
        cleanCode.toLowerCase(),
        initials.length >= 2 ? initials : '',
        ...cleanName
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length >= 4),
      ].filter(Boolean)
    )
  );

  return {
    id:
      id ||
      `subj_${cleanCode.toLowerCase().replace(/[^a-z0-9]/g, '') || Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 5)}`,
    name: cleanName,
    shortName: cleanShort || cleanName,
    code: cleanCode || 'SUBJ',
    facultyName: String(facultyName || '').trim(),
    accent: accentStyle.id,
    badgeClass: accentStyle.badgeClass,
    dotClass: accentStyle.dotClass,
    keywords,
  };
}

/**
 * Builds an editable sample classroom ONLY for Demo Mode sandbox testing.
 * Professors can customize every field or create brand-new classrooms from scratch.
 */
export function buildDemoSeedState(nowMs = Date.now()) {
  const hour = 60 * 60 * 1000;
  const classId = 'demo_class_cse_g1';
  const classCode = 'CSE-G1-842';
  const professorUid = 'demo_prof_1';
  const crUid = 'demo_student_cr';
  const studentUid = 'demo_student_1';
  const pendingUid = 'demo_student_pending';

  const subjects = [
    createSubjectItem({
      id: 'subj_prog',
      name: 'Programming & Problem Solving',
      shortName: 'C / PPS',
      code: 'CS101',
      facultyName: 'Prof. M. Joshi',
      accent: 'blue',
    }),
    createSubjectItem({
      id: 'subj_math',
      name: 'Engineering Mathematics',
      shortName: 'Engg Math',
      code: 'MA102',
      facultyName: 'Dr. S. Deshmukh',
      accent: 'purple',
    }),
    createSubjectItem({
      id: 'subj_dsa',
      name: 'Data Structures',
      shortName: 'Data Structures',
      code: 'CS201',
      facultyName: 'Prof. R. Kulkarni',
      accent: 'emerald',
    }),
    createSubjectItem({
      id: 'subj_dld',
      name: 'Digital Logic Design',
      shortName: 'Digital Logic',
      code: 'EC203',
      facultyName: 'Prof. A. Nair',
      accent: 'amber',
    }),
  ];

  const classroom = {
    id: classId,
    classCode,
    department: 'Computer Science & Engineering (CSE)',
    academicYear: '1st Year',
    semester: 'Sem 2',
    section: 'Section G1',
    professorUid,
    professorName: 'Prof. R. Kulkarni',
    subjects,
    timetable: {
      mon: [
        { id: 'tt_1', time: '09:00 – 10:00', subjectId: 'subj_math', room: 'Room 204', kind: 'Lecture' },
        { id: 'tt_2', time: '10:15 – 11:15', subjectId: 'subj_dsa', room: 'Room 204', kind: 'Lecture' },
        { id: 'tt_3', time: '14:00 – 16:00', subjectId: 'subj_prog', room: 'Lab 1', kind: 'Lab' },
      ],
      tue: [
        { id: 'tt_4', time: '09:00 – 10:00', subjectId: 'subj_dld', room: 'Room 302', kind: 'Lecture' },
        { id: 'tt_5', time: '11:15 – 12:15', subjectId: 'subj_math', room: 'Room 204', kind: 'Tutorial' },
        { id: 'tt_6', time: '14:00 – 16:00', subjectId: 'subj_dsa', room: 'Lab 204', kind: 'Lab' },
      ],
      wed: [
        { id: 'tt_7', time: '10:15 – 11:15', subjectId: 'subj_prog', room: 'Room 204', kind: 'Lecture' },
        { id: 'tt_8', time: '11:30 – 12:30', subjectId: 'subj_dld', room: 'Room 302', kind: 'Lecture' },
      ],
      thu: [
        { id: 'tt_9', time: '09:00 – 10:00', subjectId: 'subj_dsa', room: 'Room 204', kind: 'Lecture' },
        { id: 'tt_10', time: '14:00 – 16:00', subjectId: 'subj_dld', room: 'Electronics Lab', kind: 'Lab' },
      ],
      fri: [
        { id: 'tt_11', time: '10:15 – 11:15', subjectId: 'subj_math', room: 'Room 204', kind: 'Lecture' },
        { id: 'tt_12', time: '11:30 – 12:30', subjectId: 'subj_prog', room: 'Room 204', kind: 'Lecture' },
      ],
      sat: [],
    },
    createdAt: new Date(nowMs - 7 * 24 * hour).toISOString(),
    updatedAt: new Date(nowMs - 1 * hour).toISOString(),
  };

  const classCodeDoc = {
    code: classCode,
    classId,
    department: classroom.department,
    academicYear: classroom.academicYear,
    semester: classroom.semester,
    section: classroom.section,
    professorName: classroom.professorName,
    ownerUid: professorUid,
  };

  const members = [
    {
      uid: crUid,
      name: 'Ananya Sharma',
      rollNumber: 'G1-07',
      email: 'ananya.g1@college.edu',
      status: 'approved',
      role: 'cr',
      requestedAt: new Date(nowMs - 6 * 24 * hour).toISOString(),
      updatedAt: new Date(nowMs - 5 * 24 * hour).toISOString(),
    },
    {
      uid: studentUid,
      name: 'Rohan Verma',
      rollNumber: 'G1-24',
      email: 'rohan.g1@college.edu',
      status: 'approved',
      role: 'student',
      requestedAt: new Date(nowMs - 5 * 24 * hour).toISOString(),
      updatedAt: new Date(nowMs - 5 * 24 * hour).toISOString(),
    },
    {
      uid: pendingUid,
      name: 'Kabir Mehta',
      rollNumber: 'G1-41',
      email: 'kabir.g1@college.edu',
      status: 'pending',
      role: 'student',
      requestedAt: new Date(nowMs - 30 * 60 * 1000).toISOString(),
      updatedAt: new Date(nowMs - 30 * 60 * 1000).toISOString(),
    },
  ];

  const tasks = [
    {
      id: 'task_demo_1',
      subjectId: 'subj_dsa',
      type: 'lab-manual',
      title: 'Lab Manual Exp 4 to 5: Linked Lists & Stack',
      steps: [
        'Write code & dry-run diagrams for Singly Linked List & Stack',
        'Attach terminal output screenshots with Roll No. header',
        'Get index sheet signed by Prof. Kulkarni in Lab 204',
      ],
      dueAt: new Date(nowMs + 5.5 * hour).toISOString(),
      attachmentUrl: 'https://github.com/cs-labs/dsa-manual-exp4-5',
      attachmentLabel: 'Exp 4–5 Starter Templates',
      postedBy: 'Prof. R. Kulkarni',
      postedByUid: professorUid,
      createdAt: new Date(nowMs - 16 * hour).toISOString(),
    },
    {
      id: 'task_demo_2',
      subjectId: 'subj_math',
      type: 'assignment',
      title: 'Assignment 2: Eigenvalues & Diagonalization',
      steps: [
        'Solve Q1–Q6 from Unit 2 Problem Sheet on A4 ruled sheets',
        'Show complete row-reduction steps for characteristic matrix',
        'Submit stapled hardcopy to CR before 5:00 PM',
      ],
      dueAt: new Date(nowMs + 28 * hour).toISOString(),
      attachmentUrl: 'https://drive.google.com/file/d/ma102-assign2-sheet',
      attachmentLabel: 'Unit 2 Problem Sheet (PDF)',
      postedBy: 'Ananya Sharma (CR)',
      postedByUid: crUid,
      createdAt: new Date(nowMs - 24 * hour).toISOString(),
    },
    {
      id: 'task_demo_3',
      subjectId: 'subj_dld',
      type: 'lab-manual',
      title: 'Lab Manual Exp 3: K-Map Reduction & 4:1 MUX',
      steps: [
        'Complete 4-variable K-Map minimization for SOP & POS forms',
        'Verify IC 74153 pin diagram & truth table on breadboard',
        'Bring lab manual & observation notebook for evaluation',
      ],
      dueAt: new Date(nowMs + 72 * hour).toISOString(),
      attachmentUrl: 'https://drive.google.com/file/d/ec203-ic74153-datasheet',
      attachmentLabel: 'IC 74153 Pinout & Manual',
      postedBy: 'Prof. R. Kulkarni',
      postedByUid: professorUid,
      createdAt: new Date(nowMs - 40 * hour).toISOString(),
    },
    {
      id: 'task_demo_4',
      subjectId: 'subj_prog',
      type: 'practical',
      title: 'Practical Viva: Pointers, Structs & Dynamic Memory',
      steps: [
        'Revise malloc, calloc, realloc, and pointer arithmetic',
        'Practice 2D array passing to functions cleanly',
        'Carry ID card & blank A4 sheets to Computer Lab 1',
      ],
      dueAt: new Date(nowMs + 96 * hour).toISOString(),
      attachmentUrl: '',
      attachmentLabel: '',
      postedBy: 'Prof. R. Kulkarni',
      postedByUid: professorUid,
      createdAt: new Date(nowMs - 48 * hour).toISOString(),
    },
  ];

  const personalByUid = {
    [studentUid]: {
      completedTaskIds: ['task_demo_4'],
      attendanceBySubject: {
        subj_prog: { attended: 14, total: 16 },
        subj_math: { attended: 13, total: 18 },
        subj_dsa: { attended: 15, total: 16 },
        subj_dld: { attended: 11, total: 15 },
      },
      updatedAt: new Date(nowMs - 2 * hour).toISOString(),
    },
    [crUid]: {
      completedTaskIds: ['task_demo_4'],
      attendanceBySubject: {
        subj_prog: { attended: 15, total: 16 },
        subj_math: { attended: 16, total: 18 },
        subj_dsa: { attended: 16, total: 16 },
        subj_dld: { attended: 14, total: 15 },
      },
      updatedAt: new Date(nowMs - 2 * hour).toISOString(),
    },
  };

  return {
    classCodes: { [classCode]: classCodeDoc },
    classrooms: { [classId]: classroom },
    membersByClass: { [classId]: members },
    tasksByClass: { [classId]: tasks },
    personalByClassAndUid: { [classId]: personalByUid },
    demoAccounts: {
      professor: {
        uid: professorUid,
        name: 'Prof. R. Kulkarni',
        email: 'prof.kulkarni@college.edu',
        role: 'professor',
        activeClassId: classId,
      },
      cr: {
        uid: crUid,
        name: 'Ananya Sharma',
        rollNumber: 'G1-07',
        email: 'ananya.g1@college.edu',
        role: 'student',
        activeClassId: classId,
      },
      student: {
        uid: studentUid,
        name: 'Rohan Verma',
        rollNumber: 'G1-24',
        email: 'rohan.g1@college.edu',
        role: 'student',
        activeClassId: classId,
      },
    },
  };
}
