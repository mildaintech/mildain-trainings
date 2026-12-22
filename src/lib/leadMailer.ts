import nodemailer from 'nodemailer';
import { cleanTrackingUrl, parseTrafficAttribution } from './leadTracking';

export interface LeadEmailPayload {
  fullName: string;
  email: string;
  phone: string;
  country?: string;
  company?: string;
  participants?: string | number;
  batch?: string;
  subject?: string;
  inquiryType?: string;
  source?: string;
  landingUrl?: string;
  pageUrl?: string;
  referrer?: string;
  message?: string;
  ip?: string;
  location?: string;
  zohoSynced?: boolean;
}

function escapeHtml(value: string): string {
  return (value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function buildWhatsAppUrl(phone: string, country?: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.length < 7) return '';
  if (digits.length === 10 && (!country || /india|^in$/i.test(country.trim()))) {
    return `https://wa.me/91${digits}`;
  }
  return `https://wa.me/${digits}`;
}

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: { user, pass },
  });
}

function renderOptionalRow(label: string, valueHtml: string): string {
  return `
    <tr>
      <td style="padding: 11px 0; border-bottom: 1px solid #f1f5f9; width: 165px; font-weight: 600; color: #64748b; vertical-align: top;">
        ${escapeHtml(label)}
      </td>
      <td style="padding: 11px 0; border-bottom: 1px solid #f1f5f9; color: #0f172a; font-size: 14px;">
        ${valueHtml}
      </td>
    </tr>
  `;
}

export async function sendLeadEmails(lead: LeadEmailPayload): Promise<void> {
  const transporter = createTransporter();
  if (!transporter) return;

  const fromAddress = `"Mildain Trainings" <${process.env.SMTP_USER}>`;
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.SMTP_USER;

  const safeName = escapeHtml(lead.fullName);
  const safeEmail = escapeHtml(lead.email);
  const safePhone = escapeHtml(lead.phone);
  const cleanTel = (lead.phone || '').replace(/[^\d+]/g, '');
  const whatsappUrl = buildWhatsAppUrl(lead.phone, lead.country);

  const courseOrSubject = (lead.subject || lead.inquiryType || '').trim();
  const safeType = escapeHtml(courseOrSubject || 'General Inquiry');
  const safeSource = escapeHtml((lead.source || 'Website Form').trim());
  const trimmedMessage = (lead.message || '').trim();
  const safeMessage = escapeHtml(trimmedMessage);

  const cleanedLanding = cleanTrackingUrl(lead.landingUrl);
  const cleanedPage = cleanTrackingUrl(lead.pageUrl);
  const primaryTrackingUrl = cleanedLanding || cleanedPage;
  const hasDistinctSubmittedPage = Boolean(
    cleanedLanding && cleanedPage && cleanedLanding !== cleanedPage
  );

  const traffic = parseTrafficAttribution(cleanedLanding, cleanedPage, lead.referrer);

  const submittedAt = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const adminRows: string[] = [];

  adminRows.push(renderOptionalRow('Full Name', `<strong>${safeName}</strong>`));
  adminRows.push(
    renderOptionalRow(
      'Email Address',
      `<a href="mailto:${safeEmail}" style="color: #1d4ed8; text-decoration: none; font-weight: 500;">${safeEmail}</a>`
    )
  );
  adminRows.push(
    renderOptionalRow(
      'Phone Number',
      `<a href="tel:${escapeHtml(cleanTel)}" style="color: #1d4ed8; text-decoration: none; font-weight: 600;">${safePhone}</a>`
    )
  );

  if (courseOrSubject) {
    adminRows.push(renderOptionalRow('Course / Interest', `<strong>${safeType}</strong>`));
  }

  if (lead.company && lead.company.trim()) {
    adminRows.push(renderOptionalRow('Company', escapeHtml(lead.company.trim())));
  }

  if (lead.participants !== undefined && lead.participants !== null && String(lead.participants).trim() !== '') {
    adminRows.push(renderOptionalRow('Participants', escapeHtml(String(lead.participants).trim())));
  }

  if (lead.batch && lead.batch.trim()) {
    adminRows.push(renderOptionalRow('Preferred Batch', escapeHtml(lead.batch.trim())));
  }

  if (lead.country && lead.country.trim()) {
    adminRows.push(renderOptionalRow('Country', escapeHtml(lead.country.trim())));
  }

  adminRows.push(
    renderOptionalRow(
      'Form Source',
      `<span style="display: inline-block; background-color: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 600;">${safeSource}</span>`
    )
  );

  const badgeBg = traffic.isPaid ? '#fef3c7' : '#f1f5f9';
  const badgeColor = traffic.isPaid ? '#92400e' : '#334155';
  const badgeBorder = traffic.isPaid ? '#fcd34d' : '#cbd5e1';
  const trafficHtml = `
    <span style="display: inline-block; background-color: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeBorder}; padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 700;">
      ${escapeHtml(traffic.sourceLabel)}
    </span>
    ${
      traffic.campaignDetail
        ? `<div style="margin-top: 4px; font-size: 12px; color: #475569;">${escapeHtml(traffic.campaignDetail)}</div>`
        : ''
    }
  `;
  adminRows.push(renderOptionalRow('Traffic Source', trafficHtml));

  if (primaryTrackingUrl) {
    const label = hasDistinctSubmittedPage ? 'Landing URL (First Touch)' : 'Tracking / Page URL';
    adminRows.push(
      renderOptionalRow(
        label,
        `<a href="${escapeHtml(primaryTrackingUrl)}" target="_blank" rel="noopener noreferrer" style="color: #1d4ed8; text-decoration: none; font-size: 13px; word-break: break-all;">${escapeHtml(primaryTrackingUrl)}</a>`
      )
    );
  }

  if (hasDistinctSubmittedPage) {
    adminRows.push(
      renderOptionalRow(
        'Submitted Page',
        `<a href="${escapeHtml(cleanedPage)}" target="_blank" rel="noopener noreferrer" style="color: #1d4ed8; text-decoration: none; font-size: 13px; word-break: break-all;">${escapeHtml(cleanedPage)}</a>`
      )
    );
  }

  const trimmedIp = (lead.ip || '').trim();
  const trimmedLoc = (lead.location || '').trim();
  if (trimmedIp || trimmedLoc) {
    const ipDisplay =
      trimmedIp && trimmedLoc
        ? `${escapeHtml(trimmedIp)} <span style="color: #475569;">(${escapeHtml(trimmedLoc)})</span>`
        : escapeHtml(trimmedIp || trimmedLoc);
    adminRows.push(renderOptionalRow('User IP & Location', ipDisplay));
  }

  const messageSectionHtml = trimmedMessage
    ? `
      <tr>
        <td style="padding: 12px 32px 24px;">
          <p style="margin: 0 0 8px; font-size: 12px; font-weight: 700; letter-spacing: 0.6px; text-transform: uppercase; color: #64748b;">
            Message
          </p>
          <div style="background-color: #f8fafc; border-left: 4px solid #1d4ed8; border-top: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; padding: 14px 16px; border-radius: 6px; font-size: 14px; line-height: 1.6; color: #0f172a; white-space: pre-wrap;">${safeMessage}</div>
        </td>
      </tr>
    `
    : '<tr><td style="padding-bottom: 16px;"></td></tr>';

  const whatsappButtonHtml = whatsappUrl
    ? `
      <td style="padding-left: 10px;">
        <a href="${escapeHtml(whatsappUrl)}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background-color: #15803d; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 600; padding: 10px 18px; border-radius: 6px;">
          WhatsApp Lead
        </a>
      </td>
    `
    : '';

  const zohoStatusBadge =
    typeof lead.zohoSynced === 'boolean'
      ? lead.zohoSynced
        ? ' &bull; Zoho CRM: <strong style="color: #15803d;">Synced</strong>'
        : ' &bull; Zoho CRM: <strong style="color: #b45309;">Check Logs</strong>'
      : '';

  const userHtml = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Inquiry Confirmation - Mildain Trainings</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1e293b;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 32px 16px;">
        <tr>
          <td align="center">
            <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0;">
              <tr>
                <td style="background-color: #0f3d3e; padding: 28px 32px; text-align: left;">
                  <p style="margin: 0; font-size: 11px; letter-spacing: 1.4px; text-transform: uppercase; color: #99f6e4; font-weight: 600;">
                    Mildain Trainings
                  </p>
                  <h1 style="margin: 8px 0 0; font-size: 22px; font-weight: 700; color: #ffffff;">
                    Thank You for Reaching Out
                  </h1>
                </td>
              </tr>
              <tr>
                <td style="padding: 28px 32px; font-size: 15px; line-height: 1.65; color: #334155;">
                  <p style="margin: 0 0 14px;">Dear <strong style="color: #0f172a;">${safeName}</strong>,</p>
                  <p style="margin: 0 0 20px;">
                    We have received your inquiry. One of our academic advisors is reviewing your requirements and will contact you shortly with complete program details.
                  </p>
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 22px;">
                    <tr>
                      <td style="padding: 18px 20px;">
                        <p style="margin: 0 0 12px; font-size: 12px; font-weight: 700; letter-spacing: 0.8px; text-transform: uppercase; color: #64748b;">
                          Inquiry Summary
                        </p>
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size: 14px; color: #1e293b;">
                          <tr>
                            <td style="padding: 5px 0; width: 130px; color: #64748b; font-weight: 600;">Full Name</td>
                            <td style="padding: 5px 0;">${safeName}</td>
                          </tr>
                          <tr>
                            <td style="padding: 5px 0; color: #64748b; font-weight: 600;">Email</td>
                            <td style="padding: 5px 0;">${safeEmail}</td>
                          </tr>
                          <tr>
                            <td style="padding: 5px 0; color: #64748b; font-weight: 600;">Phone</td>
                            <td style="padding: 5px 0;">${safePhone}</td>
                          </tr>
                          <tr>
                            <td style="padding: 5px 0; color: #64748b; font-weight: 600;">Program</td>
                            <td style="padding: 5px 0;">${safeType}</td>
                          </tr>
                          ${
                            trimmedMessage
                              ? `<tr>
                                  <td style="padding: 5px 0; vertical-align: top; color: #64748b; font-weight: 600;">Message</td>
                                  <td style="padding: 5px 0; white-space: pre-wrap;">${safeMessage}</td>
                                </tr>`
                              : ''
                          }
                        </table>
                      </td>
                    </tr>
                  </table>
                  <p style="margin: 0 0 18px; font-size: 14px; color: #475569;">
                    For urgent assistance, call us at <strong style="color: #0f172a;">+91 892-919-9704</strong> or reply directly to this email.
                  </p>
                  <p style="margin: 0; font-size: 14px; color: #0f172a;">
                    Warm Regards,<br />
                    <strong>Mildain Trainings Admissions Team</strong>
                  </p>
                </td>
              </tr>
              <tr>
                <td style="background-color: #f8fafc; padding: 16px 32px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #94a3b8;">
                  Mildain Trainings &bull; <a href="https://mildaintrainings.com" style="color: #64748b; text-decoration: none;">mildaintrainings.com</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const adminHtml = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>New Website Lead - Mildain Trainings</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1e293b;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 32px 16px;">
        <tr>
          <td align="center">
            <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="max-width: 640px; width: 100%; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0;">
              <tr>
                <td style="background-color: #0f172a; padding: 26px 32px;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                    <tr>
                      <td>
                        <p style="margin: 0; font-size: 11px; letter-spacing: 1.4px; text-transform: uppercase; color: #93c5fd; font-weight: 700;">
                          Mildain Trainings &bull; Lead Alert
                        </p>
                        <h1 style="margin: 6px 0 0; font-size: 22px; font-weight: 700; color: #ffffff;">
                          New Website Lead Received
                        </h1>
                      </td>
                      <td align="right" valign="middle">
                        <span style="display: inline-block; background-color: #1e293b; border: 1px solid #334155; color: #e2e8f0; font-size: 12px; font-weight: 600; padding: 6px 14px; border-radius: 999px;">
                          ${safeType}
                        </span>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td style="background-color: #f8fafc; padding: 12px 32px; border-bottom: 1px solid #e2e8f0; font-size: 12px; color: #64748b;">
                  Submitted on <strong style="color: #0f172a;">${submittedAt} IST</strong> &bull; Via <strong style="color: #0f172a;">${safeSource}</strong>
                </td>
              </tr>
              <tr>
                <td style="padding: 20px 32px 8px;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse: collapse; font-size: 14px;">
                    ${adminRows.join('')}
                  </table>
                </td>
              </tr>
              ${messageSectionHtml}
              <tr>
                <td style="padding: 0 32px 28px;">
                  <table role="presentation" cellspacing="0" cellpadding="0">
                    <tr>
                      <td style="padding-right: 10px;">
                        <a href="mailto:${safeEmail}" style="display: inline-block; background-color: #0f172a; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 600; padding: 10px 18px; border-radius: 6px;">
                          Reply via Email
                        </a>
                      </td>
                      <td>
                        <a href="tel:${escapeHtml(cleanTel)}" style="display: inline-block; background-color: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; text-decoration: none; font-size: 13px; font-weight: 600; padding: 10px 18px; border-radius: 6px;">
                          Call Lead
                        </a>
                      </td>
                      ${whatsappButtonHtml}
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td style="background-color: #f8fafc; padding: 16px 32px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #64748b;">
                  Automated lead notification from <strong>mildaintrainings.com</strong>${zohoStatusBadge}
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const emailResults = await Promise.allSettled([
    transporter.sendMail({
      from: fromAddress,
      to: lead.email,
      replyTo: adminEmail,
      subject: 'We received your inquiry - Mildain Trainings',
      html: userHtml,
    }),
    adminEmail
      ? transporter.sendMail({
          from: fromAddress,
          to: adminEmail,
          replyTo: lead.email,
          subject: `New Lead (${courseOrSubject || 'General Inquiry'}): ${lead.fullName}`,
          html: adminHtml,
        })
      : Promise.resolve(),
  ]);
  emailResults.forEach((res, idx) => {
    if (res.status === 'rejected') {
      console.error(idx === 0 ? 'Lead user email failed:' : 'Lead admin email failed:', res.reason);
    }
  });
}