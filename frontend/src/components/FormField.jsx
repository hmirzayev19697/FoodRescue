export function FormField({
  as: Control = 'input',
  id,
  label,
  error,
  full = false,
  ...controlProps
}) {
  return (
    <div className={`form-field${full ? ' form-field--full' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <Control
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...controlProps}
      />
      {error && (
        <span id={`${id}-error`} className="field-error">
          {error}
        </span>
      )}
    </div>
  );
}
