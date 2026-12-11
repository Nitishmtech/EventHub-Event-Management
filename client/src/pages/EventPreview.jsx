import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';
import EventPage from '../components/EventPage';
import { ErrorBox, Loader } from '../components/UI';

// Owner-only preview of the saved page (works for drafts)
export default function EventPreview() {
  const { id } = useParams();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api(`/events/${id}`).then(setD).catch((e) => setErr(e.message)); }, [id]);
  if (err) return <ErrorBox>{err}</ErrorBox>;
  if (!d) return <Loader />;
  return <div className="preview-full"><EventPage event={d.event} availability={d.availability} preview /></div>;
}
