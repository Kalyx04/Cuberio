import { useState, type FormEvent } from 'react';
import { LockKeyhole } from 'lucide-react';
import { api } from '../architect/model';
import { setAccessToken, type AuthUser } from './session';

type Props = { onAuthenticated: (user: AuthUser) => void };
export function LoginPage({ onAuthenticated }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`${api}/auth/${mode}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json() as { token?: string; user?: AuthUser; error?: string };
      if (!response.ok || !result.token || !result.user) throw new Error(result.error ?? 'Sign-in failed.');
      setAccessToken(result.token);
      onAuthenticated(result.user);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not reach the sign-in service.');
    } finally { setBusy(false); }
  };

  return <main className="auth-page"><form className="auth-card" onSubmit={(event) => void submit(event)}>
    <div className="auth-mark"><LockKeyhole size={22} /></div>
    <span className="auth-eyebrow">CUBERIO · VISUAL ARCHITECT</span>
    <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
    <p>Sign in to open your restaurant floor plans.</p>
    <label>Email<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
    <label>Password<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={12} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} /><small>Use at least 12 characters.</small></label>
    {error && <div className="auth-error" role="alert">{error}</div>}
    <button className="auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
    <button className="auth-mode" type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>{mode === 'login' ? 'New here? Create an account' : 'Already have an account? Sign in'}</button>
  </form></main>;
}
