export interface ZohoLeadPayload {
  fullName: string;
  email: string;
  phone: string;
  country?: string;
  company?: string;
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

export async function pushLeadToZoho(_body: ZohoLeadPayload): Promise<boolean> {
  return false;
}