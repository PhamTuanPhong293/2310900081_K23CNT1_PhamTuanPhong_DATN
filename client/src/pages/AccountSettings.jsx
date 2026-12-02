import React, { useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';

const emptyPasswordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };

function resizeAvatar(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc ảnh đã chọn.'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('Tệp ảnh không hợp lệ.'));
      image.onload = () => {
        const maxSide = 320;
        const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function AccountSettings() {
  const { user, updateUser, updateToken } = useAuth();
  const avatarInputRef = useRef(null);
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    avatarUrl: user?.avatarUrl || '',
  });
  const [passwordForm, setPasswordForm] = useState(emptyPasswordForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const selectAvatar = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Chọn ảnh JPEG, PNG hoặc WebP nhé.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ảnh cần nhỏ hơn 5 MB.');
      return;
    }
    try {
      setError('');
      setMessage('');
      const avatarUrl = await resizeAvatar(file);
      setForm((previous) => ({ ...previous, avatarUrl }));
    } catch (err) {
      setError(err.message || 'Không thể mở ảnh đã chọn.');
    }
  };

  const submitProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const updated = await api.put('/api/auth/me', form);
      updateUser(updated);
      setMessage('Đã cập nhật thông tin tài khoản.');
    } catch (err) {
      setError(err.message || 'Không thể cập nhật tài khoản.');
    } finally {
      setSaving(false);
    }
  };

  const submitPassword = async (event) => {
    event.preventDefault();
    setPasswordMessage('');
    setPasswordError('');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Mật khẩu xác nhận chưa khớp.');
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      setPasswordError('Mật khẩu mới cần có ít nhất 8 ký tự.');
      return;
    }

    setSavingPassword(true);
    try {
      const result = await api.put('/api/auth/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      updateUser(result.user);
      updateToken(result.token);
      setPasswordForm(emptyPasswordForm);
      setPasswordMessage('Đã đổi mật khẩu thành công.');
    } catch (err) {
      setPasswordError(err.message || 'Không thể đổi mật khẩu.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl py-8 pb-16">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Hồ sơ cá nhân</p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">Tài khoản của tôi</h1>
        <p className="mt-1 text-sm text-slate-500">Quản lý ảnh đại diện, thông tin liên hệ và mật khẩu.</p>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-bold text-slate-900">Thông tin tài khoản</h2>
        <form onSubmit={submitProfile} className="mt-5 space-y-5">
          <div className="flex flex-wrap items-center gap-4">
            {form.avatarUrl ? (
              <img src={form.avatarUrl} alt="Ảnh đại diện" className="h-20 w-20 rounded-full border border-slate-200 object-cover" />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold text-white">
                {form.fullName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <input ref={avatarInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={selectAvatar} className="hidden" />
              <button type="button" onClick={() => avatarInputRef.current?.click()} className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700 hover:bg-blue-100">
                Chọn ảnh đại diện
              </button>
              {form.avatarUrl && (
                <button type="button" onClick={() => setForm((previous) => ({ ...previous, avatarUrl: '' }))} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
                  Gỡ ảnh
                </button>
              )}
              <p className="basis-full text-xs text-slate-500">JPEG, PNG hoặc WebP · tối đa 5 MB</p>
            </div>
          </div>

          <label className="block text-sm font-semibold text-slate-700">Họ và tên
            <input required value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">Email
            <input disabled value={user?.email || ''} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-normal text-slate-500" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">Số điện thoại
            <input type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </label>
          {message && <p role="status" className="text-sm text-emerald-700">{message}</p>}
          {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
          <button disabled={saving} className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">
            {saving ? 'Đang lưu…' : 'Lưu thông tin'}
          </button>
        </form>
      </section>

      <section className="mt-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-bold text-slate-900">Đổi mật khẩu</h2>
        <p className="mt-1 text-sm text-slate-500">Nhập mật khẩu hiện tại để xác nhận thay đổi.</p>
        <form onSubmit={submitPassword} className="mt-5 space-y-4">
          <label className="block text-sm font-semibold text-slate-700">Mật khẩu hiện tại
            <input type="password" autoComplete="current-password" required value={passwordForm.currentPassword} onChange={(event) => setPasswordForm({ ...passwordForm, currentPassword: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">Mật khẩu mới
            <input type="password" autoComplete="new-password" minLength={8} required value={passwordForm.newPassword} onChange={(event) => setPasswordForm({ ...passwordForm, newPassword: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">Nhập lại mật khẩu mới
            <input type="password" autoComplete="new-password" minLength={8} required value={passwordForm.confirmPassword} onChange={(event) => setPasswordForm({ ...passwordForm, confirmPassword: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </label>
          {passwordMessage && <p role="status" className="text-sm text-emerald-700">{passwordMessage}</p>}
          {passwordError && <p role="alert" className="text-sm text-rose-700">{passwordError}</p>}
          <button disabled={savingPassword} className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700 disabled:opacity-50">
            {savingPassword ? 'Đang cập nhật…' : 'Đổi mật khẩu'}
          </button>
        </form>
      </section>
    </div>
  );
}
