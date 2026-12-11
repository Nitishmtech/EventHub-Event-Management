import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Home() {
  const { org } = useAuth();
  if (org) return <Navigate to="/dashboard" replace />;
  return (
    <section className="home">
      <h1>Run your event from one place</h1>
      <p className="lead">Create an event, build its public page without code, collect registrations with your own form, and track every participant.</p>
      <div className="row gap">
        <Link to="/signup" className="btn">Create organization account</Link>
        <Link to="/login" className="btn ghost">Log in</Link>
      </div>
    </section>
  );
}
