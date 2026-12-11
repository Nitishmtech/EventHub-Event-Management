import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { ErrorBox, Field } from '../components/UI';

export default function Login() {
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setErr('');
    if (!f.email || !f.password) return setErr('Enter your email and password');
    setBusy(true);
    try {
      const d = await api('/auth/login', { method: 'POST', body: f });
      login(d.token, d.org);
      nav('/dashboard');
    } catch (x) {
      setErr(x.message);
    }
    setBusy(false);
  }
  return (
    <form className="card narrow stack" onSubmit={submit} noValidate>
      <h2>Log in</h2>
      <ErrorBox>{err}</ErrorBox>
      <Field label="Email"><input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></Field>
      <Field label="Password"><input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" /></Field>
      <button className="btn" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
      <p className="muted">New here? <Link to="/signup">Create an account</Link></p>
    </form>
  );
}
