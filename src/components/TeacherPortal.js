import { React, html } from '../utils/html.js';
import {
  QUICK_TEMPLATES,
  SAMPLE_VOICE_PHRASES,
  SAMPLE_WHATSAPP_MESSAGES,
  TASK_TYPES,
} from '../data/seedData.js';
import {
  formatExactDueDate,
  getQuickDatePresets,
  isoToLocalDateTimeInput,
  localDateTimeInputToIso,
} from '../utils/dateUtils.js';
import { parseNoticeText } from '../utils/smartParser.js';
import {
  CalendarIcon,
  CheckIcon,
  ClipboardIcon,
  MicIcon,
  SendIcon,
  SparklesIcon,
  ZapIcon,
} from './Icons.js';

export function TeacherPortal({
  classroom,
  session,
  effectiveRole,
  teacherPrefs,
  onSaveDefaultSubject,
  onPublishTask,
  onNotify,
  onPreviewFeed,
}) {
  const subjects = classroom?.subjects || [];
  const presets = React.useMemo(() => getQuickDatePresets(), []);

  const fallbackSubjectId =
    subjects.some((s) => s.id === teacherPrefs?.defaultSubjectId)
      ? teacherPrefs.defaultSubjectId
      : subjects[0]?.id || '';

  const [subjectId, setSubjectId] = React.useState(fallbackSubjectId);
  const [type, setType] = React.useState('assignment');
  const [title, setTitle] = React.useState('');
  const [steps, setSteps] = React.useState(['', '', '']);
  const [selectedPresetId, setSelectedPresetId] = React.useState(presets[0].id);
  const [dueAt, setDueAt] = React.useState(presets[0].iso);
  const [showCustomDate, setShowCustomDate] = React.useState(false);
  const [attachmentUrl, setAttachmentUrl] = React.useState('');
  const [postedBy, setPostedBy] = React.useState(
    effectiveRole === 'cr' ? `${session?.name} (CR)` : classroom?.professorName || session?.name || 'Faculty'
  );

  const [expStart, setExpStart] = React.useState(5);
  const [expEnd, setExpEnd] = React.useState(6);
  const [assignNum, setAssignNum] = React.useState(3);
  const [activeTemplateId, setActiveTemplateId] = React.useState(null);

  const [isListening, setIsListening] = React.useState(false);
  const [voiceTranscript, setVoiceTranscript] = React.useState('');
  const recognitionRef = React.useRef(null);

  const [whatsappInput, setWhatsappInput] = React.useState('');
  const [lastParsedSummary, setLastParsedSummary] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (!subjects.some((s) => s.id === subjectId)) {
      setSubjectId(fallbackSubjectId);
    }
  }, [subjects, fallbackSubjectId, subjectId]);

  React.useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (_) {}
      }
    };
  }, []);

  const applyParsedNotice = (rawText, sourceLabel) => {
    if (!String(rawText || '').trim()) {
      onNotify('Paste a WhatsApp message or speak a notice first.', 'info');
      return;
    }
    const parsed = parseNoticeText(rawText, subjects, subjectId);
    setSubjectId(parsed.subjectId);
    setType(parsed.type);
    setTitle(parsed.title);
    setSteps([parsed.steps[0] || '', parsed.steps[1] || '', parsed.steps[2] || '']);
    setDueAt(parsed.dueAt);
    setSelectedPresetId('custom');
    setShowCustomDate(true);
    setAttachmentUrl(parsed.attachmentUrl || '');

    const subjName = subjects.find((s) => s.id === parsed.subjectId)?.shortName || 'Subject';
    setLastParsedSummary(
      `${sourceLabel}: Detected ${subjName} · ${parsed.type} · Due ${formatExactDueDate(parsed.dueAt)}`
    );
    onNotify(`Auto-filled from ${sourceLabel}! Review and hit Publish.`, 'success');
  };

  const handleTemplateClick = (tpl) => {
    setActiveTemplateId(tpl.id);
    setType(tpl.taskType);
    setAttachmentUrl('');
    setLastParsedSummary('');

    if (tpl.id === 'lab-manual-range') {
      setTitle(`Lab Manual Exp ${expStart} to ${expEnd} Submission`);
      setSteps([
        `Write aim, algorithm & code/observations for Exp ${expStart} to ${expEnd}`,
        'Attach printed output screenshots with Roll No. header',
        'Get index page signed during next lab slot',
      ]);
      const nextLab = presets.find((p) => p.id === 'next-lab') || presets[0];
      setSelectedPresetId(nextLab.id);
      setDueAt(nextLab.iso);
      setShowCustomDate(false);
    } else if (tpl.id === 'assignment-x') {
      setTitle(`Assignment ${assignNum} Submission`);
      setSteps([
        `Solve all questions from Assignment ${assignNum} neatly`,
        'Write Name, Roll No., and Section on top-right of page 1',
        'Submit before deadline',
      ]);
      const fri = presets.find((p) => p.id === 'friday-5pm') || presets[0];
      setSelectedPresetId(fri.id);
      setDueAt(fri.iso);
      setShowCustomDate(false);
    } else {
      setTitle(tpl.title);
      setSteps([tpl.steps[0] || '', tpl.steps[1] || '', tpl.steps[2] || '']);
      const tmrw = presets[0];
      setSelectedPresetId(tmrw.id);
      setDueAt(tmrw.iso);
      setShowCustomDate(false);
    }

    onNotify(`Template "${tpl.shortLabel}" applied`, 'info');
  };

  const handleToggleVoice = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      onNotify('Web Speech API unavailable here. Tap a Voice Sample chip below to test!', 'info');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-IN';
      recognition.interimResults = true;
      recognition.continuous = false;

      let latestText = '';
      recognition.onstart = () => {
        setIsListening(true);
        setVoiceTranscript('');
      };
      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i += 1) {
          transcript += event.results[i][0].transcript;
        }
        latestText = transcript.trim();
        setVoiceTranscript(latestText);
      };
      recognition.onerror = (event) => {
        setIsListening(false);
        onNotify(`Mic error (${event.error}). Try a Voice Sample chip below.`, 'info');
      };
      recognition.onend = () => {
        setIsListening(false);
        if (latestText) {
          applyParsedNotice(latestText, 'Voice-to-Notice');
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (_) {
      setIsListening(false);
      onNotify('Could not start microphone. Try a Voice Sample chip below.', 'info');
    }
  };

  const handleQuickDate = (preset) => {
    setSelectedPresetId(preset.id);
    setDueAt(preset.iso);
    setShowCustomDate(false);
  };

  const handleStepChange = (index, value) => {
    setSteps((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      onNotify('Add a short title or click a 1-Tap Template first.', 'error');
      return;
    }
    if (!subjectId) {
      onNotify('Add at least one subject in Customize Classroom first.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await onPublishTask({
        subjectId,
        type,
        title: title.trim(),
        steps,
        dueAt,
        attachmentUrl: attachmentUrl.trim(),
        attachmentLabel: attachmentUrl.trim() ? 'Open Reference / Link' : '',
        postedBy: postedBy.trim() || 'Faculty',
      });

      setTitle('');
      setSteps(['', '', '']);
      setAttachmentUrl('');
      setActiveTemplateId(null);
      setLastParsedSummary('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isDefaultSubject = teacherPrefs?.defaultSubjectId === subjectId;

  return html`
    <div className="space-y-5">
      <!-- Speed Banner -->
      <section className="rounded-2xl border border-brand-200 bg-brand-50/90 p-4 dark:border-brand-800/70 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
              <${ZapIcon} className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                10-Second ${effectiveRole === 'cr' ? 'CR Delegated Post Flow' : 'Professor Post Flow'}
              </h2>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Publishing to <strong>${classroom?.department} · ${classroom?.section}</strong> (${classroom?.classCode})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick=${onPreviewFeed}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            ← View Class Feed
          </button>
        </div>
      </section>

      <!-- Voice-to-Notice + WhatsApp Parser -->
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <${MicIcon} className="h-4 w-4 text-rose-500" />
                <span>Voice-to-Notice</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Speak naturally in English or Hinglish (Web Speech API)
              </p>
            </div>

            <button
              type="button"
              onClick=${handleToggleVoice}
              className=${`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white transition-all ${
                isListening
                  ? 'bg-rose-600 cs-mic-active hover:bg-rose-700'
                  : 'bg-slate-900 hover:bg-slate-800 dark:bg-brand-600 dark:hover:bg-brand-700'
              }`}
            >
              <${MicIcon} className="h-4 w-4" />
              <span>${isListening ? 'Listening... Stop' : 'Tap & Speak'}</span>
            </button>
          </div>

          ${voiceTranscript
            ? html`
                <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-2.5 text-xs font-medium text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200">
                  <span className="font-bold">Transcript: </span>"${voiceTranscript}"
                </div>
              `
            : html`
                <div className="rounded-xl bg-slate-50 p-2.5 text-xs text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                  Auto-matches against your classroom’s configured subjects & codes.
                </div>
              `}

          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              1-Tap Voice Demo Phrases:
            </p>
            <div className="flex flex-wrap gap-1.5">
              ${SAMPLE_VOICE_PHRASES.map(
                (phrase, idx) => html`
                  <button
                    key=${idx}
                    type="button"
                    onClick=${() => {
                      setVoiceTranscript(phrase);
                      applyParsedNotice(phrase, 'Voice-to-Notice');
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-[11px] font-semibold text-slate-700 hover:border-brand-400 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-brand-500 transition-colors"
                  >
                    “${phrase.length > 42 ? `${phrase.slice(0, 42)}…` : phrase}”
                  </button>
                `
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              <${SparklesIcon} className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              <span>WhatsApp Message Smart Parser</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Paste any messy forwarded notice to auto-extract fields
            </p>
          </div>

          <textarea
            rows="3"
            value=${whatsappInput}
            onChange=${(e) => setWhatsappInput(e.target.value)}
            placeholder="Paste messy WhatsApp forward here..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-900"
          ></textarea>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              ${SAMPLE_WHATSAPP_MESSAGES.map(
                (sample) => html`
                  <button
                    key=${sample.label}
                    type="button"
                    onClick=${() => setWhatsappInput(sample.text)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    <${ClipboardIcon} className="h-3 w-3" />
                    <span>${sample.label}</span>
                  </button>
                `
              )}
            </div>

            <button
              type="button"
              onClick=${() => applyParsedNotice(whatsappInput, 'WhatsApp Parser')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-700 shadow-sm transition-colors"
            >
              <${SparklesIcon} className="h-3.5 w-3.5" />
              <span>Parse & Auto-Fill</span>
            </button>
          </div>
        </section>
      </div>

      ${lastParsedSummary &&
      html`
        <div className="cs-animate-in flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200">
          <${CheckIcon} className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>${lastParsedSummary}</span>
        </div>
      `}

      <!-- Main Form -->
      <form
        onSubmit=${handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5"
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              1. One-Tap Quick Templates
            </label>
            ${activeTemplateId === 'lab-manual-range' &&
            html`
              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-semibold text-slate-500">Exp:</span>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value=${expStart}
                  onChange=${(e) => {
                    const val = Number(e.target.value) || 1;
                    setExpStart(val);
                    setTitle(`Lab Manual Exp ${val} to ${expEnd} Submission`);
                  }}
                  className="w-14 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-center font-bold dark:border-slate-700 dark:bg-slate-800"
                />
                <span>to</span>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value=${expEnd}
                  onChange=${(e) => {
                    const val = Number(e.target.value) || 1;
                    setExpEnd(val);
                    setTitle(`Lab Manual Exp ${expStart} to ${val} Submission`);
                  }}
                  className="w-14 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-center font-bold dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            `}
            ${activeTemplateId === 'assignment-x' &&
            html`
              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-semibold text-slate-500">Assign #:</span>
                <input
                  type="number"
                  min="1"
                  max="15"
                  value=${assignNum}
                  onChange=${(e) => {
                    const val = Number(e.target.value) || 1;
                    setAssignNum(val);
                    setTitle(`Assignment ${val} Submission`);
                  }}
                  className="w-14 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-center font-bold dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            `}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            ${QUICK_TEMPLATES.map((tpl) => {
              const isSelected = activeTemplateId === tpl.id;
              return html`
                <button
                  key=${tpl.id}
                  type="button"
                  onClick=${() => handleTemplateClick(tpl)}
                  className=${`rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-all ${
                    isSelected
                      ? 'border-brand-600 bg-brand-50 text-brand-800 ring-1 ring-brand-600 dark:border-brand-500 dark:bg-brand-950/60 dark:text-brand-200'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  ${tpl.label}
                </button>
              `;
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="teacher-subject"
                className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                2. Subject
              </label>
              <button
                type="button"
                onClick=${() => onSaveDefaultSubject(subjectId)}
                className=${`text-[11px] font-bold ${
                  isDefaultSubject
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-brand-600 hover:underline dark:text-brand-400'
                }`}
              >
                ${isDefaultSubject ? '✓ Your default subject' : 'Set as default'}
              </button>
            </div>
            <select
              id="teacher-subject"
              value=${subjectId}
              onChange=${(e) => setSubjectId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              ${subjects.map(
                (subj) => html`
                  <option key=${subj.id} value=${subj.id}>
                    ${subj.name} (${subj.code})
                  </option>
                `
              )}
            </select>
          </div>

          <div>
            <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Task Type
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              ${TASK_TYPES.map((t) => {
                const active = type === t.id;
                return html`
                  <button
                    key=${t.id}
                    type="button"
                    onClick=${() => setType(t.id)}
                    className=${`rounded-xl border px-2 py-2.5 text-xs font-bold transition-all ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    ${t.label}
                  </button>
                `;
              })}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="notice-title"
              className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
            >
              3. Notice Title
            </label>
            <input
              id="notice-title"
              type="text"
              required
              value=${title}
              onChange=${(e) => setTitle(e.target.value)}
              placeholder="e.g., Assignment 2: Binary Trees & Traversals"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                4. 1-Tap Quick Deadline
              </span>
              <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                Selected: ${formatExactDueDate(dueAt)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              ${presets.map((preset) => {
                const active = selectedPresetId === preset.id && !showCustomDate;
                return html`
                  <button
                    key=${preset.id}
                    type="button"
                    onClick=${() => handleQuickDate(preset)}
                    className=${`rounded-xl border px-3 py-2 text-left transition-all ${
                      active
                        ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <div className="text-xs font-extrabold">${preset.label}</div>
                    <div
                      className=${`text-[11px] ${
                        active ? 'text-brand-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      ${preset.sublabel}
                    </div>
                  </button>
                `;
              })}

              <button
                type="button"
                onClick=${() => {
                  setSelectedPresetId('custom');
                  setShowCustomDate(!showCustomDate);
                }}
                className=${`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                  showCustomDate || selectedPresetId === 'custom'
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                    : 'border-dashed border-slate-300 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                <${CalendarIcon} className="h-3.5 w-3.5" />
                <span>Custom</span>
              </button>
            </div>

            ${showCustomDate &&
            html`
              <div className="mt-2.5">
                <input
                  type="datetime-local"
                  value=${isoToLocalDateTimeInput(dueAt)}
                  onChange=${(e) => {
                    const iso = localDateTimeInputToIso(e.target.value);
                    if (iso) setDueAt(iso);
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            `}
          </div>
        </div>

        <div>
          <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            5. Exact “What to Do” Steps (Max 3 Actionable Bullets)
          </span>
          <div className="space-y-2">
            ${[0, 1, 2].map(
              (idx) => html`
                <div key=${idx} className="flex items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-extrabold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                    ${idx + 1}
                  </span>
                  <input
                    type="text"
                    value=${steps[idx]}
                    onChange=${(e) => handleStepChange(idx, e.target.value)}
                    placeholder=${
                      idx === 0
                        ? 'Action step 1'
                        : idx === 1
                          ? 'Action step 2 (optional)'
                          : 'Action step 3 (optional)'
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900"
                  />
                </div>
              `
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="attachment-url"
              className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1"
            >
              Attachment / Form Link (Optional)
            </label>
            <input
              id="attachment-url"
              type="url"
              value=${attachmentUrl}
              onChange=${(e) => setAttachmentUrl(e.target.value)}
              placeholder="https://drive.google.com/..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="posted-by"
              className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1"
            >
              Posted By
            </label>
            <input
              id="posted-by"
              type="text"
              value=${postedBy}
              onChange=${(e) => setPostedBy(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Syncs to all approved students in this classroom immediately.
          </p>
          <button
            type="submit"
            disabled=${isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm shadow-brand-600/30 hover:bg-brand-700 disabled:opacity-60 transition-all"
          >
            <${SendIcon} className="h-4 w-4" />
            <span>${isSubmitting ? 'Publishing...' : 'Publish to ClassSync'}</span>
          </button>
        </div>
      </form>
    </div>
  `;
}
