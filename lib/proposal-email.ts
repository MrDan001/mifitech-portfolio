// Path: lib/proposal-email.ts
// The email that carries a client's private proposal link.
import { CONTACT_EMAIL, SITE_URL } from './contact';

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char] || char);

export function proposalEmail(p: { client_name: string; business_name: string; token: string }) {
  const link = SITE_URL + '/proposal/' + p.token;
  const first = String(p.client_name || '').trim().split(/\s+/)[0] || 'there';
  const subject = 'Your MifiTech proposal for ' + p.business_name;
  const text = [
    'Hello ' + first + ',',
    '',
    'Thank you for talking with us about ' + p.business_name + '. Your proposal is ready to review:',
    link,
    '',
    'It shows the scope of work, timeline, price and payment details. If you have any questions, just reply to this email.',
    '',
    'Daniel',
    'MifiTech',
  ].join('\n');
  const html = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.65;color:#171819">' +
    '<p>Hello ' + escapeHtml(first) + ',</p>' +
    '<p>Thank you for talking with us about ' + escapeHtml(p.business_name) + '. Your proposal is ready to review.</p>' +
    '<p><a href="' + escapeHtml(link) + '" style="display:inline-block;background:#e75b35;color:#fffefa;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:8px">View your proposal</a></p>' +
    '<p>It shows the scope of work, timeline, price and payment details. If you have any questions, just reply to this email.</p>' +
    '<p>Daniel<br/>MifiTech</p></div>';
  return { subject, text, html, link, replyTo: (process.env.CONTACT_REPLY_TO || CONTACT_EMAIL).trim(), bcc: (process.env.ALERT_EMAIL_TO || CONTACT_EMAIL).trim() };
}
