import { formatLongDate } from "@/lib/task-dates";

const NAVY = "#002048";
const ORANGE = "#F87808";
const FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** The PeerBuild frame every email sits in: navy band with the logo, white page, orange button. */
export function brandedEmail(opts: { preheader: string; title: string; body: string; button: { label: string; href: string }; note: string; base: string }) {
  const { preheader, title, body, button, note, base } = opts;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(title)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f5f7;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f7;">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;">
    <tr><td style="background:${NAVY};padding:26px 32px;border-bottom:5px solid ${ORANGE};">
      <a href="${esc(base)}" style="text-decoration:none;">
        <img src="${esc(base)}/brand/logo-light.png" width="160" alt="PeerBuild" style="display:block;border:0;height:auto;font:700 22px ${FONT};color:#ffffff;">
      </a>
    </td></tr>
    <tr><td style="background:#ffffff;padding:40px 32px 36px;font-family:${FONT};color:${NAVY};">
      <h1 style="margin:0 0 16px;font:800 28px/1.15 ${FONT};color:${NAVY};letter-spacing:-0.02em;">${esc(title)}</h1>
      <div style="font:400 16px/1.6 ${FONT};color:${NAVY};">${body}</div>
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 8px;"><tr>
        <td style="background:${ORANGE};">
          <a href="${esc(button.href)}" style="display:inline-block;padding:15px 30px;font:700 16px ${FONT};color:${NAVY};text-decoration:none;">${esc(button.label)}</a>
        </td>
      </tr></table>
      <p style="margin:24px 0 0;font:400 13px/1.5 ${FONT};color:#5a6b86;">If the button does not work, copy this address into your browser:<br>
        <a href="${esc(button.href)}" style="color:${NAVY};word-break:break-all;">${esc(button.href)}</a></p>
    </td></tr>
    <tr><td style="background:#ffffff;padding:0 32px 32px;font-family:${FONT};">
      <p style="margin:0;padding-top:20px;border-top:1px solid #dde2ea;font:400 13px/1.5 ${FONT};color:#5a6b86;">${esc(note)}</p>
    </td></tr>
    <tr><td style="padding:20px 32px;font:400 12px ${FONT};color:#5a6b86;text-align:center;">PeerBuild. Find the team that needs your skill.</td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
  return html;
}

export function verificationEmail({ name, link, base }: { name: string; link: string; base: string }) {
  const first = esc(name.split(" ")[0] || "there");
  const html = brandedEmail({
    preheader: "Confirm your email to post projects and apply to roles.",
    title: "Confirm your email",
    body: `<p style="margin:0 0 12px;">Hi ${first},</p>
<p style="margin:0;">Confirm this address to start posting projects and applying to roles on PeerBuild. The link works for 24 hours.</p>`,
    button: { label: "Confirm email", href: link },
    note: "Did not create a PeerBuild account? You can ignore this email and nothing will happen.",
    base,
  });
  const text = `Hi ${name.split(" ")[0] || "there"},\n\nConfirm your email to start posting projects and applying to roles on PeerBuild. The link works for 24 hours:\n\n${link}\n\nDid not create a PeerBuild account? Ignore this email.`;
  return { subject: "Confirm your PeerBuild email", html, text };
}

export function taskDueReminderEmail(input: {
  name: string;
  taskTitle: string;
  projectTitle: string;
  dueDate: string;
  daysLeft: 1 | 2;
  link: string;
  base: string;
}) {
  const { name, taskTitle, projectTitle, dueDate, daysLeft, link, base } = input;
  const first = name.split(" ")[0] || "there";
  const when = daysLeft === 2 ? "in 2 days" : "tomorrow";
  const dueDateLabel = formatLongDate(dueDate) || dueDate;
  const cleanTitle = taskTitle.replace(/\s+/g, " ").trim();
  const subject = daysLeft === 2 ? `Task due in 2 days: ${cleanTitle}` : `Task due tomorrow: ${cleanTitle}`;
  const html = brandedEmail({
    preheader: `${cleanTitle} on ${projectTitle} is due ${when}.`,
    title: daysLeft === 2 ? "Task due in 2 days" : "Task due tomorrow",
    body: `<p style="margin:0 0 12px;">Hi ${esc(first)},</p>
<p style="margin:0 0 12px;">A quick reminder that <strong>${esc(taskTitle)}</strong> in <strong>${esc(projectTitle)}</strong> is due ${when}, on ${esc(dueDateLabel)}.</p>
<p style="margin:0;">Open the workspace to check the details or mark it done.</p>`,
    button: { label: "Open workspace", href: link },
    note: "You're receiving this because this task is assigned to you in PeerBuild. Completing or unassigning it stops further reminders.",
    base,
  });
  const text = `Hi ${first},\n\nA quick reminder that "${taskTitle}" in "${projectTitle}" is due ${when}, on ${dueDateLabel}.\n\nOpen the workspace: ${link}\n\nYou're receiving this because this task is assigned to you in PeerBuild. Completing or unassigning it stops further reminders.`;
  return { subject, html, text };
}
