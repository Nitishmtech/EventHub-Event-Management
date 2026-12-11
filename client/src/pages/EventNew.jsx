import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { ErrorBox } from '../components/UI';
import DetailsTab from '../tabs/DetailsTab';

export default function EventNew() {
  const [ev, setEv] = useState({ name: '', description: '', category: 'Technology', date: '', startTime: '', endTime: '', mode: 'offline', venue: '', organizerName: '', contactEmail: '', contactPhone: '' });
  const [errors, setErrors] = useState({});
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    const v = {};
    if (!ev.name.trim()) v.name = 'Event name is required';
    if (!ev.date) v.date = 'Choose a date';
    if (ev.startTime && ev.endTime && ev.endTime <= ev.startTime) v.endTime = 'End time must be after start time';
    setErrors(v);
    setErr('');
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      const created = await api('/events', { method: 'POST', body: ev });
      nav(`/events/${created._id}/edit?tab=landing`);
    } catch (x) {
      setErr(x.message);
    }
    setBusy(false);
  }
  return (
    <form className="stack" onSubmit={submit} noValidate>
      <div className="steps"><b>1. Event details</b><span>2. Landing page</span><span>3. Registration form</span><span>4. Tickets</span><span>5. Publish</span></div>
      <h1>Create event</h1>
      <div className="card"><DetailsTab ev={ev} set={(p) => setEv({ ...ev, ...p })} errors={errors} /></div>
      <ErrorBox>{err}</ErrorBox>
      <div><button className="btn" disabled={busy}>{busy ? 'Creating...' : 'Save and continue'}</button></div>
    </form>
  );
}
