import { useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';
import Table, { useSort, useSortedRows } from '../components/Table.jsx';
import Stars, { ratingText } from '../components/Stars.jsx';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [sort, toggle] = useSort('ratedAt');
  const sorted = useSortedRows(data?.raters || [], sort);

  useEffect(() => {
    api.get('/owner/dashboard').then((r) => setData(r.data)).catch((e) => setErr(errMsg(e)));
  }, []);

  if (err) return <section><h1>My store</h1><p className="banner error-banner">{err}</p></section>;
  if (!data) return <p>Loading…</p>;

  const { store } = data;
  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'rating', label: 'Rating', render: (r) => <><Stars value={r.rating} /> <span className="muted">{r.rating}</span></> },
    { key: 'ratedAt', label: 'Rated on', render: (r) => new Date(r.ratedAt).toLocaleDateString() },
  ];

  return (
    <section>
      <h1>{store.name}</h1>
      <p className="lede">{store.address}</p>
      <dl className="stats">
        <div><dt>Average rating</dt><dd>{store.averageRating == null ? '—' : store.averageRating.toFixed(1)}</dd></div>
        <div><dt>Ratings received</dt><dd>{store.ratingCount}</dd></div>
      </dl>
      <h2>People who rated your store</h2>
      <Table columns={columns} rows={sorted} {...sort} onSort={toggle} empty="No one has rated your store yet." />
      <p className="muted">{ratingText(store.averageRating)} across {store.ratingCount} rating{store.ratingCount === 1 ? '' : 's'}.</p>
    </section>
  );
}
