import { Resend } from 'resend';
import nodemailer from 'nodemailer';
import { config } from '../config/env.js';

/**
 * Check if Resend API is configured
 */
export const isResendConfigured = () => {
  return (
    Boolean(config.resend?.apiKey) &&
    !config.resend.apiKey.includes('placeholder') &&
    config.resend.apiKey.startsWith('re_')
  );
};

/**
 * Check if legacy SMTP transport credentials are fully configured
 */
export const isSmtpConfigured = () => {
  return (
    Boolean(config.email?.host) &&
    Boolean(config.email?.user) &&
    Boolean(config.email?.pass) &&
    !config.email.host.includes('example.com') &&
    !config.email.user.includes('placeholder') &&
    config.email.pass !== 'placeholder'
  );
};

export const isEmailConfigured = () => isResendConfigured() || isSmtpConfigured();

// Initialize Resend Client
let resendClient = null;
const getResendClient = () => {
  if (!resendClient && isResendConfigured()) {
    resendClient = new Resend(config.resend.apiKey);
  }
  return resendClient;
};

// Initialize Nodemailer transporter (fallback)
let smtpTransporter = null;
const getSmtpTransporter = () => {
  if (!smtpTransporter && isSmtpConfigured()) {
    smtpTransporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.secure,
      auth: {
        user: config.email.user,
        pass: config.email.pass,
      },
    });
  }
  return smtpTransporter;
};

/**
 * Primary Email Dispatcher using Resend (with SMTP fallback)
 */
export const sendEmail = async ({ to, subject, html, text, replyTo }) => {
  // Normalize recipient
  const recipient = Array.isArray(to) ? to : [to];
  const replyToEmail = replyTo || config.resend.receiver || config.admin.email;

  // 1. Primary: Resend API Dispatch
  if (isResendConfigured()) {
    const resend = getResendClient();
    try {
      const { data, error } = await resend.emails.send({
        from: config.resend.from,
        to: recipient,
        subject,
        html,
        text: text || html.replace(/<[^>]*>?/gm, ''),
        reply_to: replyToEmail,
      });

      if (error) {
        console.error(`[Resend Error] Failed to send email to ${recipient.join(', ')}:`, error);
        throw new Error(error.message || 'Resend delivery failed');
      }

      console.log(`[Resend API] Successfully delivered email '${data?.id}' to ${recipient.join(', ')}`);
      return { success: true, messageId: data?.id, provider: 'resend', mock: false };
    } catch (err) {
      console.error(`[Resend Service Error]`, err.message);
      // If SMTP is also available, attempt fallback
      if (isSmtpConfigured()) {
        console.log(`[Email Service] Attempting SMTP fallback...`);
      } else {
        throw new Error(`Email delivery failed via Resend: ${err.message}`);
      }
    }
  }

  // 2. Secondary: Legacy SMTP Fallback
  const transporter = getSmtpTransporter();
  if (transporter) {
    try {
      const mailOptions = {
        from: config.email.from,
        to: Array.isArray(to) ? to.join(', ') : to,
        subject,
        html,
        text: text || html.replace(/<[^>]*>?/gm, ''),
        replyTo: replyToEmail,
      };

      const info = await transporter.sendMail(mailOptions);
      console.log(`[SMTP Service] Delivered message '${info.messageId}' to ${to}`);
      return { success: true, messageId: info.messageId, provider: 'smtp', mock: false };
    } catch (err) {
      console.error(`[SMTP Error] Failed to deliver email:`, err.message);
      throw new Error(`Email delivery failed via SMTP: ${err.message}`);
    }
  }

  // 3. Dev / Mock Engine
  const mockMessageId = `mock-resend-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  console.log('----------------------------------------------------');
  console.log(`📨 [Email Service Mock] Outgoing Email Dispatched`);
  console.log(`Provider: Local Dev Mock (Add RESEND_API_KEY to send live emails)`);
  console.log(`To: ${Array.isArray(to) ? to.join(', ') : to}`);
  console.log(`Subject: ${subject}`);
  console.log(`Reply-To: ${replyToEmail}`);
  console.log(`Message Preview: ${(text || html).substring(0, 120)}...`);
  console.log('----------------------------------------------------');

  return { success: true, messageId: mockMessageId, provider: 'mock', mock: true };
};

/**
 * Send incoming inquiry notification to portfolio administrator
 */
export const sendAdminContactNotification = async ({
  name,
  email,
  subject,
  message,
  createdAt = new Date(),
}) => {
  const adminRecipient = config.resend.receiver || config.email.receiver || config.admin.email;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f1f5f9; padding: 24px; }
          .container { max-width: 600px; margin: 0 auto; background-color: #0f172a; border: 1px solid #1e293b; border-radius: 16px; padding: 32px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
          .badge { display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 11px; font-weight: 700; text-transform: uppercase; background-color: rgba(59, 130, 246, 0.15); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.3); margin-bottom: 16px; }
          h2 { color: #ffffff; margin-top: 0; font-size: 22px; }
          .meta-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          .meta-table td { padding: 10px 0; border-bottom: 1px solid #1e293b; font-size: 14px; }
          .meta-label { color: #94a3b8; font-weight: 600; width: 120px; }
          .meta-val { color: #f8fafc; font-weight: 500; }
          .message-box { background-color: #090d16; border: 1px solid #1e293b; border-radius: 12px; padding: 18px; color: #e2e8f0; font-size: 14px; line-height: 1.6; white-space: pre-wrap; margin: 20px 0; }
          .cta-btn { display: inline-block; padding: 12px 24px; background-color: #2563eb; color: #ffffff !important; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 14px; }
          .footer { font-size: 12px; color: #64748b; margin-top: 24px; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="badge">Portfolio Inbound Inquiry</div>
          <h2>New Contact Message Received</h2>
          <table class="meta-table">
            <tr>
              <td class="meta-label">From:</td>
              <td class="meta-val"><strong>${name}</strong></td>
            </tr>
            <tr>
              <td class="meta-label">Email:</td>
              <td class="meta-val"><a href="mailto:${email}" style="color: #60a5fa; text-decoration: none;">${email}</a></td>
            </tr>
            <tr>
              <td class="meta-label">Subject:</td>
              <td class="meta-val"><strong>${subject}</strong></td>
            </tr>
            <tr>
              <td class="meta-label">Received:</td>
              <td class="meta-val">${new Date(createdAt).toUTCString()}</td>
            </tr>
          </table>
          <div class="message-box">${message}</div>
          <div style="margin-top: 24px; text-align: center;">
            <a href="mailto:${email}?subject=Re: ${encodeURIComponent(subject)}" class="cta-btn">Reply Directly to ${name}</a>
          </div>
          <div class="footer">
            Kush Agarwal Portfolio System • IIIT Kota
          </div>
        </div>
      </body>
    </html>
  `;

  return await sendEmail({
    to: adminRecipient,
    subject: `[Portfolio Contact] ${subject} — from ${name}`,
    html,
    text: `New message from ${name} (${email}):\n\nSubject: ${subject}\n\n${message}`,
    replyTo: email,
  });
};

/**
 * Send admin reply to visitor's inquiry
 */
export const sendAdminReplyToVisitor = async ({
  to,
  visitorName,
  subject,
  replyMessage,
  originalMessage,
}) => {
  const replySubject = subject.startsWith('Re:') ? subject : `Re: ${subject}`;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f1f5f9; padding: 24px; }
          .container { max-width: 600px; margin: 0 auto; background-color: #0f172a; border: 1px solid #1e293b; border-radius: 16px; padding: 32px; }
          h2 { color: #ffffff; font-size: 20px; margin-top: 0; }
          .reply-body { font-size: 15px; line-height: 1.65; color: #e2e8f0; white-space: pre-wrap; margin: 20px 0; }
          .original-thread { margin-top: 30px; padding: 16px; background-color: #090d16; border-left: 3px solid #3b82f6; border-radius: 4px 10px 10px 4px; font-size: 13px; color: #94a3b8; }
          .footer { font-size: 12px; color: #64748b; margin-top: 24px; border-top: 1px solid #1e293b; padding-top: 16px; }
        </style>
      </head>
      <body>
        <div class="container">
          <h2>Hi ${visitorName},</h2>
          <div class="reply-body">${replyMessage}</div>
          <div class="footer">
            <strong>Kush Agarwal</strong><br>
            Full-Stack Developer & AI/GenAI Engineer • IIIT Kota<br>
            <a href="mailto:${config.admin.email}" style="color: #60a5fa; text-decoration: none;">${config.admin.email}</a>
          </div>
          ${
            originalMessage
              ? `<div class="original-thread"><strong>Original message:</strong><br>${originalMessage}</div>`
              : ''
          }
        </div>
      </body>
    </html>
  `;

  return await sendEmail({
    to,
    subject: replySubject,
    html,
    text: `${replyMessage}\n\n---\nKush Agarwal\n${config.admin.email}`,
    replyTo: config.admin.email,
  });
};
