import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { fmtDate, fmtTime } from '../utils';
import { Loader } from '../components/UI';

export default function Success() {
  const { slug, regId } = useParams();
  const [r, setR] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api(`/public/registrations/${regId}`).then(setR).catch((e) => setErr(e.message)); }, [regId]);
  if (err) return <div className="empty"><h2>Registration not found</h2><p>{err}</p></div>;
  if (!r) return <Loader />;
  return (
    <div className="container">
      <div className="card narrow stack center-text">
        <h1>You're registered</h1>
        <p>We have sent a confirmation to your email (if an email was provided).</p>
        <div className="regid">{r.regId}</div>
        <p className="muted">Keep this registration ID for entry.</p>
        <p><b>{r.event.name}</b><br />{fmtDate(r.event.date)} {fmtTime(r.event.startTime)}<br />{r.event.venue}<br />Ticket: {r.ticketName}</p>
        <Link to={`/event/${slug}`} className="btn ghost">Back to event page</Link>
      </div>
    </div>
  );
}
