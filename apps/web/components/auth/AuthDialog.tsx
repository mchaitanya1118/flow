'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Eye, Loader2 } from 'lucide-react';
import { Dialog, type DialogHandle } from '../home/Dialog';
import { LogoMark } from '../Logo';
import { liquidSignIn } from '../../lib/liquidSignIn';
import './liquid-auth.css';

export type AuthMode = 'login' | 'register';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  [key: string]: unknown;
}

export interface AuthDialogProps {
  initialMode?: AuthMode;
  onClose: () => void;
  onAuthed: (user: AuthUser) => void;
}

const ROLES = [
  { value: 'USER', label: 'Buyer' },
  { value: 'OWNER', label: 'Owner' },
  { value: 'AGENT', label: 'Agent' },
  { value: 'DEVELOPER', label: 'Builder' },
];

function EyeButton() {
  // liquidSignIn toggles the password field and this label on click.
  return (
    <button type="button" className="la-eye" aria-label="Show password">
      <Eye className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

function Submit({ busy, label }: { busy: boolean; label: string }) {
  return (
    <button type="submit" className="la-submit" disabled={busy}>
      <span>{busy ? 'Please wait…' : label}</span>
      {busy ? <Loader2 className="la-spin h-5 w-5" aria-hidden="true" style={{ position: 'absolute', right: 22 }} /> : <ArrowRight className="h-5 w-5" aria-hidden="true" />}
    </button>
  );
}

/** Sign-in / sign-up popup with the liquid transition between the two forms. */
export function AuthDialog({ initialMode = 'login', onClose, onAuthed }: AuthDialogProps) {
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const dialog = useRef<DialogHandle>(null);
  const [busy, setBusy] = useState<AuthMode | null>(null);
  const [error, setError] = useState<Partial<Record<AuthMode, string>>>({});
  const [role, setRole] = useState('USER');

  useEffect(() => {
    if (!root.current) return;
    const api = liquidSignIn(root.current, { mode: initialMode, onChange: () => setError({}) });
    return () => api.destroy();
  }, [initialMode]);

  // Desktop: scale the whole card down on short screens so it always fits, with no scrollbar
  // (the same idea as the original page, which sized the card from the viewport height).
  useLayoutEffect(() => {
    const outer = frame.current;
    const inner = root.current;
    if (!outer || !inner) return;
    const fit = () => {
      const card = inner.querySelector<HTMLElement>('.la-card');
      if (!card) return;
      const wide = window.matchMedia('(min-width: 700px)').matches;
      const width = wide ? Math.min(780, window.innerWidth - 48) : window.innerWidth;
      inner.style.width = `${width}px`;
      const height = inner.offsetHeight;
      // The popup shell is capped at 94% of the screen height; stay inside that and a 20px margin.
      const room = Math.min(window.innerHeight - 40, window.innerHeight * 0.94) - 2;
      const scale = wide ? Math.min(1, room / height) : 1;
      inner.style.transform = scale < 1 ? `scale(${scale})` : '';
      outer.style.width = `${width * scale}px`;
      outer.style.height = wide ? `${height * scale}px` : '';
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(inner);
    window.addEventListener('resize', fit);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, []);

  const submit = (mode: AuthMode) => async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get('email') || '').trim();
    const password = String(f.get('password') || '');
    const payload = mode === 'login' ? { email, password } : { fullName: String(f.get('fullName') || '').trim(), email, password, role };
    setBusy(mode);
    setError({});
    try {
      const res = await fetch(mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.error || json.message || 'Something went wrong. Please try again.');
      const user = json.user;
      dialog.current ? dialog.current.close(() => onAuthed(user)) : onAuthed(user);
    } catch (err) {
      setError({ [mode]: err instanceof Error ? err.message : 'Something went wrong. Please try again.' });
    } finally {
      setBusy(null);
    }
  };

  const alert = (mode: AuthMode) =>
    error[mode] ? (
      <div role="alert" className="la-alert">
        {error[mode]}
      </div>
    ) : null;

  return (
    <Dialog
      ref={dialog}
      labelledBy="auth-title"
      onClose={onClose}
      size="sm:w-auto sm:max-w-none"
      className="!bg-transparent !shadow-none"
      closeClassName="bg-white/80 text-ink hover:bg-white shadow-sm"
    >
      <div className="dialog-scroll min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain">
        <div ref={frame} className="relative">
        <div ref={root} className="liquid-auth origin-top-left">
          <div className="la-card-shadow">
            <div className="la-card">
              <div className="la-form la-form-login">
                <div className="la-form-inner">
                  <h2 id="auth-title" tabIndex={-1}>
                    Welcome back.
                  </h2>
                  <p className="la-sub">Sign in to save homes and track your enquiries.</p>
                  <form onSubmit={submit('login')}>
                    {alert('login')}
                    <div className="la-field">
                      <label htmlFor="login-email">Email address</label>
                      <div className="la-control">
                        <input id="login-email" name="email" type="email" autoComplete="username" placeholder="you@example.com" required />
                      </div>
                    </div>
                    <div className="la-field">
                      <label htmlFor="login-password">Password</label>
                      <div className="la-control">
                        <input id="login-password" name="password" type="password" autoComplete="current-password" placeholder="••••••••••" required />
                        <EyeButton />
                      </div>
                    </div>
                    <div className="la-links">
                      <a href="/contact">Forgot password? Contact us</a>
                    </div>
                    <Submit busy={busy === 'login'} label="Sign in" />
                  </form>
                  <p className="la-switch">
                    New to EstateFlow?
                    <br />
                    <a href="#register" data-liquid-show="register">
                      Create an account
                    </a>
                  </p>
                </div>
              </div>

              <div className="la-form la-form-register">
                <div className="la-form-inner">
                  <h2 tabIndex={-1}>Create account</h2>
                  <p className="la-sub">Save homes, get alerts and talk to verified sellers.</p>
                  <form onSubmit={submit('register')}>
                    {alert('register')}
                    <div className="la-field">
                      <label htmlFor="reg-name">Full name</label>
                      <div className="la-control">
                        <input id="reg-name" name="fullName" autoComplete="name" placeholder="Ananya Rao" minLength={2} required />
                      </div>
                    </div>
                    <div className="la-field">
                      <label htmlFor="reg-email">Email address</label>
                      <div className="la-control">
                        <input id="reg-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
                      </div>
                    </div>
                    <div className="la-field">
                      <label htmlFor="reg-password">Password</label>
                      <div className="la-control">
                        <input
                          id="reg-password"
                          name="password"
                          type="password"
                          minLength={8}
                          autoComplete="new-password"
                          placeholder="••••••••••"
                          aria-describedby="reg-hint"
                          required
                        />
                        <EyeButton />
                      </div>
                      <p className="la-hint" id="reg-hint">
                        8 characters minimum
                      </p>
                    </div>
                    <div className="la-field">
                      <label id="reg-role">I am a</label>
                      <div className="la-roles" role="radiogroup" aria-labelledby="reg-role">
                        {ROLES.map((r) => (
                          <button key={r.value} type="button" role="radio" aria-checked={role === r.value} onClick={() => setRole(r.value)}>
                            {r.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <Submit busy={busy === 'register'} label="Create account" />
                  </form>
                  <p className="la-switch">
                    Already a member?
                    <br />
                    <a href="#login" data-liquid-show="login">
                      Sign in
                    </a>
                  </p>
                </div>
              </div>

              <div className="la-welcome la-welcome-login">
                <span className="la-brandmark">
                  <span className="la-brandtile">
                    <LogoMark size={24} className="text-gold-tint" />
                  </span>
                  EstateFlow
                </span>
                <p className="la-welcome-title">
                  Welcome
                  <br />
                  home.
                </p>
                <p className="la-welcome-text">Your next address starts here.</p>
                <hr />
              </div>
              <div className="la-welcome la-welcome-register">
                <span className="la-brandmark">
                  <span className="la-brandtile">
                    <LogoMark size={24} className="text-gold-tint" />
                  </span>
                  EstateFlow
                </span>
                <p className="la-welcome-title">
                  Hello,
                  <br />
                  neighbour.
                </p>
                <p className="la-welcome-text">Verified homes, zero guesswork.</p>
                <hr />
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </Dialog>
  );
}
