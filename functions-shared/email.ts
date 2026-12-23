/** Sending email through Resend, and the DemiWura design used for account emails. */

export const SITE_URL = 'https://demiwuraks2.co.uk';
const DEFAULT_FROM = 'DemiWura <noreply@demiwuraks2.co.uk>';

export interface EmailEnv {
  RESEND_API_KEY?: string;
  /** Optional sender. Its domain must be verified in Resend. */
  EMAIL_FROM?: string;
}

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  from?: string;
}

export async function sendEmail(env: EmailEnv, message: EmailMessage): Promise<void> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY?.trim()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: message.from || env.EMAIL_FROM?.trim() || DEFAULT_FROM,
      to: [message.to],
      subject: message.subject,
      html: message.html,
      ...(message.text ? { text: message.text } : {}),
      ...(message.replyTo ? { reply_to: message.replyTo } : {}),
    }),
  });
  if (response.ok) return;
  const body: any = await response.json().catch(() => ({}));
  throw new Error(body?.message || `Email could not be sent (${response.status})`);
}

export type AccountEmailType = 'verify' | 'reset';

const COPY: Record<AccountEmailType, { subject: string; heading: string; intro: string; button: string; ignore: string }> = {
  verify: {
    subject: 'Confirm your email for DemiWura',
    heading: 'Confirm your email',
    intro: 'Thank you for creating a DemiWura family account. Please confirm that this email address belongs to you.',
    button: 'Confirm my email',
    ignore: 'If you did not create a DemiWura account, you can ignore this email.',
  },
  reset: {
    subject: 'Choose a new DemiWura password',
    heading: 'Choose a new password',
    intro: 'Someone asked to change the password for the DemiWura account with this email address.',
    button: 'Choose a new password',
    ignore: 'If this was not you, ignore this email. Your password will stay the same.',
  },
};

/**
 * The words are fixed on purpose. Anyone can type any name at sign-up, so
 * repeating it here would let strangers send their own message from our address.
 */
export function accountEmail(type: AccountEmailType, code: string): Pick<EmailMessage, 'subject' | 'html' | 'text'> {
  const { subject, heading, intro, button, ignore } = COPY[type];
  const mode = type === 'verify' ? 'verifyEmail' : 'resetPassword';
  const link = `${SITE_URL}/account-action?mode=${mode}&oobCode=${encodeURIComponent(code)}`;
  const htmlLink = link.replace(/&/g, '&amp;');
  const later = 'The link works once and stops working after a while. You can always ask for a new one.';
  const font = "font-family:Verdana,Arial,sans-serif;color:#172033;";
  return {
    subject,
    text: `${heading}\n\nHello,\n\n${intro}\n\n${button}:\n${link}\n\n${later}\n\n${ignore}\n\nDemiWura\n${SITE_URL}\n`,
    html: `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${subject}</title>
</head>
<body style="margin:0;padding:0;background:#DCEBFF;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#DCEBFF;"><tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td align="center" style="padding:0 0 24px;"><a href="${SITE_URL}/"><img src="${SITE_URL}/email-logo.png" width="236" height="42" alt="DemiWura" style="display:block;border:0;${font}font-size:28px;font-weight:bold;"></a></td></tr>
<tr><td style="background:#FFFFFF;border:3px solid #172033;border-radius:24px;padding:32px 24px;${font}font-size:16px;line-height:1.6;">
<h1 style="margin:0 0 16px;font-size:26px;line-height:1.3;color:#172033;">${heading}</h1>
<p style="margin:0 0 16px;">Hello,</p>
<p style="margin:0 0 24px;">${intro}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 24px;"><tr><td style="background:#FFC93C;border:3px solid #172033;border-radius:16px;"><a href="${htmlLink}" style="display:inline-block;padding:14px 24px;${font}font-size:18px;font-weight:bold;text-decoration:none;">${button}</a></td></tr></table>
<p style="margin:0 0 16px;">${later}</p>
<p style="margin:0 0 24px;">${ignore}</p>
<p style="margin:0;padding-top:16px;border-top:2px solid #D5DAE5;font-size:14px;">Button not working? Copy this address into your browser:<br><a href="${htmlLink}" style="color:#1E55C8;word-break:break-all;">${htmlLink}</a></p>
</td></tr>
<tr><td align="center" style="padding:20px 12px 0;${font}font-size:14px;line-height:1.6;">DemiWura, learning for ages 7 to 11<br><a href="${SITE_URL}/help" style="color:#1E4AA8;">Help</a> &nbsp; <a href="${SITE_URL}/privacy-policy" style="color:#1E4AA8;">Privacy</a></td></tr>
</table>
</td></tr></table>
</body>
</html>`,
  };
}
