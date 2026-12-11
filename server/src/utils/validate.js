const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9][0-9\s-]{6,14}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// Validates the answers of one participant against the event's dynamic form fields.
// Returns { errors: {fieldKey: message}, clean: {fieldKey: value} }
function validateAnswers(fields, answers = {}) {
  const errors = {};
  const clean = {};
  for (const f of fields) {
    let v = answers[f.key];
    const empty =
      v === undefined || v === null || (typeof v === 'string' && v.trim() === '') || (Array.isArray(v) && v.length === 0);
    if (empty) {
      if (f.required) errors[f.key] = `${f.label} is required`;
      continue;
    }
    const opts = [...(f.options || [])];
    switch (f.type) {
      case 'text':
      case 'textarea': {
        v = String(v).trim();
        if (v.length > 2000) errors[f.key] = `${f.label} is too long`;
        else if (f.min != null && v.length < f.min) errors[f.key] = `${f.label} must be at least ${f.min} characters`;
        else if (f.max != null && v.length > f.max) errors[f.key] = `${f.label} must be at most ${f.max} characters`;
        break;
      }
      case 'email':
        v = String(v).trim().toLowerCase();
        if (!EMAIL.test(v)) errors[f.key] = 'Enter a valid email address';
        break;
      case 'phone':
        v = String(v).trim();
        if (!PHONE.test(v)) errors[f.key] = 'Enter a valid phone number';
        break;
      case 'number': {
        const n = Number(v);
        if (Number.isNaN(n)) errors[f.key] = `${f.label} must be a number`;
        else if (f.min != null && n < f.min) errors[f.key] = `${f.label} must be at least ${f.min}`;
        else if (f.max != null && n > f.max) errors[f.key] = `${f.label} must be at most ${f.max}`;
        v = n;
        break;
      }
      case 'select':
      case 'radio':
        v = String(v);
        if (!opts.includes(v)) errors[f.key] = 'Choose one of the listed options';
        break;
      case 'checkbox': {
        const arr = Array.isArray(v) ? v.map(String) : [String(v)];
        if (!arr.every((x) => opts.includes(x))) errors[f.key] = 'Choose only from the listed options';
        v = arr;
        break;
      }
      case 'date':
        v = String(v);
        if (!DATE.test(v) || Number.isNaN(Date.parse(v))) errors[f.key] = 'Enter a valid date';
        break;
    }
    if (!errors[f.key]) clean[f.key] = v;
  }
  return { errors, clean };
}

module.exports = { validateAnswers, EMAIL, PHONE, DATE };
