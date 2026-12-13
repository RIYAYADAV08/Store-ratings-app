import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';
import Table, { useSort } from '../components/Table.jsx';
import UserForm from '../components/UserForm.jsx';
import { ratingText } from '../components/Stars.jsx';
import { roleLabel } from '../auth.jsx';

export default function AdminUsers() {
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sort, toggle] = useSort('name');
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState('');
  const [detail, setDetail] = useState(null);
  const [added, setAdded] = useState('');

  const load = useCallback(() => {
    const t = setTimeout(() => {
      api.get('/admin/users', { params: { ...filters, ...sort } })
        .then((r) => { setRows(r.data); setErr(''); })
        .catch((e) => setErr(errMsg(e)));
    }, 250);
    return () => clearTimeout(t);
  }, [filters, sort]);
  useEffect(load, [load]);

  const f = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });
  const open = (id) => api.get(`/admin/users/${id}`).then((r) => setDetail(r.data)).catch((e) => setErr(errMsg(e)));

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    { key: 'role', label: 'Role', render: (r) => roleLabel(r.role) },
    { key: 'rating', label: 'Store rating', render: (r) => (r.role === 'STORE_OWNER' ? ratingText(r.rating) : '—') },
    { key: 'view', label: '', sortable: false, render: (r) => <button className="btn small" onClick={() => open(r.id)}>View</button> },
  ];

  return (
    <section>
      <h1>Users</h1>
      <details className="panel">
        <summary>Add a user</summary>
        <UserForm
          withRole
          resetOnSuccess
          submitLabel="Add user"
          onSubmit={async (v) => {
            await api.post('/admin/users', v);
            setAdded(`${v.name.trim()} was added.`);
            setFilters({ ...filters });
          }}
        />
        {added && <p className="banner ok-banner" role="status">{added}</p>}
      </details>

      <div className="filters" role="search">
        <input placeholder="Filter by name" aria-label="Filter by name" value={filters.name} onChange={f('name')} />
        <input placeholder="Filter by email" aria-label="Filter by email" value={filters.email} onChange={f('email')} />
        <input placeholder="Filter by address" aria-label="Filter by address" value={filters.address} onChange={f('address')} />
        <select aria-label="Filter by role" value={filters.role} onChange={f('role')}>
          <option value="">All roles</option>
          <option value="ADMIN">Administrator</option>
          <option value="USER">Normal user</option>
          <option value="STORE_OWNER">Store owner</option>
        </select>
      </div>
      {err && <p className="banner error-banner" role="alert">{err}</p>}
      <Table columns={columns} rows={rows} {...sort} onSort={toggle} empty="No users match these filters." />

      {detail && (
        <aside className="detail" aria-label="User details">
          <button className="btn small close" onClick={() => setDetail(null)}>Close</button>
          <h2>{detail.name}</h2>
          <dl>
            <dt>Email</dt><dd>{detail.email}</dd>
            <dt>Address</dt><dd>{detail.address}</dd>
            <dt>Role</dt><dd>{roleLabel(detail.role)}</dd>
            {detail.role === 'STORE_OWNER' && (<><dt>Store rating</dt><dd>{ratingText(detail.rating)}</dd></>)}
          </dl>
        </aside>
      )}
    </section>
  );
}
