import { useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    api.get('/admin/stats').then((r) => setStats(r.data)).catch((e) => setErr(errMsg(e)));
  }, []);

  const items = stats && [
    ['Users', stats.totalUsers],
    ['Stores', stats.totalStores],
    ['Ratings submitted', stats.totalRatings],
  ];
  return (
    <section>
      <h1>Overview</h1>
      {err && <p className="banner error-banner">{err}</p>}
      {!stats && !err && <p>Loading…</p>}
      {items && (
        <dl className="stats">
          {items.map(([label, n]) => (
            <div key={label}><dt>{label}</dt><dd>{n}</dd></div>
          ))}
        </dl>
      )}
    </section>
  );
}
