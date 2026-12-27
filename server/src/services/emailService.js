import nodemailer from 'nodemailer';
import env from '../config/env.js';

let transporter = null;

export function isEmailConfigured() {
  return Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
}

function getTransporter() {
  if (!isEmailConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return transporter;
}

export async function sendEmail({ to, subject, text, html }) {
  const client = getTransporter();
  if (!client) {
    if (!env.isTest) {
      console.info(`[email:skipped] SMTP not configured. Would send "${subject}" to ${to}`);
    }
    return { delivered: false, reason: 'smtp_not_configured' };
  }

  try {
    const info = await client.sendMail({
      from: env.smtp.from,
      to,
      subject,
      text,
      html,
    });
    return { delivered: true, messageId: info.messageId };
  } catch (err) {
    console.error('[email:error]', err.message);
    return { delivered: false, reason: err.message };
  }
}

export async function sendPasswordResetEmail({ to, name, resetUrl }) {
  const subject = 'Reset your CampusTrack password';
  const text = `Hi ${name},\n\nWe received a request to reset your CampusTrack password.\nOpen this link within 30 minutes:\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;">
      <h2 style="margin:0 0 8px;color:#0f172a;">CampusTrack Password Reset</h2>
      <p style="color:#475569;line-height:1.6;">Hi ${name},</p>
      <p style="color:#475569;line-height:1.6;">We received a request to reset your password. This link expires in <strong>30 minutes</strong>.</p>
      <p style="margin:24px 0;">
        <a href="${resetUrl}" style="display:inline-block;background:#4f46e5;color:#ffffff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:600;">Reset Password</a>
      </p>
      <p style="color:#64748b;font-size:13px;">If you did not request this, you can safely ignore this message.</p>
    </div>
  `;
  return sendEmail({ to, subject, text, html });
}

export async function sendReminderEmail({ to, name, title, description, remindAt }) {
  const formatted = new Date(remindAt).toLocaleString();
  const subject = `Reminder: ${title} – CampusTrack`;
  const text = `Hi ${name},\n\nReminder: ${title}\nScheduled for: ${formatted}\n${description || ''}\n\nStay ahead of your academics with CampusTrack.`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;">
      <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#4f46e5;text-transform:uppercase;">Academic Reminder</p>
      <h2 style="margin:0 0 10px;color:#0f172a;">${title}</h2>
      <p style="color:#475569;margin:0 0 12px;">Scheduled for <strong>${formatted}</strong></p>
      ${description ? `<p style="color:#475569;line-height:1.5;">${description}</p>` : ''}
      <p style="margin-top:20px;color:#64748b;font-size:12px;">Sent by CampusTrack – Smart Academic Planner</p>
    </div>
  `;
  return sendEmail({ to, subject, text, html });
}
