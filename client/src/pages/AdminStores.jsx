import { useCallback, useEffect, useState } from 'react';
import api, { errMsg, fieldErrors } from '../api.js';
import Table, { useSort } from '../components/Table.jsx';
import Field from '../components/Field.jsx';
import { ratingText } from '../components/Stars.jsx';
import { validate } from '../validation.js';

const blank = { name: '', email: '', address: '', ownerId: '' };

function AddStore({ onAdded }) {
  const [v, setV] = useState(blank);
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [owners, setOwners] = useState([]);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  const loadOwners = () => api.get('/admin/store-owners').then((r) => setOwners(r.data)).catch(() => {});
  useEffect(() => { loadOwners(); }, []);

  async function submit(e) {
    e.preventDefault();
    const errs = validate(v, ['name', 'email', 'address']);
    setErrors(errs);
    setMsg({ type: '', text: '' });
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await api.post('/admin/stores', { ...v, ownerId: v.ownerId || undefined });
      setMsg({ type: 'ok', text: `${v.name.trim()} was added.` });
      setV(blank);
      loadOwners();
      onAdded();
    } catch (err) {
      setErrors(fieldErrors(err));
      setMsg({ type: 'err', text: errMsg(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="form">
      <Field label="Store name" value={v.name} onChange={set('name')} error={errors.name} hint="20 to 60 characters" />
      <Field label="Store email" type="email" value={v.email} onChange={set('email')} error={errors.email} />
      <Field label="Address" as="textarea" rows="3" value={v.address} onChange={set('address')} error={errors.address} hint="Up to 400 characters" />
      <Field label="Store owner" as="select" value={v.ownerId} onChange={set('ownerId')} error={errors.ownerId}
        hint="Only owners without a store are listed. Add owners from the Users page.">
        <option value="">No owner yet</option>
        {owners.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.email})</option>)}
      </Field>
      {msg.text && <p className={msg.type === 'ok' ? 'banner ok-banner' : 'banner error-banner'} role="status">{msg.text}</p>}
      <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Add store'}</button>
    </form>
  );
}

export default function AdminStores() {
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sort, toggle] = useSort('name');
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState('');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      api.get('/admin/stores', { params: { ...filters, ...sort } })
        .then((r) => { setRows(r.data); setErr(''); })
        .catch((e) => setErr(errMsg(e)));
    }, 250);
    return () => clearTimeout(t);
  }, [filters, sort, tick]);

  const f = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });
  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    { key: 'rating', label: 'Rating', render: (r) => ratingText(r.rating) },
  ];

  return (
    <section>
      <h1>Stores</h1>
      <details className="panel">
        <summary>Add a store</summary>
        <AddStore onAdded={() => setTick((n) => n + 1)} />
      </details>
      <div className="filters" role="search">
        <input placeholder="Filter by name" aria-label="Filter by name" value={filters.name} onChange={f('name')} />
        <input placeholder="Filter by email" aria-label="Filter by email" value={filters.email} onChange={f('email')} />
        <input placeholder="Filter by address" aria-label="Filter by address" value={filters.address} onChange={f('address')} />
      </div>
      {err && <p className="banner error-banner" role="alert">{err}</p>}
      <Table columns={columns} rows={rows} {...sort} onSort={toggle} empty="No stores match these filters." />
    </section>
  );
}
