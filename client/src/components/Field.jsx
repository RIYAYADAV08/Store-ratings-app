import { useId } from 'react';

export default function Field({ label, error, hint, as = 'input', children, ...props }) {
  const id = useId();
  const Tag = as;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Tag id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} {...props}>
        {children}
      </Tag>
      {hint && !error && <p className="hint">{hint}</p>}
      {error && <p className="error" id={`${id}-e`}>{error}</p>}
    </div>
  );
}
