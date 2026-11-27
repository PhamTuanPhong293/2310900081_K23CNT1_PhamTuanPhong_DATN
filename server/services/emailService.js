import nodemailer from 'nodemailer';

export function isEmailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function createTransporter() {
  const port = Number(process.env.SMTP_PORT) || 587;
  const secureSetting = process.env.SMTP_SECURE;
  const secure = secureSetting ? secureSetting.toLowerCase() === 'true' : port === 465;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);
}

export async function sendPasswordResetEmail({ email, fullName, token }) {
  if (!isEmailConfigured()) throw new Error('Chưa cấu hình SMTP để gửi email đặt lại mật khẩu');

  const origin = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').replace(/\/$/, '');
  const resetUrl = `${origin}/reset-password?token=${encodeURIComponent(token)}`;
  const safeName = escapeHtml(fullName || 'bạn');

  await createTransporter().sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject: 'Đặt lại mật khẩu Sách Nhà',
    text: `Xin chào ${fullName || 'bạn'},\n\nBạn vừa yêu cầu đặt lại mật khẩu. Mở liên kết sau trong vòng 15 phút: ${resetUrl}\n\nNếu không phải bạn yêu cầu, hãy bỏ qua email này.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#172033;line-height:1.6">
        <h2 style="color:#2563eb">Đặt lại mật khẩu</h2>
        <p>Xin chào ${safeName},</p>
        <p>Bạn vừa yêu cầu đặt lại mật khẩu tài khoản Sách Nhà. Nhấn nút bên dưới để tạo mật khẩu mới. Liên kết có hiệu lực trong <strong>15 phút</strong> và chỉ sử dụng được một lần.</p>
        <p style="margin:28px 0"><a href="${resetUrl}" style="background:#2563eb;color:white;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Đặt lại mật khẩu</a></p>
        <p>Nếu bạn không yêu cầu thay đổi này, hãy bỏ qua email. Mật khẩu hiện tại vẫn được giữ nguyên.</p>
        <p style="font-size:12px;color:#64748b">Nếu nút không hoạt động, sao chép liên kết này vào trình duyệt:<br><a href="${resetUrl}">${resetUrl}</a></p>
      </div>
    `,
  });
}
