import { React, html } from '../utils/html.js';
import {
  DEPARTMENT_SUGGESTIONS,
  SUBJECT_ACCENTS,
  WEEKDAYS,
  YEAR_SEMESTER_SUGGESTIONS,
  createSubjectItem,
} from '../data/seedData.js';
import {
  BookOpenIcon,
  CalendarIcon,
  CheckIcon,
  EditIcon,
  PlusIcon,
  SettingsIcon,
  SparklesIcon,
  TrashIcon,
} from './Icons.js';

export function ClassroomCustomizer({
  classroom,
  session,
  isCreatingNew = false,
  onSaveClassroom,
  onCancelCreate,
  onNotify,
}) {
  const [department, setDepartment] = React.useState(
    isCreatingNew ? '' : classroom?.department || ''
  );
  const [academicYear, setAcademicYear] = React.useState(
    isCreatingNew ? '1st Year' : classroom?.academicYear || '1st Year'
  );
  const [semester, setSemester] = React.useState(
    isCreatingNew ? 'Sem 2' : classroom?.semester || 'Sem 2'
  );
  const [section, setSection] = React.useState(
    isCreatingNew ? '' : classroom?.section || ''
  );
  const [professorName, setProfessorName] = React.useState(
    classroom?.professorName || session?.name || 'Professor'
  );

  const [subjects, setSubjects] = React.useState(
    isCreatingNew ? [] : classroom?.subjects || []
  );
  const [timetable, setTimetable] = React.useState(
    isCreatingNew
      ? { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [] }
      : classroom?.timetable || { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [] }
  );

  // Subject editor state
  const [editingSubjId, setEditingSubjId] = React.useState(null);
  const [subjName, setSubjName] = React.useState('');
  const [subjCode, setSubjCode] = React.useState('');
  const [subjFaculty, setSubjFaculty] = React.useState('');
  const [subjAccent, setSubjAccent] = React.useState('blue');

  // Timetable slot editor state
  const [activeDay, setActiveDay] = React.useState('mon');
  const [slotTime, setSlotTime] = React.useState('09:00 – 10:00');
  const [slotSubjectId, setSlotSubjectId] = React.useState('');
  const [slotRoom, setSlotRoom] = React.useState('');
  const [slotKind, setSlotKind] = React.useState('Lecture');

  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (!isCreatingNew && classroom) {
      setDepartment(classroom.department || '');
      setAcademicYear(classroom.academicYear || '1st Year');
      setSemester(classroom.semester || 'Sem 2');
      setSection(classroom.section || '');
      setProfessorName(classroom.professorName || session?.name || '');
      setSubjects(classroom.subjects || []);
      setTimetable(classroom.timetable || { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [] });
    }
  }, [classroom?.id, isCreatingNew]);

  React.useEffect(() => {
    if (!slotSubjectId && subjects.length > 0) {
      setSlotSubjectId(subjects[0].id);
    }
  }, [subjects, slotSubjectId]);

  const resetSubjectForm = () => {
    setEditingSubjId(null);
    setSubjName('');
    setSubjCode('');
    setSubjFaculty('');
    setSubjAccent('blue');
  };

  const handleAddOrUpdateSubject = () => {
    if (!subjName.trim() || !subjCode.trim()) {
      onNotify('Enter both Subject Name and Subject Code.', 'error');
      return;
    }

    const built = createSubjectItem({
      id: editingSubjId || undefined,
      name: subjName.trim(),
      code: subjCode.trim(),
      facultyName: subjFaculty.trim() || professorName,
      accent: subjAccent,
    });

    if (editingSubjId) {
      setSubjects((prev) => prev.map((s) => (s.id === editingSubjId ? built : s)));
      onNotify(`Updated ${built.name} (${built.code}).`, 'success');
    } else {
      setSubjects((prev) => [...prev, built]);
      onNotify(`Added ${built.name} (${built.code}).`, 'success');
    }
    resetSubjectForm();
  };

  const handleEditSubject = (subj) => {
    setEditingSubjId(subj.id);
    setSubjName(subj.name);
    setSubjCode(subj.code);
    setSubjFaculty(subj.facultyName || '');
    setSubjAccent(subj.accent || 'blue');
  };

  const handleDeleteSubject = (subjId) => {
    setSubjects((prev) => prev.filter((s) => s.id !== subjId));
    // Also clean up timetable slots referencing deleted subject
    setTimetable((prev) => {
      const next = {};
      for (const d of WEEKDAYS) {
        next[d.id] = (prev[d.id] || []).filter((slot) => slot.subjectId !== subjId);
      }
      return next;
    });
    if (editingSubjId === subjId) resetSubjectForm();
  };

  const handleLoadQuickSubjects = () => {
    const starter = [
      createSubjectItem({
        name: 'Programming & Problem Solving',
        code: 'CS101',
        facultyName: professorName,
        accent: 'blue',
      }),
      createSubjectItem({
        name: 'Engineering Mathematics',
        code: 'MA102',
        facultyName: 'Dr. S. Deshmukh',
        accent: 'purple',
      }),
      createSubjectItem({
        name: 'Data Structures',
        code: 'CS201',
        facultyName: professorName,
        accent: 'emerald',
      }),
      createSubjectItem({
        name: 'Digital Logic Design',
        code: 'EC203',
        facultyName: 'Prof. A. Nair',
        accent: 'amber',
      }),
    ];
    setSubjects(starter);
    onNotify('Added 4 starter subjects — customize names/faculty anytime!', 'info');
  };

  const handleAddTimetableSlot = () => {
    const subjId = slotSubjectId || subjects[0]?.id;
    if (!subjId) {
      onNotify('Add at least one subject before adding timetable slots.', 'error');
      return;
    }
    if (!slotTime.trim()) {
      onNotify('Enter slot timing (e.g. 09:00 – 10:00).', 'error');
      return;
    }
    const newSlot = {
      id: `tt_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      time: slotTime.trim(),
      subjectId: subjId,
      room: slotRoom.trim() || 'Room TBA',
      kind: slotKind,
    };
    setTimetable((prev) => ({
      ...prev,
      [activeDay]: [...(prev[activeDay] || []), newSlot],
    }));
    setSlotRoom('');
  };

  const handleRemoveTimetableSlot = (dayId, slotId) => {
    setTimetable((prev) => ({
      ...prev,
      [dayId]: (prev[dayId] || []).filter((s) => s.id !== slotId),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!department.trim() || !academicYear.trim() || !semester.trim() || !section.trim()) {
      onNotify('Complete Department, Year, Semester, and Section.', 'error');
      return;
    }
    if (subjects.length === 0) {
      onNotify('Add at least one subject for this semester.', 'error');
      return;
    }

    setSaving(true);
    try {
      await onSaveClassroom({
        department: department.trim(),
        academicYear: academicYear.trim(),
        semester: semester.trim(),
        section: section.trim(),
        professorName: professorName.trim() || 'Professor',
        subjects,
        timetable,
      });
    } finally {
      setSaving(false);
    }
  };

  return html`
    <form onSubmit=${handleSubmit} className="space-y-5 cs-animate-in">
      <!-- Header -->
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <${SettingsIcon} className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                ${isCreatingNew ? 'Create New Classroom' : 'Customize Classroom & Curriculum'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configure branch, semester, section, subjects & faculty for your class.
              </p>
            </div>
          </div>

          ${isCreatingNew &&
          onCancelCreate &&
          html`
            <button
              type="button"
              onClick=${onCancelCreate}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Cancel
            </button>
          `}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="cfg-dept" className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Department / Branch
            </label>
            <input
              id="cfg-dept"
              type="text"
              list="dept-suggestions"
              required
              value=${department}
              onChange=${(e) => setDepartment(e.target.value)}
              placeholder="e.g., CSE, Data Science, IT, Mechanical"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <datalist id="dept-suggestions">
              ${DEPARTMENT_SUGGESTIONS.map((d) => html`<option key=${d} value=${d} />`)}
            </datalist>
          </div>

          <div>
            <label htmlFor="cfg-prof" className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Lead Professor Name
            </label>
            <input
              id="cfg-prof"
              type="text"
              required
              value=${professorName}
              onChange=${(e) => setProfessorName(e.target.value)}
              placeholder="e.g., Prof. R. Kulkarni"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="cfg-year" className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Academic Year
            </label>
            <select
              id="cfg-year"
              value=${academicYear}
              onChange=${(e) => setAcademicYear(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              ${['1st Year', '2nd Year', '3rd Year', '4th Year'].map(
                (y) => html`<option key=${y} value=${y}>${y}</option>`
              )}
            </select>
          </div>

          <div>
            <label htmlFor="cfg-sem" className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Semester
            </label>
            <select
              id="cfg-sem"
              value=${semester}
              onChange=${(e) => setSemester(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              ${YEAR_SEMESTER_SUGGESTIONS.map(
                (s) => html`<option key=${s.semester} value=${s.semester}>${s.semester}</option>`
              )}
            </select>
          </div>

          <div>
            <label htmlFor="cfg-sec" className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Section / Batch
            </label>
            <input
              id="cfg-sec"
              type="text"
              required
              value=${section}
              onChange=${(e) => setSection(e.target.value)}
              placeholder="e.g., Section G1, Batch B2"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>
      </section>

      <!-- Dynamic Subject & Faculty Manager -->
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <${BookOpenIcon} className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              <span>Dynamic Subject & Faculty Manager</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Add, edit, or delete semester subjects and assign faculty names & subject codes.
            </p>
          </div>

          ${subjects.length === 0 &&
          html`
            <button
              type="button"
              onClick=${handleLoadQuickSubjects}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
            >
              <${SparklesIcon} className="h-3.5 w-3.5 text-brand-600" />
              <span>Load Starter Subjects</span>
            </button>
          `}
        </div>

        <!-- Subject Add / Edit Row -->
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50 space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <input
              type="text"
              value=${subjName}
              onChange=${(e) => setSubjName(e.target.value)}
              placeholder="Subject Name (e.g., Operating Systems)"
              className="sm:col-span-5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <input
              type="text"
              value=${subjCode}
              onChange=${(e) => setSubjCode(e.target.value.toUpperCase())}
              placeholder="Code (CS301)"
              className="sm:col-span-2 rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs font-bold uppercase text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <input
              type="text"
              value=${subjFaculty}
              onChange=${(e) => setSubjFaculty(e.target.value)}
              placeholder="Faculty Name (Prof. Rao)"
              className="sm:col-span-3 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <select
              value=${subjAccent}
              onChange=${(e) => setSubjAccent(e.target.value)}
              aria-label="Subject badge color"
              className="sm:col-span-2 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              ${Object.values(SUBJECT_ACCENTS).map(
                (acc) => html`<option key=${acc.id} value=${acc.id}>${acc.label}</option>`
              )}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2">
            ${editingSubjId &&
            html`
              <button
                type="button"
                onClick=${resetSubjectForm}
                className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                Cancel Edit
              </button>
            `}
            <button
              type="button"
              onClick=${handleAddOrUpdateSubject}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-brand-600 dark:hover:bg-brand-700"
            >
              <${editingSubjId ? CheckIcon : PlusIcon} className="h-3.5 w-3.5" />
              <span>${editingSubjId ? 'Update Subject' : 'Add Subject'}</span>
            </button>
          </div>
        </div>

        <!-- Existing Subjects List -->
        ${subjects.length > 0
          ? html`
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                ${subjects.map(
                  (subj) => html`
                    <div
                      key=${subj.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/50"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className=${`h-2.5 w-2.5 shrink-0 rounded-full ${subj.dotClass}`}></span>
                          <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
                            ${subj.name}
                          </span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            ${subj.code}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                          Faculty: ${subj.facultyName || 'TBA'}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick=${() => handleEditSubject(subj)}
                          aria-label=${`Edit ${subj.name}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                          <${EditIcon} className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick=${() => handleDeleteSubject(subj.id)}
                          aria-label=${`Delete ${subj.name}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                        >
                          <${TrashIcon} className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  `
                )}
              </div>
            `
          : html`
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-2">
                No subjects added yet. Add your semester subjects above.
              </p>
            `}
      </section>

      <!-- Weekly Timetable Editor -->
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <${CalendarIcon} className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            <span>Weekly Timetable Setup (Synced to Student View)</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure lectures, labs, and tutorials per day.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          ${WEEKDAYS.map(
            (day) => html`
              <button
                key=${day.id}
                type="button"
                onClick=${() => setActiveDay(day.id)}
                className=${`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                  activeDay === day.id
                    ? 'bg-brand-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                ${day.label} (${(timetable[day.id] || []).length})
              </button>
            `
          )}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <input
            type="text"
            value=${slotTime}
            onChange=${(e) => setSlotTime(e.target.value)}
            placeholder="09:00 – 10:00"
            className="sm:col-span-3 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
          />
          <select
            value=${slotSubjectId}
            onChange=${(e) => setSlotSubjectId(e.target.value)}
            className="sm:col-span-4 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
          >
            ${subjects.length === 0
              ? html`<option value="">Add a subject first</option>`
              : subjects.map(
                  (s) => html`<option key=${s.id} value=${s.id}>${s.shortName} (${s.code})</option>`
                )}
          </select>
          <input
            type="text"
            value=${slotRoom}
            onChange=${(e) => setSlotRoom(e.target.value)}
            placeholder="Room / Lab"
            className="sm:col-span-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
          />
          <select
            value=${slotKind}
            onChange=${(e) => setSlotKind(e.target.value)}
            className="sm:col-span-2 rounded-xl border border-slate-300 bg-slate-50 px-2 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="Lecture">Lecture</option>
            <option value="Lab">Lab</option>
            <option value="Tutorial">Tutorial</option>
          </select>
          <button
            type="button"
            onClick=${handleAddTimetableSlot}
            className="sm:col-span-1 inline-flex items-center justify-center rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-brand-600"
            title="Add slot"
          >
            <${PlusIcon} className="h-4 w-4" />
          </button>
        </div>

        ${(timetable[activeDay] || []).length > 0 &&
        html`
          <div className="space-y-1.5">
            ${(timetable[activeDay] || []).map((slot) => {
              const subj = subjects.find((s) => s.id === slot.subjectId);
              return html`
                <div
                  key=${slot.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/60"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                      ${slot.time}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      ${subj ? subj.name : 'Subject'}
                    </span>
                    <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                      ${slot.kind} · ${slot.room}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick=${() => handleRemoveTimetableSlot(activeDay, slot.id)}
                    className="rounded p-1 text-slate-400 hover:text-rose-600"
                    aria-label="Remove slot"
                  >
                    <${TrashIcon} className="h-3.5 w-3.5" />
                  </button>
                </div>
              `;
            })}
          </div>
        `}
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled=${saving}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
        >
          <${CheckIcon} className="h-4 w-4" />
          <span>
            ${saving
              ? 'Saving...'
              : isCreatingNew
                ? 'Create Classroom & Generate Code'
                : 'Save Classroom Changes'}
          </span>
        </button>
      </div>
    </form>
  `;
}
