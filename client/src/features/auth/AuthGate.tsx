import { useEffect, useState } from 'react';
import { ArchitectPage } from '../architect/ArchitectPage';
import { clearAccessToken, getAccessToken, type AuthUser } from './session';
import { LoginPage } from './LoginPage';
import { api } from '../architect/model';
import { authenticatedFetch } from './session';

export function AuthGate() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(() => Boolean(getAccessToken()));
  useEffect(() => {
    let active = true;
    const expired = () => { setUser(null); setCheckingSession(false); };
    window.addEventListener('cuberio:auth-expired', expired);
    if (getAccessToken()) void authenticatedFetch(`${api}/auth/me`).then(async (response) => {
      if (!response.ok) return;
      const result = await response.json() as { user: AuthUser };
      if (active) setUser(result.user);
    }).catch(() => undefined).finally(() => { if (active) setCheckingSession(false); });
    return () => { active = false; window.removeEventListener('cuberio:auth-expired', expired); };
  }, []);
  const signOut = () => { clearAccessToken(); setUser(null); };
  if (checkingSession) return <main className="auth-page"><div className="auth-card auth-loading">Checking your session…</div></main>;
  return user ? <ArchitectPage user={user} onLogout={signOut} /> : <LoginPage onAuthenticated={(nextUser) => { setUser(nextUser); setCheckingSession(false); }} />;
}
