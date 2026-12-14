import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config';

export const DAYS_OF_WEEK = [
  { code: 'Mon', label: 'Monday' },
  { code: 'Tue', label: 'Tuesday' },
  { code: 'Wed', label: 'Wednesday' },
  { code: 'Thu', label: 'Thursday' },
  { code: 'Fri', label: 'Friday' },
  { code: 'Sat', label: 'Saturday' },
  { code: 'Sun', label: 'Sunday' },
];

const JS_DAY_TO_CODE = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_LABEL_MAP = Object.fromEntries(DAYS_OF_WEEK.map((d) => [d.code, d.label]));

export function normalizeDayCode(dayValue) {
  if (!dayValue || typeof dayValue !== 'string') return '';
  const trimmed = dayValue.trim().toLowerCase();
  const matched = DAYS_OF_WEEK.find(
    (d) => d.code.toLowerCase() === trimmed || d.label.toLowerCase() === trimmed
  );
  return matched ? matched.code : dayValue.trim();
}

export function getDayLabel(dayCode) {
  const normalized = normalizeDayCode(dayCode);
  return DAY_LABEL_MAP[normalized] || dayCode;
}

export function getDayCodeFromDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return '';
  const dt = new Date(year, month - 1, day);
  return JS_DAY_TO_CODE[dt.getDay()] || '';
}

export function formatDateToYMD(dt) {
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getTodayDateString() {
  return formatDateToYMD(new Date());
}

/**
 * Returns the next `limit` upcoming dates (YYYY-MM-DD) within the next 28 days
 * whose weekday matches one of the provider's configured availability slots.
 */
export function getUpcomingAvailableDates(slots = [], limit = 6) {
  const daySet = new Set(slots.map((s) => normalizeDayCode(s.day)).filter(Boolean));
  if (daySet.size === 0) return [];

  const results = [];
  const base = new Date();
  base.setHours(0, 0, 0, 0);

  for (let offset = 0; offset < 28 && results.length < limit; offset += 1) {
    const candidate = new Date(base);
    candidate.setDate(base.getDate() + offset);
    const code = JS_DAY_TO_CODE[candidate.getDay()];
    if (daySet.has(code)) {
      results.push({
        date: formatDateToYMD(candidate),
        dayCode: code,
        label: candidate.toLocaleDateString([], {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        }),
      });
    }
  }

  return results;
}

function assertDbReady() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Check your .env.local settings.');
  }
}

export async function getProviderAvailability(providerUid) {
  assertDbReady();
  const ref = doc(db, 'providerAvailability', providerUid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    return {
      providerUid,
      sessionDurationMinutes: 60,
      slots: [],
    };
  }
  const data = snap.data();
  const normalizedSlots = (Array.isArray(data.slots) ? data.slots : [])
    .map((slot) => ({
      id: slot.id || `${normalizeDayCode(slot.day)}_${slot.time}`,
      day: normalizeDayCode(slot.day),
      time: String(slot.time || '').trim(),
    }))
    .filter((slot) => slot.day && slot.time)
    .sort((a, b) => a.time.localeCompare(b.time));

  return {
    ...data,
    sessionDurationMinutes: Number(data.sessionDurationMinutes) || 60,
    slots: normalizedSlots,
  };
}

export async function saveProviderAvailability(providerUid, { sessionDurationMinutes, slots }) {
  assertDbReady();
  const ref = doc(db, 'providerAvailability', providerUid);
  const cleanSlots = (slots || []).map((slot) => ({
    id: slot.id || `${normalizeDayCode(slot.day)}_${slot.time}`,
    day: normalizeDayCode(slot.day),
    time: String(slot.time || '').trim(),
  }));

  await setDoc(
    ref,
    {
      providerUid,
      sessionDurationMinutes: Number(sessionDurationMinutes) || 60,
      slots: cleanSlots,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function getProviderBookedSlots(providerUid) {
  assertDbReady();
  const q = query(collection(db, 'bookedSlots'), where('providerUid', '==', providerUid));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
