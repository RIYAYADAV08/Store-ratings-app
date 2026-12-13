import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth, homeFor } from '../auth.jsx';
import Field from '../components/Field.jsx';

export default function Login() {
  const [v, setV] = useState({ email: '', password: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const { data } = await api.post('/auth/login', v);
      login(data);
      navigate(homeFor(data.user.role), { replace: true });
    } catch (err) {
      setMsg(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <h1>Shelf Ratings</h1>
      <p className="lede">Log in to rate stores or manage them.</p>
      <form onSubmit={submit} className="form">
        <Field label="Email" type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} autoComplete="email" required />
        <Field label="Password" type="password" value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} autoComplete="current-password" required />
        {msg && <p className="banner error-banner" role="alert">{msg}</p>}
        <button className="btn primary" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="alt">New here? <Link to="/signup">Create an account</Link></p>
    </div>
  );
}
