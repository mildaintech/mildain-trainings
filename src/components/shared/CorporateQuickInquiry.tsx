'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { X, Check, AlertCircle, Loader2 } from 'lucide-react';
import 'react-phone-number-input/style.css';
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';
import { useLeadSecurity } from '@/hooks/useLeadSecurity';
import {
  getStudentAutofill,
  saveStudentAutofill,
  buildDefaultInquiryMessage,
} from '@/lib/studentAutofill';

interface CorporateQuickInquiryProps {
  onClose?: () => void;
  source?: string;
  courseName?: string;
}

const highlights = [
  'Customized Training Programs',
  'Industry-Relevant Skill Building',
  'Expert Corporate Trainers',
  'Flexible Training Delivery',
];

const onDark = { color: '#ffffff' };
const onDarkSoft = { color: 'rgba(255,255,255,0.85)' };

const inputBase =
  'block w-full h-10 sm:h-11 rounded-lg border bg-background px-3.5 text-[14px] sm:text-[15px] font-medium text-foreground placeholder:font-normal placeholder:text-foreground/55 outline-none transition-colors';

const fieldState = (hasError: boolean) =>
  hasError
    ? 'border-destructive focus:ring-2 focus:ring-destructive/20'
    : 'border-border hover:border-foreground/35 focus:border-primary focus:ring-2 focus:ring-primary/15';

function FieldError({ id, message }: { id: string; message: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 flex items-center gap-1 text-xs font-medium text-destructive">
      <AlertCircle size={13} className="shrink-0" />
      {message}
    </p>
  );
}

function Label({ htmlFor, children, required }: { htmlFor: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] sm:text-sm font-semibold text-foreground">
      {children}
      {required && <span className="ml-0.5 text-destructive">*</span>}
    </label>
  );
}

export default function CorporateQuickInquiry({
  onClose,
  source = 'Corporate Page',
  courseName = '',
}: CorporateQuickInquiryProps) {
  const router = useRouter();
  const companyInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const messageEditedRef = useRef(false);

  const [formData, setFormData] = useState(() => ({
    companyName: '',
    email: '',
    message: buildDefaultInquiryMessage(courseName, true),
  }));
  const [phone, setPhone] = useState<string | undefined>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [userCountryCode, setUserCountryCode] = useState<any>('IN');
  const [userCountryName, setUserCountryName] = useState<string>('India');

  const [errors, setErrors] = useState({
    companyName: '',
    email: '',
    phone: '',
    message: '',
    global: '',
  });

  const { executeSecurity, resetSecurity, SecurityElements } = useLeadSecurity();

  useEffect(() => {
    if (!messageEditedRef.current) {
      setFormData((prev) => ({
        ...prev,
        message: buildDefaultInquiryMessage(courseName, true),
      }));
    }
  }, [courseName]);

  useEffect(() => {
    const saved = getStudentAutofill();
    setFormData((prev) => ({
      ...prev,
      email: prev.email || saved.email,
      message: prev.message || buildDefaultInquiryMessage(courseName, true),
    }));
    if (saved.phone) {
      setPhone((prev) => prev || saved.phone);
    }

    const focusTimer = window.setTimeout(() => {
      if (companyInputRef.current) {
        companyInputRef.current.focus({ preventScroll: true });
      } else if (!saved.email && emailInputRef.current) {
        emailInputRef.current.focus({ preventScroll: true });
      }
    }, 120);

    const cookies = document.cookie.split('; ');
    const regionCookie = cookies.find((row) => row.startsWith('userRegion='));
    const regionValue = regionCookie ? regionCookie.split('=')[1] : null;

    if (regionValue === 'US') {
      setUserCountryCode('US');
      setUserCountryName('United States');
    } else {
      fetch('https://ipapi.co/json/')
        .then((res) => res.json())
        .then((data) => {
          if (data.country_code) {
            setUserCountryCode(data.country_code);
            setUserCountryName(data.country_name || 'India');
          }
        })
        .catch(() => {
          setUserCountryCode('IN');
          setUserCountryName('India');
        });
    }

    return () => window.clearTimeout(focusTimer);
  }, [courseName]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'message') {
      messageEditedRef.current = true;
    }
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: '', global: '' });
    if (name === 'email') {
      saveStudentAutofill({ email: value });
    }
  };

  const handlePhoneChange = (value: string | undefined) => {
    setPhone(value);
    setErrors({ ...errors, phone: '', global: '' });
    if (value) {
      saveStudentAutofill({ phone: value });
    }
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = { companyName: '', email: '', phone: '', message: '', global: '' };

    const companyRegex = /^[A-Za-z0-9\s&.,'-]{2,80}$/;
    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company name is required';
      isValid = false;
    } else if (!companyRegex.test(formData.companyName.trim())) {
      newErrors.companyName = 'Please enter a valid company name';
      isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'Email Address is required';
      isValid = false;
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address';
      isValid = false;
    }

    if (!phone) {
      newErrors.phone = 'Phone number is required';
      isValid = false;
    } else if (!isValidPhoneNumber(phone)) {
      newErrors.phone = 'Please enter a valid phone number';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      saveStudentAutofill({
        email: formData.email.trim(),
        phone: phone || '',
      });

      let securityPayload: Record<string, unknown> = {};
      try {
        const sec = await executeSecurity();
        if (sec && typeof sec === 'object') {
          securityPayload = sec as Record<string, unknown>;
        }
      } catch {}

      const payload = {
        fullName: formData.companyName.trim(),
        companyName: formData.companyName.trim(),
        company: formData.companyName.trim(),
        email: formData.email.trim(),
        message: formData.message.trim(),
        phone,
        country: userCountryName,
        courseName,
        inquiryType: 'Corporate',
        source,
        ...securityPayload,
      };

      const dbResponse = await fetch('/api/corporate-inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await dbResponse.json().catch(() => ({}));

      if (dbResponse.ok && result.success !== false) {
        messageEditedRef.current = false;
        setFormData({
          companyName: '',
          email: '',
          message: buildDefaultInquiryMessage(courseName, true),
        });
        setPhone('');
        resetSecurity();
        if (onClose) onClose();
        router.push('/thank-you');
      } else {
        setErrors({
          ...errors,
          global: result.message || 'Something went wrong. Please try again.',
        });
      }
    } catch {
      setErrors({ ...errors, global: 'Network error. Please check your connection and try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="corporate-inquiry-title"
      className="relative z-20 mx-auto flex max-h-[78dvh] sm:max-h-[calc(100dvh-2rem)] w-[93vw] max-w-[440px] sm:w-full sm:max-w-[480px] flex-col overflow-hidden rounded-2xl border border-border bg-card text-foreground antialiased shadow-[0_20px_50px_rgba(0,0,0,0.22)] md:ml-[50%] md:w-[min(64rem,calc(100vw-2rem))] md:max-w-none md:-translate-x-1/2 md:flex-row"
    >
      <div className="h-1.5 w-full shrink-0 bg-btn-gradient md:hidden" />

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-3 top-3.5 sm:right-4 sm:top-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border/70 bg-muted text-foreground shadow-sm transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <X size={22} strokeWidth={2.5} />
        </button>
      )}

      <aside className="relative hidden shrink-0 flex-col justify-between overflow-hidden bg-btn-gradient p-10 md:flex md:w-[42%]">
        <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-white/5" />

        <div className="relative">
          <p className="text-sm font-medium" style={onDarkSoft}>Mildain Trainings</p>
          <h3 className="mt-3 text-3xl font-semibold leading-tight" style={onDark}>
            Empower Your Workforce With Corporate Training
          </h3>
          <p className="mt-3 text-[15px] leading-relaxed" style={onDarkSoft}>
            Tailored enterprise upskilling programs designed around your team&apos;s goals and schedule.
          </p>

          <ul className="relative mt-10 space-y-3.5">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-3 text-[15px]" style={onDark}>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <Check size={14} strokeWidth={2.5} style={onDark} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm" style={onDarkSoft}>
          Trusted by leading enterprises worldwide
        </p>
      </aside>

      <div className="min-w-0 flex-1 overflow-y-auto">
        <form onSubmit={handleSubmit} autoComplete="on" className="space-y-3 sm:space-y-4 p-4 sm:p-8 md:p-10">
          {SecurityElements}

          <div className="pr-11">
            <h3 id="corporate-inquiry-title" className="text-xl sm:text-2xl font-bold tracking-tight text-foreground leading-snug">
              Corporate Training Inquiry
            </h3>
            <p className="mt-1 text-[13px] sm:text-[15px] text-foreground/80 leading-snug">
              Share your team&apos;s requirements and our corporate advisor will reach out.
            </p>
          </div>

          {errors.global && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs sm:text-[13px] font-medium text-destructive"
            >
              <AlertCircle size={15} className="mt-px shrink-0" />
              <span>{errors.global}</span>
            </div>
          )}

          <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
            <div>
              <Label htmlFor="cqi-companyName" required>Company name</Label>
              <input
                ref={companyInputRef}
                id="cqi-companyName"
                type="text"
                name="companyName"
                autoComplete="organization"
                value={formData.companyName}
                onChange={handleChange}
                placeholder="Enter your company name"
                aria-invalid={!!errors.companyName}
                aria-describedby={errors.companyName ? 'cqi-companyName-error' : undefined}
                className={`${inputBase} ${fieldState(!!errors.companyName)}`}
              />
              <FieldError id="cqi-companyName-error" message={errors.companyName} />
            </div>

            <div>
              <Label htmlFor="cqi-email" required>Email address</Label>
              <input
                ref={emailInputRef}
                id="cqi-email"
                type="email"
                name="email"
                inputMode="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'cqi-email-error' : undefined}
                className={`${inputBase} ${fieldState(!!errors.email)}`}
              />
              <FieldError id="cqi-email-error" message={errors.email} />
            </div>
          </div>

          <div>
            <Label htmlFor="cqi-phone" required>Phone number</Label>
            <div
              className={`flex h-10 sm:h-11 w-full items-center rounded-lg border bg-background px-3.5 transition-colors ${
                errors.phone
                  ? 'border-destructive focus-within:ring-2 focus-within:ring-destructive/20'
                  : 'border-border hover:border-foreground/35 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15'
              }`}
            >
              <PhoneInput
                id="cqi-phone"
                international
                defaultCountry={userCountryCode}
                value={phone}
                onChange={handlePhoneChange}
                placeholder="Enter phone number"
                numberInputProps={{
                  name: 'phone',
                  autoComplete: 'tel',
                  inputMode: 'tel',
                }}
                className="corporate-phone-input"
              />
            </div>
            <FieldError id="cqi-phone-error" message={errors.phone} />
          </div>

          <div>
            <Label htmlFor="cqi-message">
              Message <span className="font-normal text-foreground/65">(optional)</span>
            </Label>
            <textarea
              id="cqi-message"
              name="message"
              rows={2}
              value={formData.message}
              onChange={handleChange}
              placeholder="Tell us what you are looking for"
              aria-invalid={!!errors.message}
              aria-describedby={errors.message ? 'cqi-message-error' : undefined}
              className={`${inputBase} h-auto min-h-[54px] sm:min-h-[84px] resize-none py-2 sm:py-3 text-[13px] sm:text-[14px] font-normal leading-snug ${fieldState(!!errors.message)}`}
            ></textarea>
            <FieldError id="cqi-message-error" message={errors.message} />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-11 sm:h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-btn-gradient text-sm sm:text-[15px] font-bold text-primary-foreground shadow-sm transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Submitting...
              </>
            ) : (
              'Submit Your Query'
            )}
          </button>

          <p className="text-center text-[11px] sm:text-xs leading-relaxed text-foreground/75">
            By registering here, I agree to Mildain Trainings{' '}
            <Link href="/terms-and-conditions" className="font-semibold text-primary hover:underline">
              Terms &amp; Condition
            </Link>{' '}
            and{' '}
            <Link href="/privacy-policy" className="font-semibold text-primary hover:underline">
              Privacy Policy
            </Link>
          </p>
        </form>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .corporate-phone-input { display: flex; align-items: center; gap: 8px; width: 100%; }
        .corporate-phone-input input { width: 100%; border: none; outline: none; background: transparent; color: inherit; font-size: 14px; font-weight: 500; }
        @media (min-width: 640px) { .corporate-phone-input input { font-size: 15px; } }
        .corporate-phone-input input::placeholder { font-weight: 400; opacity: 0.55; }
        .corporate-phone-input .PhoneInputCountry { padding-right: 10px; margin-right: 0; border-right: 1px solid rgba(128, 128, 128, 0.35); }
      ` }} />
    </div>
  );
}