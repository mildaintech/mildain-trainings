export interface StudentAutofillData {
  fullName: string;
  email: string;
  phone: string;
}

const STORAGE_KEY = 'mildain_student_autofill_v1';

function normalizePhone(raw: string): string {
  const cleaned = raw.trim().replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+') && cleaned.replace(/\D/g, '').length >= 8) {
    return cleaned;
  }
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `+91${digits}`;
  }
  if (digits.length >= 11 && digits.length <= 15) {
    return `+${digits}`;
  }
  return '';
}

function extractFromObject(obj: unknown, target: StudentAutofillData, depth = 0): void {
  if (!obj || typeof obj !== 'object' || depth > 3) return;
  const record = obj as Record<string, unknown>;

  if (!target.email) {
    const emailCandidate = record.email || record.userEmail || record.studentEmail || record.emailId;
    if (typeof emailCandidate === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailCandidate.trim())) {
      target.email = emailCandidate.trim();
    }
  }

  if (!target.fullName) {
    const nameCandidate = record.fullName || record.name || record.studentName || record.userName;
    if (typeof nameCandidate === 'string' && nameCandidate.trim().length >= 2 && !nameCandidate.includes('@')) {
      target.fullName = nameCandidate.trim();
    }
  }

  if (!target.phone) {
    const phoneCandidate = record.phone || record.mobile || record.phoneNumber || record.contactNumber;
    if (typeof phoneCandidate === 'string') {
      const norm = normalizePhone(phoneCandidate);
      if (norm) target.phone = norm;
    }
  }

  for (const val of Object.values(record)) {
    if (val && typeof val === 'object') {
      extractFromObject(val, target, depth + 1);
    }
  }
}

function scanStorage(storage: Storage, target: StudentAutofillData): void {
  try {
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (!key) continue;
      const raw = storage.getItem(key);
      if (!raw) continue;

      if (raw.startsWith('{') || raw.startsWith('[')) {
        try {
          extractFromObject(JSON.parse(raw), target);
        } catch {}
      } else if (!target.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim())) {
        target.email = raw.trim();
      }
    }
  } catch {}
}

export function getStudentAutofill(): StudentAutofillData {
  const result: StudentAutofillData = {
    fullName: '',
    email: '',
    phone: '',
  };

  if (typeof window === 'undefined') return result;

  try {
    const savedRaw = window.localStorage.getItem(STORAGE_KEY);
    if (savedRaw) {
      extractFromObject(JSON.parse(savedRaw), result);
    }
  } catch {}

  scanStorage(window.localStorage, result);
  scanStorage(window.sessionStorage, result);

  try {
    const cookies = document.cookie.split(';');
    for (const cookie of cookies) {
      const eqIdx = cookie.indexOf('=');
      if (eqIdx === -1) continue;
      const val = decodeURIComponent(cookie.slice(eqIdx + 1).trim());
      if (!result.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        result.email = val;
      } else if (val.startsWith('{')) {
        try {
          extractFromObject(JSON.parse(val), result);
        } catch {}
      }
    }
  } catch {}

  try {
    const params = new URLSearchParams(window.location.search);
    const qEmail = params.get('email') || params.get('student_email') || params.get('user_email');
    const qName = params.get('fullName') || params.get('name') || params.get('student_name');
    const qPhone = params.get('phone') || params.get('mobile');

    if (qEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(qEmail.trim())) {
      result.email = qEmail.trim();
    }
    if (qName && qName.trim().length >= 2) {
      result.fullName = qName.trim();
    }
    if (qPhone) {
      const norm = normalizePhone(qPhone);
      if (norm) result.phone = norm;
    }
  } catch {}

  return result;
}

export function saveStudentAutofill(partial: Partial<StudentAutofillData>): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getStudentAutofill();
    const next: StudentAutofillData = {
      fullName:
        typeof partial.fullName === 'string' && partial.fullName.trim()
          ? partial.fullName.trim()
          : current.fullName,
      email:
        typeof partial.email === 'string' && partial.email.trim()
          ? partial.email.trim()
          : current.email,
      phone:
        typeof partial.phone === 'string' && partial.phone.trim()
          ? normalizePhone(partial.phone) || current.phone
          : current.phone,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {}
}

export function buildDefaultInquiryMessage(courseName?: string, isCorporate = false): string {
  const cleanCourse = (courseName || '').trim();
  if (isCorporate) {
    return cleanCourse
      ? `Hi, we are interested in corporate training for ${cleanCourse}. Please share program details and a quote.`
      : 'Hi, we are looking for corporate training solutions for our team. Please share program details and a quote.';
  }
  return cleanCourse
    ? `Hi, I am interested in ${cleanCourse}. Please share batch schedule, fee details, and syllabus.`
    : 'Hi, I am interested in your training programs. Please share course details, batch timings, and fees.';
}