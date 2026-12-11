import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { fmtDate, fmtDateTime } from '../utils';
import { ErrorBox, Loader, StatusBadge } from '../components/UI';

function EventList({ title, events, empty }) {
  return (
    <section className="card">
      <h3>{title}</h3>
      {events.length === 0 ? <p className="muted">{empty}</p> : (
        <ul className="list">
          {events.map((e) => (
            <li key={e._id} className="row between wrap gap">
              <div>
                <Link to={`/events/${e._id}/manage`}><b>{e.name}</b></Link>
                <div className="muted small-text">{fmtDate(e.date)} · {e.registrations} registered</div>
              </div>
              <div className="row gap"><StatusBadge status={e.status} /><Link to={`/events/${e._id}/edit`} className="btn ghost small">Edit</Link></div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Dashboard() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api('/dashboard').then(setD).catch((e) => setErr(e.message)); }, []);

  if (err) return <ErrorBox>{err}</ErrorBox>;
  if (!d) return <Loader />;
  return (
    <div className="stack">
      <div className="row between wrap gap">
        <h1>Dashboard</h1>
        <Link to="/events/new" className="btn">Create new event</Link>
      </div>
      <div className="stats">
        <div className="stat"><b>{d.totalEvents}</b><span>Events created</span></div>
        <div className="stat"><b>{d.activeEvents}</b><span>Active (published)</span></div>
        <div className="stat"><b>{d.totalRegistrations}</b><span>Total registrations</span></div>
      </div>
      {d.totalEvents === 0 && (
        <div className="empty"><h3>No events yet</h3><p>Create your first event and share its public link.</p><Link to="/events/new" className="btn">Create event</Link></div>
      )}
      <div className="grid2">
        <EventList title="Upcoming events" events={d.upcoming} empty="No upcoming events." />
        <EventList title="Past events" events={d.past} empty="No past events." />
      </div>
      <section className="card">
        <h3>Recent registrations</h3>
        {d.recent.length === 0 ? <p className="muted">No registrations yet.</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Event</th><th>Ticket</th><th>When</th></tr></thead>
              <tbody>{d.recent.map((r) => (
                <tr key={r.regId}><td>{r.who}</td><td><Link to={`/events/${r.eventId}/manage`}>{r.eventName}</Link></td><td>{r.ticketName}</td><td>{fmtDateTime(r.createdAt)}</td></tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
