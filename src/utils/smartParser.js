const WEEKDAY_MAP = {
  sunday: 0, sun: 0, ravivar: 0,
  monday: 1, mon: 1, somwar: 1, somvaar: 1,
  tuesday: 2, tue: 2, tues: 2, mangalwar: 2,
  wednesday: 3, wed: 3, budhwar: 3,
  thursday: 4, thu: 4, thur: 4, thurs: 4, guruwar: 4,
  friday: 5, fri: 5, shukrawar: 5,
  saturday: 6, sat: 6, shaniwar: 6,
};

const MONTH_MAP = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

function buildKeywordsForSubject(subject) {
  if (Array.isArray(subject.keywords) && subject.keywords.length > 0) {
    return subject.keywords;
  }
  const name = String(subject.name || '').toLowerCase();
  const shortName = String(subject.shortName || '').toLowerCase();
  const code = String(subject.code || '').toLowerCase();
  const faculty = String(subject.facultyName || '').toLowerCase();
  return [name, shortName, code, faculty, ...name.split(/\s+/).filter((w) => w.length >= 4)].filter(Boolean);
}

function detectSubject(lowerText, subjects, fallbackSubjectId) {
  if (!Array.isArray(subjects) || subjects.length === 0) {
    return { subjectId: fallbackSubjectId || '', matched: false };
  }

  let bestId = fallbackSubjectId || subjects[0].id;
  let bestScore = 0;

  for (const subject of subjects) {
    let score = 0;
    const keywords = buildKeywordsForSubject(subject);
    for (const kw of keywords) {
      if (kw && lowerText.includes(kw)) {
        score = Math.max(score, kw.length);
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = subject.id;
    }
  }

  return { subjectId: bestId, matched: bestScore > 0 };
}

function detectTaskType(lowerText) {
  if (/\b(lab\s*manual|manual|exp(?:eriment)?\s*\d+|journal\s+sign)\b/i.test(lowerText)) {
    return 'lab-manual';
  }
  if (/\b(viva|practical|lab\s*exam|oral|spot\s*test|lab\s*session)\b/i.test(lowerText)) {
    return 'practical';
  }
  if (/\b(reschedul\w*|cancel\w*|postpon\w*|room\s*chang\w*|venue|timing|slot)\b/i.test(lowerText)) {
    return 'notice';
  }
  if (/\b(assignment|assign|tutorial|homework|hw|problem\s*sheet|sheet)\b/i.test(lowerText)) {
    return 'assignment';
  }
  return 'assignment';
}

function extractTime(lowerText) {
  const periodHint = /\b(subah|morning|am)\b/i.test(lowerText)
    ? 'am'
    : /\b(shaam|sham|evening|dopahar|afternoon|night|raat|pm)\b/i.test(lowerText)
      ? 'pm'
      : null;

  const explicitMatch = lowerText.match(/\b(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?|baje)\b/i);
  if (explicitMatch) {
    let hour = parseInt(explicitMatch[1], 10);
    const minute = explicitMatch[2] ? parseInt(explicitMatch[2], 10) : 0;
    const unit = explicitMatch[3].toLowerCase().replace(/\./g, '');

    if (unit === 'pm' && hour < 12) hour += 12;
    else if (unit === 'am' && hour === 12) hour = 0;
    else if (unit === 'baje') {
      if (periodHint === 'pm' && hour < 12) hour += 12;
      else if (periodHint === 'am' && hour === 12) hour = 0;
      else if (!periodHint && hour >= 1 && hour <= 7) hour += 12;
    }
    if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
      return { hour, minute };
    }
  }

  const hhmmMatch = lowerText.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (hhmmMatch) {
    let hour = parseInt(hhmmMatch[1], 10);
    const minute = parseInt(hhmmMatch[2], 10);
    if (periodHint === 'pm' && hour < 12) hour += 12;
    return { hour, minute };
  }

  return null;
}

function extractDeadlineIso(lowerText, nowMs = Date.now()) {
  const now = new Date(nowMs);
  const time = extractTime(lowerText) || { hour: 17, minute: 0 };
  const target = new Date(now);
  target.setSeconds(0, 0);

  let matchedDate = false;

  if (/\b(day after tomorrow|parso|parson)\b/i.test(lowerText)) {
    target.setDate(now.getDate() + 2);
    matchedDate = true;
  } else if (/\b(tomorrow|tmrw|tmw|kal)\b/i.test(lowerText)) {
    target.setDate(now.getDate() + 1);
    matchedDate = true;
  } else if (/\b(today|aaj)\b/i.test(lowerText)) {
    matchedDate = true;
  } else {
    for (const [dayWord, dayNum] of Object.entries(WEEKDAY_MAP)) {
      const regex = new RegExp(`\\b(next\\s+|this\\s+)?${dayWord}\\b`, 'i');
      const m = lowerText.match(regex);
      if (m) {
        const isNext = Boolean(m[1] && m[1].toLowerCase().includes('next'));
        let delta = (dayNum - now.getDay() + 7) % 7;
        if (delta === 0) delta = 7;
        if (isNext && delta < 3) delta += 7;
        target.setDate(now.getDate() + delta);
        matchedDate = true;
        break;
      }
    }
  }

  if (!matchedDate) {
    const dm = lowerText.match(/\b(\d{1,2})\s+(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december)\b/i);
    const md = lowerText.match(/\b(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december)\s+(\d{1,2})\b/i);
    if (dm) {
      const day = parseInt(dm[1], 10);
      const month = MONTH_MAP[dm[2].toLowerCase()];
      target.setMonth(month, day);
      if (target.getTime() < now.getTime() - 24 * 3600 * 1000) {
        target.setFullYear(target.getFullYear() + 1);
      }
      matchedDate = true;
    } else if (md) {
      const month = MONTH_MAP[md[1].toLowerCase()];
      const day = parseInt(md[2], 10);
      target.setMonth(month, day);
      if (target.getTime() < now.getTime() - 24 * 3600 * 1000) {
        target.setFullYear(target.getFullYear() + 1);
      }
      matchedDate = true;
    }
  }

  if (!matchedDate) {
    target.setDate(now.getDate() + 1);
  }

  const finalTime = extractTime(lowerText) || (
    /\b(tomorrow|kal|monday|lab|morning|subah)\b/i.test(lowerText)
      ? { hour: 10, minute: 0 }
      : time
  );
  target.setHours(finalTime.hour, finalTime.minute, 0, 0);

  return target.toISOString();
}

function extractUrl(rawText) {
  const match = rawText.match(/https?:\/\/[^\s)>\]]+/i);
  return match ? match[0].replace(/[.,;!?]+$/, '') : '';
}

function buildTitle(rawText, lowerText, type, subject) {
  const expRange = lowerText.match(/exp(?:eriment)?s?\s*(\d+)\s*(?:to|-|&|and)\s*(\d+)/i);
  if (expRange) {
    return `Lab Manual Exp ${expRange[1]} to ${expRange[2]} Submission`;
  }
  const singleExp = lowerText.match(/exp(?:eriment)?\s*(\d+)/i);
  if (singleExp && type === 'lab-manual') {
    return `Lab Manual Exp ${singleExp[1]} Completion`;
  }

  const assignNum = lowerText.match(/(?:assignment|assign|tutorial)\s*(?:no\.?|number|#)?\s*(\d+)/i);
  if (assignNum) {
    const label = /tutorial/i.test(lowerText) ? 'Tutorial' : 'Assignment';
    return `${label} ${assignNum[1]} Submission`;
  }

  if (type === 'practical') {
    if (/viva/i.test(lowerText)) {
      return `${subject ? subject.shortName : 'Lab'} Practical Viva`;
    }
    return `${subject ? subject.shortName : 'Lab'} Practical & Journal Check`;
  }

  if (type === 'notice') {
    return /reschedul|shift|cancel/i.test(lowerText)
      ? `${subject ? subject.shortName : 'Class'} Slot Update`
      : `${subject ? subject.shortName : 'Class'} Important Notice`;
  }

  const cleanFirstLine = rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/[*_`~🚨📌📢✅🔥]+/g, '').trim())
    .find((l) => l.length > 6 && !/forwarded as received|dear\s+.*students/i.test(l));

  if (cleanFirstLine && cleanFirstLine.length <= 64) {
    return cleanFirstLine;
  }

  return `${subject ? subject.shortName : 'Class'} ${type === 'lab-manual' ? 'Lab Manual' : 'Assignment'} Update`;
}

function extractActionSteps(rawText, type, subject, dueIso) {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const bulletSteps = [];
  for (const line of lines) {
    const isBullet = /^([\-*•👉✅🔹]|\d+[.)])\s+/.test(line);
    if (isBullet) {
      const cleaned = line
        .replace(/^([\-*•👉✅🔹]|\d+[.)])\s+/, '')
        .replace(/[*_`]+/g, '')
        .replace(/https?:\/\/\S+/gi, '')
        .trim();
      if (cleaned.length >= 4) {
        bulletSteps.push(cleaned);
      }
    }
  }

  if (bulletSteps.length > 0) {
    return bulletSteps.slice(0, 3);
  }

  const normalized = rawText
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/[*_`🚨📌📢]+/g, ' ')
    .trim();

  const clauses = normalized
    .split(/\b(?:aur|and|,|;|\.)\b/i)
    .map((c) => c.trim())
    .filter((c) => c.length >= 8 && !/^(dear|guys|forwarded|important|urgent)/i.test(c));

  const actionClauses = clauses.filter((c) =>
    /\b(submit|bring|revise|draw|write|attach|upload|complete|carry|solve|lab\s*\d+|room\s*\d+|karke\s*aana|leke\s*aana)\b/i.test(c)
  );

  if (actionClauses.length >= 2) {
    return actionClauses
      .slice(0, 3)
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1));
  }

  const dueDate = new Date(dueIso);
  const dueTimeStr = dueDate.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  if (type === 'lab-manual') {
    return [
      `Complete ${subject ? subject.shortName : 'subject'} experiment write-up & outputs`,
      'Attach roll-number header & verified observation tables',
      `Get lab manual signed before ${dueTimeStr}`,
    ];
  }

  if (type === 'practical') {
    return [
      `Revise core ${subject ? subject.shortName : 'lab'} concepts for spot viva`,
      'Bring certified practical journal, manual & college ID card',
      `Report on time at ${dueTimeStr}`,
    ];
  }

  if (type === 'notice') {
    return [
      normalized.slice(0, 90),
      'Check updated room/timing details before attending',
      'Review updated schedule in Timetable tab',
    ];
  }

  return [
    `Complete all ${subject ? subject.shortName : ''} assignment questions neatly`,
    'Mention Name, Roll No., and Section on the first page',
    `Submit before ${dueTimeStr} deadline`,
  ];
}

/**
 * Parses messy WhatsApp forwards OR natural Hinglish/English voice transcripts
 * against the classroom's dynamic subject list.
 */
export function parseNoticeText(rawText, subjects = [], defaultSubjectId = '', nowMs = Date.now()) {
  const text = String(rawText || '').trim();
  const lower = text.toLowerCase();

  const { subjectId } = detectSubject(lower, subjects, defaultSubjectId);
  const subject = subjects.find((s) => s.id === subjectId);
  const type = detectTaskType(lower);
  const dueAt = extractDeadlineIso(lower, nowMs);
  const attachmentUrl = extractUrl(text);
  const title = buildTitle(text, lower, type, subject);
  const steps = extractActionSteps(text, type, subject, dueAt);

  return {
    subjectId,
    type,
    title,
    steps,
    dueAt,
    attachmentUrl,
    attachmentLabel: attachmentUrl ? 'Extracted Submission / Reference Link' : '',
  };
}
