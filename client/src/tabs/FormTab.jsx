import { Field } from '../components/UI';
import { uid } from '../utils';

const TYPES = [['text', 'Short text'], ['textarea', 'Long text'], ['email', 'Email'], ['phone', 'Phone'], ['number', 'Number'], ['select', 'Dropdown'], ['radio', 'Radio buttons'], ['checkbox', 'Checkboxes'], ['date', 'Date']];
const PRESETS = [
  { key: 'college', label: 'College / University', type: 'text' },
  { key: 'course', label: 'Course / Branch', type: 'text' },
  { key: 'year', label: 'Year of study', type: 'select', options: ['1st year', '2nd year', '3rd year', '4th year', 'Other'] },
  { key: 'company', label: 'Company', type: 'text' },
  { key: 'designation', label: 'Designation', type: 'text' },
  { key: 'age', label: 'Age', type: 'number', min: 1, max: 120 },
  { key: 'gender', label: 'Gender', type: 'radio', options: ['Male', 'Female', 'Other', 'Prefer not to say'] },
  { key: 'address', label: 'Address', type: 'textarea' },
];
const hasOptions = (t) => ['select', 'radio', 'checkbox'].includes(t);

export default function FormTab({ ev, set }) {
  const fields = ev.formFields || [];
  const upd = (i, patch) => set({ formFields: fields.map((f, j) => (j === i ? { ...f, ...patch } : f)) });
  const move = (i, d) => {
    const a = [...fields];
    const j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    set({ formFields: a });
  };
  const unused = PRESETS.filter((p) => !fields.some((f) => f.key === p.key));

  return (
    <div className="stack">
      <p className="muted">These questions appear on your public page. Participants also pick a ticket category.</p>
      {fields.map((f, i) => (
        <div className="card stack" key={f.key}>
          <div className="row gap wrap end">
            <Field label="Question"><input value={f.label} onChange={(e) => upd(i, { label: e.target.value })} /></Field>
            <Field label="Answer type">
              <select value={f.type} onChange={(e) => upd(i, { type: e.target.value, options: hasOptions(e.target.value) ? f.options?.length ? f.options : ['Option 1', 'Option 2'] : [] })}>
                {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <label className="check"><input type="checkbox" checked={!!f.required} onChange={(e) => upd(i, { required: e.target.checked })} /> Required</label>
          </div>
          {hasOptions(f.type) && (
            <Field label="Options (one per line)">
              <textarea rows={3} value={(f.options || []).join('\n')} onChange={(e) => upd(i, { options: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) })} />
            </Field>
          )}
          {['text', 'textarea', 'number'].includes(f.type) && (
            <div className="grid2">
              <Field label={f.type === 'number' ? 'Minimum value (optional)' : 'Minimum length (optional)'}><input type="number" value={f.min ?? ''} onChange={(e) => upd(i, { min: e.target.value === '' ? null : Number(e.target.value) })} /></Field>
              <Field label={f.type === 'number' ? 'Maximum value (optional)' : 'Maximum length (optional)'}><input type="number" value={f.max ?? ''} onChange={(e) => upd(i, { max: e.target.value === '' ? null : Number(e.target.value) })} /></Field>
            </div>
          )}
          <div className="row gap">
            <button type="button" className="btn ghost small" onClick={() => move(i, -1)} disabled={i === 0}>Move up</button>
            <button type="button" className="btn ghost small" onClick={() => move(i, 1)} disabled={i === fields.length - 1}>Move down</button>
            <button type="button" className="btn ghost small" onClick={() => set({ formFields: fields.filter((_, j) => j !== i) })}>Remove</button>
          </div>
        </div>
      ))}
      {fields.length === 0 && <p className="muted">No questions yet. Add one below.</p>}
      <section className="card stack">
        <h3>Add a question</h3>
        <div className="row wrap gap">
          {unused.map((p) => <button type="button" key={p.key} className="chip" onClick={() => set({ formFields: [...fields, { ...p, required: false }] })}>+ {p.label}</button>)}
        </div>
        <div><button type="button" className="btn ghost" onClick={() => set({ formFields: [...fields, { key: 'q_' + uid(), label: 'New question', type: 'text', required: false, options: [] }] })}>Add custom question</button></div>
      </section>
    </div>
  );
}
