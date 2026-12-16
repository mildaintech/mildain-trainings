export interface StudentAutofillData {
  fullName: string;
  email: string;
  phone: string;
}

const LEGACY_STORAGE_KEY = 'mildain_student_autofill_v1';
const STORAGE_KEY = 'mildain_student_autofill_v2';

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

function isValidPersonName(name: string): boolean {
  const trimmed = name.trim();
  if (trimmed.length < 2 || trimmed.length > 50) return false;
  if (!/^[A-Za-z\s.'-]+$/.test(trimmed)) return false;
  const blockedWords = [
    'course',
    'training',
    'certification',
    'analytics',
    'science',
    'management',
    'security',
    'cloud',
    'telecom',
    'corporate',
    'mildain',
  ];
  const lower = trimmed.toLowerCase();
  return !blockedWords.some((word) => lower.includes(word));
}

export function getStudentAutofill(): StudentAutofillData {
  const result: StudentAutofillData = {
    fullName: '',
    email: '',
    phone: '',
  };

  if (typeof window === 'undefined') return result;

  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {}

  try {
    const savedRaw = window.localStorage.getItem(STORAGE_KEY);
    if (savedRaw) {
      const parsed = JSON.parse(savedRaw);
      if (parsed && typeof parsed === 'object') {
        if (typeof parsed.fullName === 'string' && isValidPersonName(parsed.fullName)) {
          result.fullName = parsed.fullName.trim();
        }
        if (typeof parsed.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parsed.email.trim())) {
          result.email = parsed.email.trim();
        }
        if (typeof parsed.phone === 'string') {
          result.phone = normalizePhone(parsed.phone);
        }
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
    if (qName && isValidPersonName(qName)) {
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
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    const current = getStudentAutofill();
    const next: StudentAutofillData = {
      fullName:
        typeof partial.fullName === 'string' && isValidPersonName(partial.fullName)
          ? partial.fullName.trim()
          : current.fullName,
      email:
        typeof partial.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(partial.email.trim())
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