import nodemailer from 'nodemailer';

export interface LeadEmailPayload {
  fullName: string;
  email: string;
  phone: string;
  country?: string;
  subject?: string;
  inquiryType?: string;
  source?: string;
  pageUrl?: string;
  message?: string;
  ip?: string;
}

function escapeHtml(value: string): string {
  return (value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function sanitizeUrl(value?: string): string {
  const trimmed = (value || '').trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return '';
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
    auth: { user, pass },
  });
}

export async function sendLeadEmails(lead: LeadEmailPayload): Promise<void> {
  const transporter = createTransporter();
  if (!transporter) return;

  const fromAddress = `"Mildain Trainings" <${process.env.SMTP_USER}>`;
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.SMTP_USER;
  const safeName = escapeHtml(lead.fullName);
  const safeEmail = escapeHtml(lead.email);
  const safePhone = escapeHtml(lead.phone);
  const safeCountry = escapeHtml(lead.country || 'Not Specified');
  const safeType = escapeHtml(lead.subject || lead.inquiryType || 'General Inquiry');
  const safeSource = escapeHtml(lead.source || 'Website Form');
  const safeMessage = escapeHtml(lead.message?.trim() || 'No message provided');
  const validPageUrl = sanitizeUrl(lead.pageUrl);
  const safePageUrl = escapeHtml(lead.pageUrl?.trim() || 'Direct / Unknown');
  const pageUrlCell = validPageUrl
    ? `<a href="${escapeHtml(validPageUrl)}" target="_blank" rel="noopener noreferrer" style="color: #1d4ed8; text-decoration: none; font-weight: 500; word-break: break-all;">${safePageUrl}</a>`
    : `<span style="color: #475569;">${safePageUrl}</span>`;
  const submittedAt = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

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
                            <td style="padding: 5px 0; color: #64748b; font-weight: 600;">Inquiry Type</td>
                            <td style="padding: 5px 0;">${safeType}</td>
                          </tr>
                          <tr>
                            <td style="padding: 5px 0; vertical-align: top; color: #64748b; font-weight: 600;">Message</td>
                            <td style="padding: 5px 0; white-space: pre-wrap;">${safeMessage}</td>
                          </tr>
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
                  Submitted on <strong style="color: #0f172a;">${submittedAt} IST</strong> &bull; Captured via <strong style="color: #0f172a;">${safeSource}</strong>
                </td>
              </tr>
              <tr>
                <td style="padding: 24px 32px 12px;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse: collapse; font-size: 14px;">
                    <tr>
                      <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; width: 160px; font-weight: 600; color: #64748b;">
                        Full Name
                      </td>
                      <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #0f172a;">
                        ${safeName}
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #64748b;">
                        Email Address
                      </td>
                      <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9;">
                        <a href="mailto:${safeEmail}" style="color: #1d4ed8; text-decoration: none; font-weight: 500;">${safeEmail}</a>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #64748b;">
                        Phone Number
                      </td>
                      <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9;">
                        <a href="tel:${safePhone}" style="color: #1d4ed8; text-decoration: none; font-weight: 500;">${safePhone}</a>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #64748b;">
                        Country
                      </td>
                      <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; color: #1e293b;">
                        ${safeCountry}
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #64748b;">
                        Inquiry Type
                      </td>
                      <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; color: #1e293b;">
                        ${safeType}
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #64748b;">
                        Source
                      </td>
                      <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9;">
                        <span style="display: inline-block; background-color: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600;">
                          ${safeSource}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #64748b; vertical-align: top;">
                        Page URL
                      </td>
                      <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; font-size: 13px;">
                        ${pageUrlCell}
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td style="padding: 12px 32px 24px;">
                  <p style="margin: 0 0 8px; font-size: 12px; font-weight: 700; letter-spacing: 0.6px; text-transform: uppercase; color: #64748b;">
                    Message / Course Interest
                  </p>
                  <div style="background-color: #f8fafc; border-left: 4px solid #1d4ed8; border-top: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; padding: 14px 16px; border-radius: 6px; font-size: 14px; line-height: 1.6; color: #0f172a; white-space: pre-wrap;">${safeMessage}</div>
                </td>
              </tr>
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
                        <a href="tel:${safePhone}" style="display: inline-block; background-color: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; text-decoration: none; font-size: 13px; font-weight: 600; padding: 10px 18px; border-radius: 6px;">
                          Call Lead
                        </a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td style="background-color: #f8fafc; padding: 16px 32px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #94a3b8;">
                  Automated lead notification from <strong style="color: #64748b;">mildaintrainings.com</strong>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  await Promise.allSettled([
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
          subject: `New Lead (${safeType}): ${lead.fullName}`,
          html: adminHtml,
        })
      : Promise.resolve(),
  ]);
}