export function isoToLocalDateTimeInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function localDateTimeInputToIso(localStr) {
  if (!localStr) return '';
  const d = new Date(localStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString();
}

export function formatExactDueDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Date TBA';
  const datePart = d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });
  const timePart = d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart} · ${timePart.toUpperCase()}`;
}

export function getCountdownInfo(iso, nowMs = Date.now()) {
  const dueMs = new Date(iso).getTime();
  if (Number.isNaN(dueMs)) {
    return {
      diffMs: Infinity,
      isOverdue: false,
      isUrgent48h: false,
      badgeText: 'No deadline',
    };
  }

  const diffMs = dueMs - nowMs;
  const fortyEightHoursMs = 48 * 60 * 60 * 1000;

  if (diffMs <= 0) {
    const absHours = Math.floor(Math.abs(diffMs) / (60 * 60 * 1000));
    const absMins = Math.floor((Math.abs(diffMs) % (60 * 60 * 1000)) / (60 * 1000));
    return {
      diffMs,
      isOverdue: true,
      isUrgent48h: true,
      badgeText: absHours > 0 ? `Overdue ${absHours}h` : `Overdue ${Math.max(1, absMins)}m`,
    };
  }

  const totalSecs = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSecs / 86400);
  const hours = Math.floor((totalSecs % 86400) / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;

  const isUrgent48h = diffMs <= fortyEightHoursMs;
  let badgeText = '';

  if (days >= 2) {
    badgeText = `${days}d ${hours}h left`;
  } else if (days === 1) {
    badgeText = `1d ${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m`;
  } else if (hours >= 1) {
    badgeText = `${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  } else {
    badgeText = `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s left`;
  }

  return {
    diffMs,
    isOverdue: false,
    isUrgent48h,
    badgeText,
  };
}

function nextWeekdayDate(now, targetDay, hour, minute = 0, forceNextWeek = false) {
  const result = new Date(now);
  result.setHours(hour, minute, 0, 0);
  const currentDay = now.getDay();
  let delta = (targetDay - currentDay + 7) % 7;

  if (forceNextWeek) {
    delta = delta === 0 ? 7 : delta;
    if (targetDay === 1 && currentDay !== 1 && delta < 3) {
      // keep upcoming Monday if already late in week, or if Mon already passed
    }
  } else if (delta === 0 && result.getTime() <= now.getTime() + 30 * 60 * 1000) {
    delta = 7;
  }

  result.setDate(result.getDate() + delta);
  return result;
}

/**
 * 1-Tap Quick Date presets designed for zero calendar-scrolling.
 */
export function getQuickDatePresets(nowMs = Date.now()) {
  const now = new Date(nowMs);

  const tomorrow10 = new Date(now);
  tomorrow10.setDate(tomorrow10.getDate() + 1);
  tomorrow10.setHours(10, 0, 0, 0);

  // Next Lab: typical B.Tech lab slots on Tue (2) or Thu (4) at 2:00 PM
  const tue = nextWeekdayDate(now, 2, 14, 0);
  const thu = nextWeekdayDate(now, 4, 14, 0);
  const nextLab = tue.getTime() < thu.getTime() ? tue : thu;
  if (nextLab.getTime() - now.getTime() < 4 * 60 * 60 * 1000) {
    nextLab.setDate(nextLab.getDate() + 2);
  }

  const thisFriday5 = nextWeekdayDate(now, 5, 17, 0);
  const nextMonday10 = nextWeekdayDate(now, 1, 10, 0, true);

  const shortFmt = (d) =>
    d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

  return [
    {
      id: 'tomorrow-10am',
      label: 'Tomorrow 10 AM',
      sublabel: `${shortFmt(tomorrow10)}`,
      iso: tomorrow10.toISOString(),
    },
    {
      id: 'next-lab',
      label: 'Next Lab',
      sublabel: `${shortFmt(nextLab)} · 2 PM`,
      iso: nextLab.toISOString(),
    },
    {
      id: 'friday-5pm',
      label: 'This Friday 5 PM',
      sublabel: `${shortFmt(thisFriday5)}`,
      iso: thisFriday5.toISOString(),
    },
    {
      id: 'next-monday',
      label: 'Next Monday',
      sublabel: `${shortFmt(nextMonday10)} · 10 AM`,
      iso: nextMonday10.toISOString(),
    },
  ];
}
