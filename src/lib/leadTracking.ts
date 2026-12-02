export interface TrafficAttribution {
  sourceLabel: string;
  campaignDetail: string;
  gclid: string;
  isPaid: boolean;
}

const LANDING_URL_KEY = 'mildain_first_landing_url';
const INITIAL_REFERRER_KEY = 'mildain_initial_referrer';

const PAID_PARAM_KEYS = [
  'gclid',
  'gbraid',
  'wbraid',
  'gad_source',
  'gad_campaignid',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'fbclid',
  'msclkid',
  'li_fat_id',
];

export function cleanTrackingUrl(rawUrl?: string): string {
  const input = (rawUrl || '').trim();
  if (!input) return '';

  const decodedEntities = input
    .replace(/&amp;/gi, '&')
    .replace(/#.*$/, '')
    .trim();

  if (!decodedEntities.startsWith('http://') && !decodedEntities.startsWith('https://')) {
    return '';
  }

  try {
    const parsed = new URL(decodedEntities);
    parsed.hash = '';
    return parsed.toString();
  } catch {
    return decodedEntities;
  }
}

export function hasCampaignParams(rawUrl?: string): boolean {
  const cleaned = cleanTrackingUrl(rawUrl);
  if (!cleaned) return false;
  try {
    const parsed = new URL(cleaned);
    return PAID_PARAM_KEYS.some((key) => Boolean(parsed.searchParams.get(key)));
  } catch {
    return false;
  }
}

export function captureClientAttribution(): {
  landingUrl: string;
  pageUrl: string;
  referrer: string;
} {
  if (typeof window === 'undefined') {
    return { landingUrl: '', pageUrl: '', referrer: '' };
  }

  const currentCleanUrl = cleanTrackingUrl(window.location.href);
  const currentReferrer = (document.referrer || '').trim();

  try {
    const existingLanding = sessionStorage.getItem(LANDING_URL_KEY) || '';
    const existingReferrer = sessionStorage.getItem(INITIAL_REFERRER_KEY) || '';

    let resolvedLanding = existingLanding;
    if (!existingLanding && currentCleanUrl) {
      resolvedLanding = currentCleanUrl;
      sessionStorage.setItem(LANDING_URL_KEY, currentCleanUrl);
    } else if (
      currentCleanUrl &&
      hasCampaignParams(currentCleanUrl) &&
      !hasCampaignParams(existingLanding)
    ) {
      resolvedLanding = currentCleanUrl;
      sessionStorage.setItem(LANDING_URL_KEY, currentCleanUrl);
    }

    let resolvedReferrer = existingReferrer;
    if (!existingReferrer && currentReferrer) {
      resolvedReferrer = currentReferrer;
      sessionStorage.setItem(INITIAL_REFERRER_KEY, currentReferrer);
    }

    return {
      landingUrl: resolvedLanding || currentCleanUrl,
      pageUrl: currentCleanUrl,
      referrer: resolvedReferrer || currentReferrer,
    };
  } catch {
    return {
      landingUrl: currentCleanUrl,
      pageUrl: currentCleanUrl,
      referrer: currentReferrer,
    };
  }
}

export function parseTrafficAttribution(
  landingUrl?: string,
  pageUrl?: string,
  referrer?: string
): TrafficAttribution {
  const targetUrl = cleanTrackingUrl(landingUrl) || cleanTrackingUrl(pageUrl);

  if (targetUrl) {
    try {
      const parsed = new URL(targetUrl);
      const sp = parsed.searchParams;

      const gclid = (sp.get('gclid') || '').trim();
      const gbraid = (sp.get('gbraid') || '').trim();
      const wbraid = (sp.get('wbraid') || '').trim();
      const gadSource = (sp.get('gad_source') || '').trim();
      const gadCampaignId = (sp.get('gad_campaignid') || '').trim();
      const fbclid = (sp.get('fbclid') || '').trim();
      const msclkid = (sp.get('msclkid') || '').trim();
      const liFatId = (sp.get('li_fat_id') || '').trim();

      const utmSource = (sp.get('utm_source') || '').trim();
      const utmMedium = (sp.get('utm_medium') || '').trim();
      const utmCampaign = (sp.get('utm_campaign') || '').trim();

      if (gclid || gbraid || wbraid || gadSource || gadCampaignId) {
        const details = [
          gadCampaignId ? `Campaign ID: ${gadCampaignId}` : '',
          utmCampaign ? `Campaign: ${utmCampaign}` : '',
          gclid ? `GCLID: ${gclid.slice(0, 18)}...` : '',
        ].filter(Boolean);

        return {
          sourceLabel: gclid ? 'Google Ads (GCLID)' : 'Google Ads',
          campaignDetail: details.join(' | '),
          gclid,
          isPaid: true,
        };
      }

      if (fbclid) {
        return {
          sourceLabel: 'Meta Ads (Facebook / Instagram)',
          campaignDetail: utmCampaign ? `Campaign: ${utmCampaign}` : '',
          gclid: '',
          isPaid: true,
        };
      }

      if (msclkid) {
        return {
          sourceLabel: 'Microsoft / Bing Ads',
          campaignDetail: utmCampaign ? `Campaign: ${utmCampaign}` : '',
          gclid: '',
          isPaid: true,
        };
      }

      if (liFatId) {
        return {
          sourceLabel: 'LinkedIn Ads',
          campaignDetail: utmCampaign ? `Campaign: ${utmCampaign}` : '',
          gclid: '',
          isPaid: true,
        };
      }

      if (utmSource || utmMedium || utmCampaign) {
        const parts = [utmSource, utmMedium, utmCampaign].filter(Boolean);
        const isPaidMedium = /cpc|ppc|paid|ads|display/i.test(utmMedium);
        return {
          sourceLabel: isPaidMedium ? `Paid Campaign (${utmSource || 'UTM'})` : `UTM Campaign`,
          campaignDetail: parts.join(' / '),
          gclid: '',
          isPaid: isPaidMedium,
        };
      }
    } catch {}
  }

  const ref = (referrer || '').trim();
  if (ref) {
    try {
      const refHost = new URL(ref).hostname.toLowerCase();
      if (!refHost.includes('mildaintrainings.com')) {
        if (/google\.|bing\.|yahoo\.|duckduckgo\.|baidu\.|yandex\./i.test(refHost)) {
          return {
            sourceLabel: `Organic Search (${refHost.replace(/^www\./, '')})`,
            campaignDetail: '',
            gclid: '',
            isPaid: false,
          };
        }
        return {
          sourceLabel: `Referral (${refHost.replace(/^www\./, '')})`,
          campaignDetail: '',
          gclid: '',
          isPaid: false,
        };
      }
    } catch {}
  }

  return {
    sourceLabel: 'Direct Website Visit',
    campaignDetail: '',
    gclid: '',
    isPaid: false,
  };
}