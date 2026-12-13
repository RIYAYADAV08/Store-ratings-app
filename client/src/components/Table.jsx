import { useMemo, useState } from 'react';

// Controlled sortable table. Pass `sortBy`, `order` and `onSort` for server-side sorting.
export default function Table({ columns, rows, sortBy, order, onSort, empty = 'Nothing to show yet.' }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((c) => {
              const active = sortBy === c.key;
              return (
                <th key={c.key} aria-sort={active ? (order === 'asc' ? 'ascending' : 'descending') : 'none'}>
                  {c.sortable === false ? (
                    c.label
                  ) : (
                    <button type="button" className="sort" onClick={() => onSort(c.key)}>
                      {c.label}
                      <span aria-hidden="true" className={active ? 'arrow on' : 'arrow'}>
                        {active ? (order === 'asc' ? '▲' : '▼') : '↕'}
                      </span>
                    </button>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length} className="empty">{empty}</td></tr>
          ) : (
            rows.map((r) => (
              <tr key={r.id}>
                {columns.map((c) => (
                  <td key={c.key} data-label={c.label}>{c.render ? c.render(r) : r[c.key] ?? '—'}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

// Sort state helper. `toggle(key)` flips direction on the active column.
export function useSort(initialKey) {
  const [sort, setSort] = useState({ sortBy: initialKey, order: 'asc' });
  const toggle = (key) =>
    setSort((s) => (s.sortBy === key ? { sortBy: key, order: s.order === 'asc' ? 'desc' : 'asc' } : { sortBy: key, order: 'asc' }));
  return [sort, toggle];
}

// Client-side sorting for small tables whose data is already loaded.
export function useSortedRows(rows, sort) {
  return useMemo(() => {
    const dir = sort.order === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const x = a[sort.sortBy], y = b[sort.sortBy];
      if (x == null) return 1;
      if (y == null) return -1;
      return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * dir;
    });
  }, [rows, sort]);
}
