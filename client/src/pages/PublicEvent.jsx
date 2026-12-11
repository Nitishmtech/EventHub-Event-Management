import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import EventPage from '../components/EventPage';
import { Loader } from '../components/UI';

export default function PublicEvent() {
  const { slug } = useParams();
  const nav = useNavigate();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');

  const load = () => api(`/public/events/${slug}`).then(setD).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [slug]);

  useEffect(() => { if (d) document.title = d.event.name; }, [d]);

  async function register(ticketId, answers) {
    try {
      const r = await api(`/public/events/${slug}/register`, { method: 'POST', body: { ticketId, answers } });
      nav(`/event/${slug}/success/${r.regId}`);
    } catch (x) {
      load(); // refresh seats if something changed (e.g. sold out)
      throw x;
    }
  }

  if (err) return <div className="empty"><h2>Event not found</h2><p>{err}</p></div>;
  if (!d) return <Loader />;
  return <EventPage event={d.event} availability={d.availability} onSubmit={register} />;
}
