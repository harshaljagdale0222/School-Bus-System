export function FormField({ label, required = false, error, hint, full = false, children }) {
  return (
    <div className={`form-field ${full ? 'full' : ''}`}>
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="form-required">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <span className="form-error">{error}</span>
      ) : (
        hint && <span className="form-hint">{hint}</span>
      )}
    </div>
  );
}

export function TextInput({ error, className = '', ...props }) {
  return <input className={`form-input ${error ? 'has-error' : ''} ${className}`} {...props} />;
}

export function SelectInput({ error, options = [], placeholder, className = '', ...props }) {
  return (
    <select className={`form-select ${error ? 'has-error' : ''} ${className}`} {...props}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

export function TextAreaInput({ error, className = '', rows = 3, ...props }) {
  return (
    <textarea
      rows={rows}
      className={`form-textarea ${error ? 'has-error' : ''} ${className}`}
      {...props}
    />
  );
}
