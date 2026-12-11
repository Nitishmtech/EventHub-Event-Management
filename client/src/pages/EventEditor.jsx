import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { ErrorBox, Loader, StatusActions, StatusBadge } from '../components/UI';
import DetailsTab from '../tabs/DetailsTab';
import LandingTab from '../tabs/LandingTab';
import FormTab from '../tabs/FormTab';
import TicketsTab from '../tabs/TicketsTab';

const TABS = [['details', '1. Details'], ['landing', '2. Landing page'], ['form', '3. Registration form'], ['tickets', '4. Tickets'], ['publish', '5. Publish']];

export default function EventEditor() {
  const { id } = useParams();
  const [sp, setSp] = useSearchParams();
  const tab = sp.get('tab') || 'details';
  const nav = useNavigate();
  const [ev, setEv] = useState(null);
  const [availability, setAv] = useState(null);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api(`/events/${id}`).then((d) => { setEv(d.event); setAv(d.availability); }).catch((e) => setErr(e.message));
  }, [id]);

  const set = (patch) => { setEv((e) => ({ ...e, ...patch })); setMsg(null); };

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const saved = await api(`/events/${id}`, { method: 'PUT', body: ev });
      setEv(saved); // returns the saved version with ids for new tickets/fields
      setMsg({ ok: true, text: 'All changes saved' });
    } catch (x) {
      setMsg({ ok: false, text: x.message });
    }
    setSaving(false);
  }
  async function setStatus(status) {
    setSaving(true);
    setMsg(null);
    try {
      const saved = await api(`/events/${id}/status`, { method: 'POST', body: { status } });
      setEv((e) => ({ ...e, status: saved.status }));
      setMsg({ ok: true, text: status === 'published' ? 'Published. Your page is live.' : 'Status updated' });
    } catch (x) {
      setMsg({ ok: false, text: x.message });
    }
    setSaving(false);
  }
  async function remove() {
    try { await api(`/events/${id}`, { method: 'DELETE' }); nav('/dashboard'); } catch (x) { setMsg({ ok: false, text: x.message }); }
  }

  if (err) return <ErrorBox>{err}</ErrorBox>;
  if (!ev) return <Loader />;
  const link = `${window.location.origin}/event/${ev.slug}`;

  return (
    <div className="stack">
      <div className="row between wrap gap">
        <div><h1>{ev.name}</h1><StatusBadge status={ev.status} /></div>
        <div className="row gap wrap">
          <Link to={`/events/${id}/manage`} className="btn ghost">Participants</Link>
          <Link to={`/events/${id}/preview`} target="_blank" className="btn ghost">Full preview</Link>
          <button className="btn" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
        </div>
      </div>
      {msg && <div className={`alert ${msg.ok ? 'ok' : 'error'}`} role="status">{msg.text}</div>}
      <div className="tabs">
        {TABS.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setSp({ tab: k })}>{l}</button>)}
      </div>

      {tab === 'details' && <div className="card"><DetailsTab ev={ev} set={set} /></div>}
      {tab === 'landing' && <LandingTab ev={ev} set={set} />}
      {tab === 'form' && <FormTab ev={ev} set={set} />}
      {tab === 'tickets' && <TicketsTab ev={ev} set={set} availability={availability} />}
      {tab === 'publish' && (
        <div className="card stack">
          <h3>Publish</h3>
          <p>Save your changes first, then publish. Anyone with the link can view the page and register.</p>
          <div className="linkbox"><code>{link}</code><button className="btn ghost small" onClick={() => navigator.clipboard.writeText(link).then(() => setMsg({ ok: true, text: 'Link copied' }))}>Copy link</button></div>
          {ev.status === 'published' && <a href={link} target="_blank" rel="noreferrer">Open public page</a>}
          <StatusActions ev={ev} onStatus={setStatus} onDelete={remove} busy={saving} />
        </div>
      )}
      {tab !== 'publish' && <p className="muted">Remember to save before switching to Publish or leaving this page.</p>}
    </div>
  );
}
