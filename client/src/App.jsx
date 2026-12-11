import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { Loader } from './components/UI';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import EventNew from './pages/EventNew';
import EventEditor from './pages/EventEditor';
import EventManage from './pages/EventManage';
import EventPreview from './pages/EventPreview';
import PublicEvent from './pages/PublicEvent';
import Success from './pages/Success';

function Protected({ children }) {
  const { org, loading } = useAuth();
  if (loading) return <Loader />;
  return org ? children : <Navigate to="/login" replace />;
}

function Navbar() {
  const { org, logout } = useAuth();
  const nav = useNavigate();
  return (
    <header className="nav">
      <Link to={org ? '/dashboard' : '/'} className="brand">EventHub</Link>
      <nav>
        {org ? (
          <>
            <span className="muted hide-sm">{org.name}</span>
            <Link to="/events/new" className="btn small">New event</Link>
            <button className="btn ghost small" onClick={() => { logout(); nav('/login'); }}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn ghost small">Log in</Link>
            <Link to="/signup" className="btn small">Sign up</Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <Routes>
      {/* public pages render without the dashboard navbar */}
      <Route path="/event/:slug" element={<PublicEvent />} />
      <Route path="/event/:slug/success/:regId" element={<Success />} />
      <Route
        path="*"
        element={
          <>
            <Navbar />
            <main className="container">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
                <Route path="/events/new" element={<Protected><EventNew /></Protected>} />
                <Route path="/events/:id/edit" element={<Protected><EventEditor /></Protected>} />
                <Route path="/events/:id/manage" element={<Protected><EventManage /></Protected>} />
                <Route path="/events/:id/preview" element={<Protected><EventPreview /></Protected>} />
                <Route path="*" element={<div className="empty"><h2>Page not found</h2><Link to="/">Go home</Link></div>} />
              </Routes>
            </main>
          </>
        }
      />
    </Routes>
  );
}
