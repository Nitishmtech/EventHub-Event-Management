import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { ErrorBox, Field } from '../components/UI';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9][0-9\s-]{6,14}$/;

export default function Signup() {
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', description: '' });
  const [logo, setLogo] = useState(null);
  const [errors, setErrors] = useState({});
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setErr('');
    const v = {};
    if (f.name.trim().length < 2) v.name = 'Enter the organization name';
    if (!EMAIL.test(f.email)) v.email = 'Enter a valid email';
    if (!PHONE.test(f.phone)) v.phone = 'Enter a valid phone number';
    if (f.password.length < 6) v.password = 'Use at least 6 characters';
    setErrors(v);
    if (Object.keys(v).length) return;

    const form = new FormData();
    Object.entries(f).forEach(([k, val]) => form.append(k, val));
    if (logo) form.append('logo', logo);
    setBusy(true);
    try {
      const d = await api('/auth/signup', { method: 'POST', form });
      login(d.token, d.org);
      nav('/dashboard');
    } catch (x) {
      setErrors(x.errors || {});
      setErr(x.message);
    }
    setBusy(false);
  }
  return (
    <form className="card narrow stack" onSubmit={submit} noValidate>
      <h2>Create your organization account</h2>
      <ErrorBox>{err}</ErrorBox>
      <Field label="Organization name" error={errors.name}><input value={f.name} onChange={set('name')} /></Field>
      <Field label="Email" error={errors.email}><input type="email" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
      <Field label="Phone" error={errors.phone}><input type="tel" value={f.phone} onChange={set('phone')} /></Field>
      <Field label="Password" error={errors.password}><input type="password" value={f.password} onChange={set('password')} autoComplete="new-password" /></Field>
      <Field label="Description (optional)"><textarea rows={3} value={f.description} onChange={set('description')} /></Field>
      <Field label="Logo (optional, max 3 MB)"><input type="file" accept="image/*" onChange={(e) => setLogo(e.target.files[0])} /></Field>
      <button className="btn" disabled={busy}>{busy ? 'Creating account...' : 'Sign up'}</button>
      <p className="muted">Already registered? <Link to="/login">Log in</Link></p>
    </form>
  );
}
