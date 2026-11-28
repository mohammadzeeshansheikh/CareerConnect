function FormInput({
  id,
  label,
  type = 'text',
  placeholder = '',
  error,
  register,
  as = 'input',
  rows = 4,
  options = [],
  required = false,
  disabled = false,
}) {
  const inputClass = `${as === 'select' ? 'form-select' : 'form-control'} ${
    error ? 'is-invalid' : ''
  }`.trim();

  return (
    <div className="mb-3">
      {label && (
        <label htmlFor={id} className="form-label">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}

      {as === 'textarea' ? (
        <textarea
          id={id}
          rows={rows}
          className={inputClass}
          placeholder={placeholder}
          disabled={disabled}
          {...register}
        />
      ) : as === 'select' ? (
        <select id={id} className={inputClass} disabled={disabled} {...register}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          type={type}
          className={inputClass}
          placeholder={placeholder}
          disabled={disabled}
          {...register}
        />
      )}

      {error && (
        <div className="invalid-feedback d-block">
          <i className="bi bi-exclamation-circle me-1"></i>
          {error.message}
        </div>
      )}
    </div>
  );
}

export default FormInput;
