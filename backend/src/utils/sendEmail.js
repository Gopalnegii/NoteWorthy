const nodemailer = require('nodemailer');

/**
 * Send a welcome email after successful user registration.
 * Skips silently if SMTP credentials are not configured.
 */
const sendWelcomeEmail = async ({ to, name }) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  const isPlaceholder =
    !SMTP_HOST ||
    !SMTP_USER ||
    !SMTP_PASS ||
    SMTP_USER === 'your_email@gmail.com' ||
    SMTP_PASS === 'your_app_password';

  if (isPlaceholder) {
    console.info('SMTP credentials not configured; skipping welcome email.');
    return;
  }

  const port = Number(SMTP_PORT) || 587;
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
  });

  await transporter.sendMail({
    from: `"NoteWorthy" <${SMTP_USER}>`,
    to,
    subject: 'Welcome to NoteWorthy!',
    text: `Hi ${name},\n\nYour NoteWorthy account has been successfully created. You can now create, edit, and manage your private notes.\n\nBest regards,\nNoteWorthy Team`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1f2937;">
        <h2 style="color: #111827;">Welcome to NoteWorthy, ${name}!</h2>
        <p>Your account has been successfully registered.</p>
        <p>You can now sign in anytime to create, edit, and organize your private notes.</p>
        <p style="margin-top: 24px; color: #6b7280; font-size: 14px;">NoteWorthy</p>
      </div>
    `,
  });
};

module.exports = sendWelcomeEmail;
