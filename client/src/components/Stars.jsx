// Read-only when `onRate` is omitted. Otherwise each star is a button that submits that rating.
export default function Stars({ value, onRate, busy, label }) {
  return (
    <span className="stars" role={onRate ? 'group' : 'img'} aria-label={onRate ? label : `${value ?? 0} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const on = value != null && n <= Math.round(value);
        const star = <span className={on ? 'star on' : 'star'} aria-hidden="true">★</span>;
        return onRate ? (
          <button key={n} type="button" disabled={busy} onClick={() => onRate(n)} aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={value === n}>
            {star}
          </button>
        ) : (
          <span key={n}>{star}</span>
        );
      })}
    </span>
  );
}

export const ratingText = (v) => (v == null ? 'No ratings yet' : `${v.toFixed(1)} / 5`);
