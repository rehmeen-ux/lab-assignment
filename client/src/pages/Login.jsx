import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { DEMO_EMAIL, DEMO_PASSWORD, register } from '../services/auth.js';

export default function Login() {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (creating) await register(name, email, password);
      await login(email, password);
      navigate(location.state?.from === '/add' ? '/add' : '/', { replace: true });
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  function switchMode() {
    setCreating(!creating);
    setError('');
  }
  return <main className="form-page wrap">
    <h1>{creating ? 'Create an account' : 'Log in'}</h1>
    <p className="subtext">{creating ? 'Keep your tasks connected to your own account.' : 'Log in to manage your tasks.'}</p>
    <Card>
      <h2>{creating ? 'Account details' : 'Welcome back'}</h2>
      <form onSubmit={submit}>
        {creating && <div className="form-field"><label htmlFor="name">Name</label><input id="name" autoComplete="name" required value={name} onChange={event => setName(event.target.value)} /></div>}
        <div className="form-field"><label htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} /></div>
        <div className="form-field"><label htmlFor="password">Password</label><input id="password" type="password" autoComplete={creating ? 'new-password' : 'current-password'} required minLength={creating ? 6 : undefined} value={password} onChange={event => setPassword(event.target.value)} /></div>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="form-actions">
          <button type="submit" className="btn" disabled={busy}>{busy ? 'Please wait…' : creating ? 'Register & log in' : 'Log in'}</button>
          <button type="button" className="btn btn-secondary" onClick={switchMode} disabled={busy}>{creating ? 'Back to login' : 'Create account'}</button>
        </div>
      </form>
      {!creating && <div className="note"><strong>Demo account</strong><br />{DEMO_EMAIL} · {DEMO_PASSWORD}<br /><button type="button" className="link-button" onClick={() => { setEmail(DEMO_EMAIL); setPassword(DEMO_PASSWORD); setError(''); }}>Fill demo credentials</button></div>}
    </Card>
  </main>;
}
