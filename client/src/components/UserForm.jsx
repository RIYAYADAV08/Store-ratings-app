import { useState } from 'react';
import Field from './Field.jsx';
import { validate } from '../validation.js';
import { errMsg, fieldErrors } from '../api.js';

const blank = { name: '', email: '', address: '', password: '', role: 'USER' };

export default function UserForm({ withRole = false, submitLabel, onSubmit, resetOnSuccess = false }) {
  const [v, setV] = useState(blank);
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const errs = validate(v, ['name', 'email', 'address', 'password']);
    setErrors(errs);
    setMsg('');
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await onSubmit(v);
      if (resetOnSuccess) setV(blank);
    } catch (err) {
      setErrors(fieldErrors(err));
      setMsg(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="form">
      <Field label="Full name" value={v.name} onChange={set('name')} error={errors.name} hint="20 to 60 characters" autoComplete="name" />
      <Field label="Email" type="email" value={v.email} onChange={set('email')} error={errors.email} autoComplete="email" />
      <Field label="Address" as="textarea" rows="3" value={v.address} onChange={set('address')} error={errors.address} hint="Up to 400 characters" />
      <Field label="Password" type="password" value={v.password} onChange={set('password')} error={errors.password}
        hint="8 to 16 characters, one uppercase letter and one special character" autoComplete="new-password" />
      {withRole && (
        <Field label="Role" as="select" value={v.role} onChange={set('role')}>
          <option value="USER">Normal user</option>
          <option value="STORE_OWNER">Store owner</option>
          <option value="ADMIN">Administrator</option>
        </Field>
      )}
      {msg && <p className="banner error-banner" role="alert">{msg}</p>}
      <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
    </form>
  );
}
