import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import api, { getErrorMessage } from '../services/api';
import SEO from '../components/SEO';

export default function AdminLoginPage() {
  const { user, login, loginWithGoogle } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [googleClientId, setGoogleClientId] = useState(
    () => (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()
  );
  const [googleReady, setGoogleReady] = useState(false);
  const googleBtnRef = useRef(null);

  useEffect(() => {
    if (googleClientId) return;
    api
      .get('/auth/google/config')
      .then(({ data }) => {
        if (data?.clientId) {
          setGoogleClientId(data.clientId);
        }
      })
      .catch(() => {});
  }, [googleClientId]);

  useEffect(() => {
    if (!googleClientId || !googleBtnRef.current) return;

    let cancelled = false;

    const initializeGoogleButton = () => {
      if (cancelled || !window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          if (!response?.credential) return;
          setError('');
          setSubmitting(true);
          try {
            await loginWithGoogle(response.credential);
            navigate('/owner/dashboard', { replace: true });
          } catch (err) {
            setError(getErrorMessage(err, 'Google sign-in failed.'));
          } finally {
            setSubmitting(false);
          }
        },
      });
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 320,
        text: 'continue_with',
        shape: 'pill',
      });
      setGoogleReady(true);
    };

    if (window.google?.accounts?.id) {
      initializeGoogleButton();
    } else {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogleButton;
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
    };
  }, [googleClientId, loginWithGoogle, navigate]);

  if (user) {
    return <Navigate to="/owner/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/owner/dashboard', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#FAFAFA] px-4 py-12">
      <SEO
        title="Owner & Staff Sign In"
        description="Private business management login for NARULA CARS."
        noindex
      />
      <div className="mx-auto w-full max-w-sm">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Website
        </Link>

        <div className="rounded-2xl border border-neutral-200 bg-white p-7 shadow-sm">
          <div className="text-center">
            <img
              src={settings.logo || '/narula-cars-logo.jpg'}
              alt={settings.businessName || 'NARULA CARS'}
              className="mx-auto h-16 w-auto rounded-lg object-contain"
            />
            <h1 className="mt-4 text-xl font-bold tracking-tight text-neutral-900">
              Partner &amp; Staff Sign In
            </h1>
            <p className="mt-1 flex items-center justify-center gap-1 text-xs text-neutral-500">
              <ShieldCheck className="h-3.5 w-3.5 text-orange-600" />
              Private 5-Partner Management Portal
            </p>
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Google Sign-In Section for Authorized 5 Owners & Staff */}
          <div className="mt-6">
            {googleClientId ? (
              <div className="flex flex-col items-center">
                <div ref={googleBtnRef} className="flex min-h-[42px] justify-center" />
                {!googleReady && (
                  <p className="mt-2 text-[11px] text-neutral-400">
                    Loading Google Sign-In...
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-[#FAFAFA] p-3 text-center text-[11px] text-neutral-500">
                <p className="font-semibold text-neutral-700">Google Sign-In Ready (5 Owners)</p>
                <p className="mt-0.5">
                  Add <code className="text-neutral-800">GOOGLE_CLIENT_ID</code> in{' '}
                  <code className="text-neutral-800">backend/.env</code> &amp;{' '}
                  <code className="text-neutral-800">VITE_GOOGLE_CLIENT_ID</code> in frontend env
                  to enable one-click Google login.
                </p>
              </div>
            )}

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-neutral-200" />
              <span className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400">
                Or Email Login
              </span>
              <div className="h-px flex-1 bg-neutral-200" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-600">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@narulacars.com"
                required
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-900"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-600">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-900"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-neutral-900 py-2.5 text-sm font-medium text-white transition hover:bg-orange-600 disabled:opacity-60"
            >
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
