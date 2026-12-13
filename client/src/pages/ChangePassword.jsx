import { useState } from 'react';
import api, { errMsg, fieldErrors } from '../api.js';
import Field from '../components/Field.jsx';
import { rules } from '../validation.js';

export default function ChangePassword() {
  const [v, setV] = useState({ currentPassword: '', newPassword: '' });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const errs = {};
    if (!v.currentPassword) errs.currentPassword = 'Enter your current password.';
    const pw = rules.password(v.newPassword);
    if (pw) errs.newPassword = pw;
    setErrors(errs);
    setMsg({ type: '', text: '' });
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await api.put('/auth/password', v);
      setV({ currentPassword: '', newPassword: '' });
      setMsg({ type: 'ok', text: 'Password updated.' });
    } catch (err) {
      setErrors(fieldErrors(err));
      setMsg({ type: 'err', text: errMsg(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="narrow">
      <h1>Change password</h1>
      <form onSubmit={submit} noValidate className="form">
        <Field label="Current password" type="password" value={v.currentPassword} onChange={(e) => setV({ ...v, currentPassword: e.target.value })} error={errors.currentPassword} autoComplete="current-password" />
        <Field label="New password" type="password" value={v.newPassword} onChange={(e) => setV({ ...v, newPassword: e.target.value })} error={errors.newPassword}
          hint="8 to 16 characters, one uppercase letter and one special character" autoComplete="new-password" />
        {msg.text && <p className={msg.type === 'ok' ? 'banner ok-banner' : 'banner error-banner'} role="status">{msg.text}</p>}
        <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Update password'}</button>
      </form>
    </section>
  );
}
