import { useState } from 'react';
import { asset } from '../api';
import { FONTS, fmtDate, fmtTime } from '../utils';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9][0-9\s-]{6,14}$/;

// Same rules as the server (the server is the real gatekeeper)
function validate(fields, answers) {
  const e = {};
  for (const f of fields) {
    const v = answers[f.key];
    const empty = v === undefined || v === '' || (Array.isArray(v) && !v.length);
    if (empty) { if (f.required) e[f.key] = `${f.label} is required`; continue; }
    if (f.type === 'email' && !EMAIL.test(v)) e[f.key] = 'Enter a valid email address';
    if (f.type === 'phone' && !PHONE.test(v)) e[f.key] = 'Enter a valid phone number';
    if (['text', 'textarea'].includes(f.type)) {
      if (f.min != null && v.length < f.min) e[f.key] = `At least ${f.min} characters`;
      if (f.max != null && v.length > f.max) e[f.key] = `At most ${f.max} characters`;
    }
    if (f.type === 'number') {
      if (Number.isNaN(Number(v))) e[f.key] = 'Enter a number';
      else if (f.min != null && Number(v) < f.min) e[f.key] = `Must be at least ${f.min}`;
      else if (f.max != null && Number(v) > f.max) e[f.key] = `Must be at most ${f.max}`;
    }
  }
  return e;
}

function FieldInput({ f, value, onChange }) {
  const id = 'f_' + f.key;
  switch (f.type) {
    case 'textarea': return <textarea id={id} rows={3} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
    case 'select':
      return (
        <select id={id} value={value || ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">Select...</option>
          {(f.options || []).map((o) => <option key={o}>{o}</option>)}
        </select>
      );
    case 'radio':
      return <div className="opts">{(f.options || []).map((o) => <label key={o} className="check"><input type="radio" name={f.key} checked={value === o} onChange={() => onChange(o)} /> {o}</label>)}</div>;
    case 'checkbox': {
      const arr = value || [];
      return (
        <div className="opts">
          {(f.options || []).map((o) => (
            <label key={o} className="check">
              <input type="checkbox" checked={arr.includes(o)} onChange={(e) => onChange(e.target.checked ? [...arr, o] : arr.filter((x) => x !== o))} /> {o}
            </label>
          ))}
        </div>
      );
    }
    default: {
      const type = { email: 'email', phone: 'tel', number: 'number', date: 'date' }[f.type] || 'text';
      return <input id={id} type={type} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
    }
  }
}

function RegistrationForm({ event, availability, preview, onSubmit }) {
  const [ticketId, setTicketId] = useState('');
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const av = availability;
  const open = preview ? false : av.open;

  async function submit(e) {
    e.preventDefault();
    if (!open) return;
    const v = validate(event.formFields, answers);
    if (!ticketId) v.ticketId = 'Choose a ticket category';
    setErrors(v);
    setErr('');
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      await onSubmit(ticketId, answers);
    } catch (x) {
      setErrors(x.errors || {});
      setErr(x.message);
      setBusy(false);
    }
  }

  return (
    <section className="ep-section" id="register">
      <h2>Register</h2>
      {preview && <div className="alert">Preview only. Registration is switched off here.</div>}
      {!preview && !av.open && <div className="alert error">{av.reason}</div>}
      {!preview && av.open && <p className="muted">{av.remaining} seats left</p>}
      <form onSubmit={submit} noValidate className="stack">
        <div className="field">
          <span>Ticket category</span>
          <div className="tickets">
            {av.tickets.map((t) => (
              <label key={t._id || t.name} className={`ticket ${ticketId === t._id ? 'on' : ''} ${t.remaining <= 0 && !preview ? 'off' : ''}`}>
                <input type="radio" name="ticket" disabled={!open || t.remaining <= 0} checked={ticketId === t._id} onChange={() => setTicketId(t._id)} />
                <b>{t.name || 'Untitled'}</b>
                <small>{t.remaining <= 0 && !preview ? 'Sold out' : `${t.remaining} seats left`}</small>
              </label>
            ))}
          </div>
          {errors.ticketId && <small className="err">{errors.ticketId}</small>}
        </div>
        {event.formFields.map((f) => (
          <div className="field" key={f.key}>
            <span>{f.label}{f.required && ' *'}</span>
            <fieldset disabled={!open} className="plain"><FieldInput f={f} value={answers[f.key]} onChange={(val) => setAnswers({ ...answers, [f.key]: val })} /></fieldset>
            {errors[f.key] && <small className="err">{errors[f.key]}</small>}
          </div>
        ))}
        {err && <div className="alert error" role="alert">{err}</div>}
        <button className="btn themed" disabled={!open || busy}>{busy ? 'Registering...' : 'Complete registration'}</button>
      </form>
    </section>
  );
}

function Section({ s, event }) {
  const items = s.items || [];
  return (
    <section className="ep-section">
      <h2>{s.title}</h2>
      {s.image && <img className="sec-img" src={asset(s.image)} alt="" />}
      {s.type === 'about' && (
        <>
          {(s.body || event.description) && <p className="pre">{s.body || event.description}</p>}
          {items.length > 0 && <ul className="highlights">{items.map((it, i) => <li key={i}>{it.a}</li>)}</ul>}
        </>
      )}
      {s.type === 'schedule' && <ul className="schedule">{items.map((it, i) => <li key={i}><b>{it.a}</b><span>{it.b}</span></li>)}</ul>}
      {s.type === 'speakers' && <div className="cards">{items.map((it, i) => <div className="mini" key={i}><b>{it.a}</b><span>{it.b}</span></div>)}</div>}
      {s.type === 'sponsors' && <div className="cards">{items.map((it, i) => <div className="mini" key={i}><b>{it.a}</b><span>{it.b}</span></div>)}</div>}
      {s.type === 'venue' && (
        <>
          <p><b>{event.mode === 'online' ? 'Online' : 'In person'}</b>{event.venue && ` · ${event.venue}`}</p>
          {s.body && <p className="pre">{s.body}</p>}
        </>
      )}
      {s.type === 'faq' && items.map((it, i) => <details key={i}><summary>{it.a}</summary><p className="pre">{it.b}</p></details>)}
      {s.type === 'contact' && (
        <>
          {s.body && <p className="pre">{s.body}</p>}
          <p>{event.organizerName && <>{event.organizerName}<br /></>}{event.contactEmail && <a href={`mailto:${event.contactEmail}`}>{event.contactEmail}</a>}{event.contactPhone && <><br />{event.contactPhone}</>}</p>
        </>
      )}
    </section>
  );
}

// The landing page. Used for the public page, the owner's preview and the live preview in the builder.
export default function EventPage({ event, availability, preview = false, onSubmit }) {
  const t = event.theme || {};
  const av = availability || {
    open: false, remaining: 0,
    tickets: (event.tickets || []).map((x) => ({ ...x, remaining: Number(x.quantity) || 0 })),
  };
  const style = { '--primary': t.primary || '#0f766e', '--bg': t.background || '#fff', '--text': t.text || '#1f2937', fontFamily: FONTS[t.font] || FONTS.sans };
  const banner = asset(event.banner);
  const when = [fmtDate(event.date), event.startTime && fmtTime(event.startTime) + (event.endTime ? ' – ' + fmtTime(event.endTime) : '')].filter(Boolean).join(' · ');

  return (
    <div className={`ep ep-${t.template || 'classic'}`} style={style}>
      <div className="hero" style={t.template === 'modern' && banner ? { backgroundImage: `linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.55)), url(${banner})` } : undefined}>
        {t.template !== 'modern' && banner && <img className="hero-img" src={banner} alt="" />}
        <div className="hero-body">
          {event.logo && <img className="hero-logo" src={asset(event.logo)} alt="" />}
          {event.status === 'cancelled' && <div className="alert error">This event has been cancelled</div>}
          <h1>{event.headline || event.name}</h1>
          {event.tagline && <p className="lead">{event.tagline}</p>}
          <p className="meta">{when}{event.venue && ` · ${event.venue}`}{event.mode && ` · ${event.mode === 'online' ? 'Online' : 'In person'}`}</p>
          <a href="#register" className="btn themed">Register now</a>
        </div>
      </div>
      <div className="ep-wrap">
        {(event.sections || []).filter((s) => s.visible !== false).map((s, i) => <Section key={s._id || i} s={s} event={event} />)}
        <RegistrationForm event={event} availability={av} preview={preview} onSubmit={onSubmit} />
        {event.org && <p className="muted center-text">Organized by {event.org.name}</p>}
      </div>
    </div>
  );
}
