import { useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';
import Table, { useSort } from '../components/Table.jsx';
import Stars, { ratingText } from '../components/Stars.jsx';

export default function UserStores() {
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sort, toggle] = useSort('name');
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      api.get('/stores', { params: { ...filters, ...sort } })
        .then((r) => { setRows(r.data); setErr(''); })
        .catch((e) => setErr(errMsg(e)));
    }, 250);
    return () => clearTimeout(t);
  }, [filters, sort]);

  async function rate(store, n) {
    setBusyId(store.id);
    try {
      const { data } = await api.put(`/stores/${store.id}/rating`, { rating: n });
      setRows((rs) => rs.map((r) => (r.id === data.id ? data : r)));
      setErr('');
    } catch (e) {
      setErr(errMsg(e));
    } finally {
      setBusyId(null);
    }
  }

  const columns = [
    { key: 'name', label: 'Store' },
    { key: 'address', label: 'Address' },
    { key: 'overallRating', label: 'Overall rating', render: (r) => ratingText(r.overallRating) },
    { key: 'myRating', label: 'Your rating', render: (r) => (r.myRating ? `${r.myRating} / 5` : 'Not rated') },
    {
      key: 'rate', label: 'Rate this store', sortable: false,
      render: (r) => (
        <Stars value={r.myRating} busy={busyId === r.id} onRate={(n) => rate(r, n)}
          label={r.myRating ? `Change your rating for ${r.name}` : `Rate ${r.name}`} />
      ),
    },
  ];

  return (
    <section>
      <h1>Stores</h1>
      <p className="lede">Select a star count to rate a store. Select a different one later to change it.</p>
      <div className="filters" role="search">
        <input placeholder="Search by store name" aria-label="Search by store name" value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <input placeholder="Search by address" aria-label="Search by address" value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
      </div>
      {err && <p className="banner error-banner" role="alert">{err}</p>}
      <Table columns={columns} rows={rows} {...sort} onSort={toggle} empty="No stores match your search." />
    </section>
  );
}
