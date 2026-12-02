import { cleanTrackingUrl, parseTrafficAttribution } from './leadTracking';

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

export async function pushLeadToZoho(body: ZohoLeadPayload): Promise<boolean> {
  try {
    const zohoWebhookUrl = 'https://crm.zoho.in/crm/WebToLeadForm';
    const zohoData = new URLSearchParams();

    const cleanedLanding = cleanTrackingUrl(body.landingUrl);
    const cleanedPage = cleanTrackingUrl(body.pageUrl);
    const traffic = parseTrafficAttribution(cleanedLanding, cleanedPage, body.referrer);

    zohoData.append('xnQsjsdp', 'fcb1d827601d39b06554b14f0e8fafae834ebf846aebe80ee9f4d38d62df62d1');
    zohoData.append('zc_gad', traffic.gclid || '');
    zohoData.append(
      'xmIwtLD',
      '87944c47588ecf00ddebde63f6ce4a9beff119ce627943b92f773c21624b999066b2825adb45dcf489dc04f36f9d541a'
    );
    zohoData.append('actionType', 'TGVhZHM=');
    zohoData.append('returnURL', 'https://www.mildaintrainings.com');

    zohoData.append('Company', (body.company || '').trim() || body.fullName);
    zohoData.append('Last Name', body.fullName);
    zohoData.append('Email', body.email);
    zohoData.append('Phone', body.phone);
    zohoData.append('Lead Source', traffic.isPaid ? traffic.sourceLabel : body.source || traffic.sourceLabel);

    const metaDetails = [
      body.inquiryType ? `Course / Interest: ${body.inquiryType}` : '',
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

    const response = await fetch(zohoWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: zohoData.toString(),
    });

    return response.ok;
  } catch {
    return false;
  }
}