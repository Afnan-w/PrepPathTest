import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { appConfig } from '../config/app.config';
import { Badge, Button, Card, Input, SectionHeading } from '../components/ui';

export default function Auth() {
  const { signIn, signUp, signInWithGoogle, continueAsGuest, user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === 'in') {
        await signIn(email, password);
        navigate('/onboarding');
        return;
      }
      const needsConfirmation = await signUp(email, password);
      if (needsConfirmation) {
        setNotice(`Check ${email} for a confirmation link, then sign in.`);
        return;
      }
      navigate('/onboarding');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <SectionHeading title={`Welcome to ${appConfig.name}`} subtitle="Sign in, create an account, or start as a guest." />
      {user && <Badge tone="green">Signed in as {user.email ?? 'guest'}</Badge>}
      <Card className="space-y-4 p-6">
        <div className="flex gap-2" role="tablist" aria-label="Authentication mode">
          <Button variant={mode === 'in' ? 'primary' : 'secondary'} onClick={() => setMode('in')}>
            Sign in
          </Button>
          <Button variant={mode === 'up' ? 'primary' : 'secondary'} onClick={() => setMode('up')}>
            Create account
          </Button>
        </div>
        <form className="space-y-3" onSubmit={submit}>
          <label className="block text-sm font-medium">
            Email
            <Input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
            />
          </label>
          <label className="block text-sm font-medium">
            Password
            <Input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={mode === 'in' ? 'current-password' : 'new-password'}
            />
          </label>
          {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
          {notice && <p className="text-sm text-emerald-700 dark:text-emerald-300" role="status">{notice}</p>}
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'in' ? 'Sign in' : 'Create account'}
          </Button>
        </form>
        <div className="flex items-center gap-3 text-xs text-muted dark:text-cream/50">
          <span className="h-px flex-1 bg-cream-deep dark:bg-white/15" /> or{' '}
          <span className="h-px flex-1 bg-cream-deep dark:bg-white/15" />
        </div>
        <Button
          variant="secondary"
          className="w-full"
          onClick={() =>
            void signInWithGoogle()
              .then(() => navigate('/onboarding'))
              .catch((err: Error) => setError(err.message))
          }
        >
          Continue with Google
        </Button>
        <Button
          variant="ghost"
          className="w-full"
          onClick={() => {
            continueAsGuest();
            navigate('/onboarding');
          }}
        >
          Continue as guest
        </Button>
        <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
          Guest progress is saved on this device. Sign up later to sync it to the cloud.
        </p>
      </Card>
    </div>
  );
}
