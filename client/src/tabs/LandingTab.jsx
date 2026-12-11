import { useState } from 'react';
import { Field, ImageUpload } from '../components/UI';
import EventPage from '../components/EventPage';

const META = {
  about: { label: 'About the event', body: true, a: 'Highlight' },
  schedule: { label: 'Event schedule', a: 'Time', b: 'Session' },
  speakers: { label: 'Speakers / guests', a: 'Name', b: 'Role or bio' },
  sponsors: { label: 'Sponsors', a: 'Sponsor name', b: 'Website or note' },
  venue: { label: 'Venue details', body: true },
  faq: { label: 'FAQs', a: 'Question', b: 'Answer' },
  contact: { label: 'Contact information', body: true },
};

function SectionEditor({ s, index, count, onChange, onMove, onRemove }) {
  const [open, setOpen] = useState(false);
  const m = META[s.type];
  const items = s.items || [];
  const setItem = (i, patch) => onChange({ items: items.map((it, j) => (j === i ? { ...it, ...patch } : it)) });
  return (
    <div className="card stack sec-card">
      <div className="row between wrap gap">
        <button type="button" className="link strong" onClick={() => setOpen(!open)}>{open ? '▾' : '▸'} {s.title || m.label} <span className="muted">({m.label}{s.visible ? '' : ', hidden'})</span></button>
        <div className="row gap wrap">
          <button type="button" className="btn ghost small" onClick={() => onMove(-1)} disabled={index === 0}>Up</button>
          <button type="button" className="btn ghost small" onClick={() => onMove(1)} disabled={index === count - 1}>Down</button>
          <button type="button" className="btn ghost small" onClick={() => onChange({ visible: !s.visible })}>{s.visible ? 'Hide' : 'Show'}</button>
          <button type="button" className="btn ghost small" onClick={onRemove}>Remove</button>
        </div>
      </div>
      {open && (
        <div className="stack">
          <Field label="Section heading"><input value={s.title} onChange={(e) => onChange({ title: e.target.value })} /></Field>
          {m.body && <Field label="Text"><textarea rows={4} value={s.body} onChange={(e) => onChange({ body: e.target.value })} /></Field>}
          {m.a && (
            <>
              {items.map((it, i) => (
                <div className="row gap wrap end" key={i}>
                  <Field label={m.a}><input value={it.a} onChange={(e) => setItem(i, { a: e.target.value })} /></Field>
                  {m.b && <Field label={m.b}><input value={it.b} onChange={(e) => setItem(i, { b: e.target.value })} /></Field>}
                  <button type="button" className="btn ghost small" onClick={() => onChange({ items: items.filter((_, j) => j !== i) })}>Delete</button>
                </div>
              ))}
              <div><button type="button" className="btn ghost small" onClick={() => onChange({ items: [...items, { a: '', b: '' }] })}>Add item</button></div>
            </>
          )}
          <ImageUpload label="Section image (optional)" value={s.image} onChange={(url) => onChange({ image: url })} />
        </div>
      )}
    </div>
  );
}

export default function LandingTab({ ev, set }) {
  const sections = ev.sections || [];
  const theme = ev.theme || {};
  const setTheme = (p) => set({ theme: { ...theme, ...p } });
  const setSection = (i, p) => set({ sections: sections.map((s, j) => (j === i ? { ...s, ...p } : s)) });
  const move = (i, d) => {
    const a = [...sections];
    const j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    set({ sections: a });
  };
  const add = (type) => set({ sections: [...sections, { type, title: META[type].label, body: '', items: [], visible: true }] });

  return (
    <div className="builder">
      <div className="stack">
        <section className="card stack">
          <h3>Headline and look</h3>
          <Field label="Page heading"><input value={ev.headline || ''} onChange={(e) => set({ headline: e.target.value })} /></Field>
          <Field label="Tagline"><input value={ev.tagline || ''} onChange={(e) => set({ tagline: e.target.value })} /></Field>
          <div className="grid2">
            <Field label="Layout">
              <select value={theme.template || 'classic'} onChange={(e) => setTheme({ template: e.target.value })}>
                <option value="classic">Classic (banner on top)</option>
                <option value="modern">Modern (banner as background)</option>
              </select>
            </Field>
            <Field label="Font">
              <select value={theme.font || 'sans'} onChange={(e) => setTheme({ font: e.target.value })}>
                <option value="sans">Clean sans-serif</option><option value="serif">Serif</option><option value="rounded">Friendly</option><option value="mono">Monospace</option>
              </select>
            </Field>
          </div>
          <div className="grid3">
            <Field label="Accent color"><input type="color" value={theme.primary || '#0f766e'} onChange={(e) => setTheme({ primary: e.target.value })} /></Field>
            <Field label="Background"><input type="color" value={theme.background || '#ffffff'} onChange={(e) => setTheme({ background: e.target.value })} /></Field>
            <Field label="Text color"><input type="color" value={theme.text || '#1f2937'} onChange={(e) => setTheme({ text: e.target.value })} /></Field>
          </div>
          <p className="muted">Banner and logo are set in the Details step.</p>
        </section>

        <h3>Sections</h3>
        {sections.length === 0 && <p className="muted">No sections. Add one below.</p>}
        {sections.map((s, i) => (
          <SectionEditor key={s._id || i} s={s} index={i} count={sections.length} onChange={(p) => setSection(i, p)} onMove={(d) => move(i, d)} onRemove={() => set({ sections: sections.filter((_, j) => j !== i) })} />
        ))}
        <div className="row gap wrap">
          {Object.entries(META).map(([type, m]) => <button type="button" key={type} className="chip" onClick={() => add(type)}>+ {m.label}</button>)}
        </div>
      </div>

      <div className="preview-pane">
        <div className="preview-head">Live preview</div>
        <div className="preview-frame"><EventPage event={ev} preview /></div>
      </div>
    </div>
  );
}
