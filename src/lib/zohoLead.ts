import { cleanTrackingUrl, parseTrafficAttribution } from './leadTracking';

export interface ZohoLeadPayload {
  fullName: string;
  email: string;
  phone: string;
  country?: string;
  company?: string;
  course?: string;
  participants?: string | number;
  batch?: string;
  message?: string;
  inquiryType?: string;
  source?: string;
  landingUrl?: string;
  pageUrl?: string;
  referrer?: string;
  ip?: string;
  location?: string;
}

const GENERIC_TYPES = new Set([
  'course inquiry',
  'advisor quick inquiry',
  'callback request',
  'course enrollment inquiry',
  'contact inquiry',
  'general inquiry',
  'corporate',
  'corporate training',
]);

const UPPER_TOKENS = new Set([
  'PMP',
  'AWS',
  'ITIL',
  'CISSP',
  'CISA',
  'CISM',
  'CEH',
  'AI',
  'ML',
  'SQL',
  'HR',
  'GCP',
  'SAP',
  'PRINCE2',
  'CSM',
  'CSPO',
  'CAPM',
  'CCNA',
  'CCNP',
]);

function extractCourseFromUrl(url: string): string {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    const parts = parsed.pathname.split('/').filter(Boolean);
    const coursesIndex = parts.indexOf('courses');
    const slug = coursesIndex >= 0 ? parts[coursesIndex + 1] : '';
    if (!slug) return '';
    return slug
      .split('-')
      .filter(Boolean)
      .map((word) => {
        const upper = word.toUpperCase();
        if (upper === 'DEVOPS') return 'DevOps';
        if (UPPER_TOKENS.has(upper)) return upper;
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .join(' ');
  } catch {
    return '';
  }
}

function resolveCourseColumn(
  body: ZohoLeadPayload,
  cleanedPage: string,
  cleanedLanding: string
): string {
  const explicitCourse = (body.course || '').trim();
  const rawType = (body.inquiryType || '').trim();
  const companyName = (body.company || '').trim();
  const isSpecificType = rawType !== '' && !GENERIC_TYPES.has(rawType.toLowerCase());
  const urlCourse = extractCourseFromUrl(cleanedPage) || extractCourseFromUrl(cleanedLanding);

  const baseCourse =
    explicitCourse || (isSpecificType ? rawType : '') || urlCourse || rawType || 'General Inquiry';

  if (companyName && !baseCourse.toLowerCase().includes(companyName.toLowerCase())) {
    return `${baseCourse} - ${companyName}`;
  }

  return baseCourse;
}

export async function pushLeadToZoho(body: ZohoLeadPayload): Promise<boolean> {
  try {
    const zohoWebhookUrl = 'https://crm.zoho.in/crm/WebToLeadForm';
    const zohoData = new URLSearchParams();

    const cleanedLanding = cleanTrackingUrl(body.landingUrl);
    const cleanedPage = cleanTrackingUrl(body.pageUrl);
    const traffic = parseTrafficAttribution(cleanedLanding, cleanedPage, body.referrer);
    const companyName = (body.company || '').trim();
    const courseColumnValue = resolveCourseColumn(body, cleanedPage, cleanedLanding);

    zohoData.append('xnQsjsdp', 'fcb1d827601d39b06554b14f0e8fafae834ebf846aebe80ee9f4d38d62df62d1');
    zohoData.append('zc_gad', traffic.gclid || '');
    zohoData.append(
      'xmIwtLD',
      '87944c47588ecf00ddebde63f6ce4a9beff119ce627943b92f773c21624b999066b2825adb45dcf489dc04f36f9d541a'
    );
    zohoData.append('actionType', 'TGVhZHM=');
    zohoData.append('returnURL', 'https://www.mildaintrainings.com');

    zohoData.append('Company', courseColumnValue);
    zohoData.append('Last Name', body.fullName);
    zohoData.append('Email', body.email);
    zohoData.append('Phone', body.phone);
    zohoData.append('Lead Source', traffic.isPaid ? traffic.sourceLabel : body.source || traffic.sourceLabel);

    const metaDetails = [
      `Course / Interest: ${courseColumnValue}`,
      companyName ? `Company: ${companyName}` : '',
      body.source ? `Form Source: ${body.source}` : '',
      `Traffic Source: ${traffic.sourceLabel}`,
      traffic.campaignDetail ? traffic.campaignDetail : '',
      body.participants ? `Participants: ${body.participants}` : '',
      body.batch ? `Batch: ${body.batch}` : '',
      cleanedLanding ? `Landing URL: ${cleanedLanding}` : '',
      cleanedPage && cleanedPage !== cleanedLanding ? `Submitted Page: ${cleanedPage}` : '',
      body.ip ? `User IP: ${body.ip}${body.location ? ` (${body.location})` : ''}` : '',
      body.message && body.message.trim() !== '' ? `Message: ${body.message.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    zohoData.append('Description', metaDetails);
    zohoData.append('Address - Country / Region', (body.country || '').trim() || 'Not Specified');

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    let response: Response;
    try {
      response = await fetch(zohoWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: zohoData.toString(),
        redirect: 'manual',
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    const isOk = response.ok || (response.status >= 300 && response.status < 400);
    if (!isOk) {
      console.error('Zoho WebToLead HTTP error:', response.status);
    }

    return isOk;
  } catch (err) {
    console.error('Zoho WebToLead error:', err);
    return false;
  }
}