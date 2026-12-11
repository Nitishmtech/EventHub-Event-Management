import { useState } from 'react';
import { uploadImage, asset } from '../api';

export const Loader = ({ text = 'Loading...' }) => <div className="center-msg"><div className="spinner" />{text}</div>;
export const ErrorBox = ({ children }) => (children ? <div className="alert error" role="alert">{children}</div> : null);

// Label + input wrapper with an inline error line
export function Field({ label, error, hint, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small className="muted">{hint}</small>}
      {error && <small className="err">{error}</small>}
    </label>
  );
}

export function ImageUpload({ label, value, onChange }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function pick(e) {
    const file = e.target.files[0];
    if (!file) return;
    setBusy(true);
    setErr('');
    try {
      onChange(await uploadImage(file));
    } catch (x) {
      setErr(x.message);
    }
    setBusy(false);
  }
  return (
    <div className="field">
      <span>{label}</span>
      {value && <img className="thumb" src={asset(value)} alt="" />}
      <input type="file" accept="image/*" onChange={pick} disabled={busy} />
      {busy && <small className="muted">Uploading...</small>}
      {value && <button type="button" className="link" onClick={() => onChange('')}>Remove image</button>}
      {err && <small className="err">{err}</small>}
    </div>
  );
}

const STATUS = { draft: 'Draft', published: 'Published', closed: 'Registration closed', cancelled: 'Cancelled' };
export const StatusBadge = ({ status }) => <span className={`badge ${status}`}>{STATUS[status] || status}</span>;

// Publish / unpublish / close / cancel / delete buttons, used in the editor and the manage page
export function StatusActions({ ev, onStatus, onDelete, busy }) {
  const s = ev.status;
  return (
    <div className="row wrap gap">
      {s === 'draft' && <button className="btn" disabled={busy} onClick={() => onStatus('published')}>Publish</button>}
      {s === 'published' && (
        <>
          <button className="btn ghost" disabled={busy} onClick={() => onStatus('draft')}>Unpublish</button>
          <button className="btn ghost" disabled={busy} onClick={() => onStatus('closed')}>Close registrations</button>
        </>
      )}
      {s === 'closed' && <button className="btn" disabled={busy} onClick={() => onStatus('published')}>Reopen registrations</button>}
      {s === 'cancelled' && <button className="btn ghost" disabled={busy} onClick={() => onStatus('draft')}>Move back to draft</button>}
      {s !== 'cancelled' && (
        <button className="btn ghost" disabled={busy} onClick={() => window.confirm('Cancel this event? The public page will show it as cancelled.') && onStatus('cancelled')}>
          Cancel event
        </button>
      )}
      <button className="btn danger" disabled={busy} onClick={() => window.confirm('Delete this event and all its registrations? This cannot be undone.') && onDelete()}>
        Delete event
      </button>
    </div>
  );
}
