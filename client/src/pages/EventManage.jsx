import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, downloadCsv } from '../api';
import { fmtDateTime } from '../utils';
import { ErrorBox, Loader, StatusActions, StatusBadge } from '../components/UI';

export default function EventManage() {
  const { id } = useParams();
  const nav = useNavigate();
  const [d, setD] = useState(null);
  const [rows, setRows] = useState(null);
  const [f, setF] = useState({ search: '', ticket: '', from: '', to: '' });
  const [sel, setSel] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const loadEvent = () => api(`/events/${id}`).then(setD).catch((e) => setErr(e.message));
  useEffect(() => { loadEvent(); }, [id]);
  useEffect(() => {
    const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
    const t = setTimeout(() => api(`/events/${id}/registrations?${qs}`).then(setRows).catch((e) => setErr(e.message)), 250);
    return () => clearTimeout(t);
  }, [id, f]);

  async function setStatus(status) {
    setBusy(true);
    try { await api(`/events/${id}/status`, { method: 'POST', body: { status } }); await loadEvent(); } catch (x) { setErr(x.message); }
    setBusy(false);
  }
  async function remove() {
    try { await api(`/events/${id}`, { method: 'DELETE' }); nav('/dashboard'); } catch (x) { setErr(x.message); }
  }

  if (err && !d) return <ErrorBox>{err}</ErrorBox>;
  if (!d) return <Loader />;
  const { event: ev, availability: av } = d;

  return (
    <div className="stack">
      <div className="row between wrap gap">
        <div><h1>{ev.name}</h1><StatusBadge status={ev.status} /> {ev.status !== 'draft' && <Link to={`/event/${ev.slug}`} target="_blank">View public page</Link>}</div>
        <div className="row gap wrap"><Link to={`/events/${id}/edit`} className="btn ghost">Edit event</Link><Link to={`/events/${id}/edit?tab=tickets`} className="btn ghost">Edit tickets</Link></div>
      </div>
      <ErrorBox>{err}</ErrorBox>

      <div className="stats">
        <div className="stat"><b>{av.total}</b><span>Total registrations</span></div>
        <div className="stat"><b>{av.remaining}</b><span>Seats remaining</span></div>
        {av.tickets.map((t) => <div className="stat" key={t._id}><b>{t.registered}<small> / {t.quantity}</small></b><span>{t.name}</span></div>)}
      </div>

      <section className="card"><h3>Event actions</h3><StatusActions ev={ev} onStatus={setStatus} onDelete={remove} busy={busy} /></section>

      <section className="card stack">
        <div className="row between wrap gap">
          <h3>Participants {rows && `(${rows.length})`}</h3>
          <button className="btn" onClick={() => downloadCsv(id, f, `${ev.slug}-participants.csv`).catch((e) => setErr(e.message))}>Export CSV</button>
        </div>
        <div className="grid4">
          <input placeholder="Search name, email, phone" value={f.search} onChange={(e) => setF({ ...f, search: e.target.value })} aria-label="Search" />
          <select value={f.ticket} onChange={(e) => setF({ ...f, ticket: e.target.value })} aria-label="Ticket category">
            <option value="">All ticket categories</option>{ev.tickets.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
          </select>
          <input type="date" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} aria-label="From date" />
          <input type="date" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} aria-label="To date" />
        </div>
        {!rows ? <Loader /> : rows.length === 0 ? <p className="muted">No participants match. Share your public link to get registrations.</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Reg ID</th>{ev.formFields.slice(0, 3).map((x) => <th key={x.key}>{x.label}</th>)}<th>Ticket</th><th>Registered</th><th /></tr></thead>
              <tbody>{rows.map((r) => (
                <tr key={r._id}>
                  <td>{r.regId}</td>
                  {ev.formFields.slice(0, 3).map((x) => <td key={x.key}>{Array.isArray(r.data[x.key]) ? r.data[x.key].join(', ') : r.data[x.key] ?? '-'}</td>)}
                  <td>{r.ticketName}</td><td>{fmtDateTime(r.createdAt)}</td>
                  <td><button className="btn ghost small" onClick={() => setSel(r)}>Details</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>

      {sel && (
        <div className="modal" onClick={() => setSel(null)}>
          <div className="modal-box card stack" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <h3>{sel.regId}</h3>
            <p className="muted">{sel.ticketName} · {fmtDateTime(sel.createdAt)}</p>
            <dl>{ev.formFields.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{Array.isArray(sel.data[x.key]) ? sel.data[x.key].join(', ') : sel.data[x.key] ?? '-'}</dd></div>)}</dl>
            <button className="btn" onClick={() => setSel(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
