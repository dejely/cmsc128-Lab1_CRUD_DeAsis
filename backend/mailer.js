const nodemailer = require("nodemailer");
const RESET_SCHEME = process.env.RESET_APP_SCHEME || "cmsc128lab1cruddeasis";

function createMailer() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  const secure = String(process.env.SMTP_SECURE || "").toLowerCase() === "true";

  if (!host || !user || !password || !process.env.SMTP_FROM) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass: password,
    },
  });
}

async function sendResetEmail({ to, username, rawToken, expiresAt }) {
  const transporter = createMailer();

  if (!transporter) {
    throw new Error(
      "SMTP is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, and SMTP_FROM.",
    );
  }

  const webBase = process.env.RESET_WEB_BASE_URL || process.env.RENDER_EXTERNAL_URL;
  const resetUrl = webBase
    ? new URL("reset-password", `${webBase.replace(/\/+$/, "")}/`)
    : new URL(`${RESET_SCHEME}://reset-password`);
  resetUrl.searchParams.set("token", rawToken);

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject: "Reset your ToDo password",
    text:
      `Hi ${username},\n\n` +
      `Use this link to reset your password:\n${resetUrl}\n\n` +
      `The link expires at ${expiresAt} and can only be used once.\n`,
    html:
      `<p>Hi ${escapeHtml(username)},</p>` +
      `<p>Use the link below to reset your password:</p>` +
      `<p><a href="${escapeHtml(resetUrl.href)}">Reset password</a></p>` +
      `<p>This link expires at ${escapeHtml(expiresAt)} and can only be used once.</p>`,
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}


module.exports = { sendResetEmail };
