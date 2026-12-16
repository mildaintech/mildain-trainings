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
      const parsed = JSON.parse(savedRaw);
      if (parsed && typeof parsed === 'object') {
        if (typeof parsed.fullName === 'string') result.fullName = parsed.fullName.trim();
        if (typeof parsed.email === 'string') result.email = parsed.email.trim();
        if (typeof parsed.phone === 'string') result.phone = normalizePhone(parsed.phone);
      }
    }
  } catch {}

  const authKeys = ['user', 'student', 'mildain_user', 'authUser', 'studentInfo'];
  for (const key of authKeys) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const profile = parsed?.user || parsed?.student || parsed;
      if (!profile || typeof profile !== 'object') continue;

      if (!result.email && typeof profile.email === 'string') {
        result.email = profile.email.trim();
      }
      if (!result.fullName) {
        const candidateName = profile.fullName || profile.name;
        if (typeof candidateName === 'string') {
          result.fullName = candidateName.trim();
        }
      }
      if (!result.phone) {
        const candidatePhone = profile.phone || profile.mobile || profile.phoneNumber;
        if (typeof candidatePhone === 'string') {
          result.phone = normalizePhone(candidatePhone);
        }
      }
    } catch {}
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const qEmail = params.get('email') || params.get('student_email');
    const qName = params.get('fullName') || params.get('name') || params.get('student_name');
    const qPhone = params.get('phone') || params.get('mobile');

    if (qEmail && qEmail.includes('@')) {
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