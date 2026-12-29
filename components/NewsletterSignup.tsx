import React, { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { subscribeToNewsletter } from '../services/leadService';
import type { NewsletterSource } from '../services/leadValidation';

interface NewsletterSignupProps {
  source: NewsletterSource;
  compact?: boolean;
}

export const NewsletterSignup: React.FC<NewsletterSignupProps> = ({ source, compact = false }) => {
  const emailId = useId();
  const consentId = useId();
  const honeypotId = useId();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setStatus(null);
    const result = await subscribeToNewsletter({ email, consent, source, website });
    setBusy(false);
    if (result.success) {
      setStatus(result.message);
      setEmail('');
      setConsent(false);
    } else {
      setError(result.message);
    }
  };

  return (
    <form onSubmit={(event) => void onSubmit(event)} className={compact ? 'space-y-3' : 'space-y-4'} noValidate>
      <div className="flex items-start gap-3">
        <Mail className="w-5 h-5 text-jenga-500 mt-1 shrink-0" aria-hidden="true" />
        <div>
          <h2 className={`${compact ? 'text-lg' : 'text-2xl'} font-black uppercase tracking-widest text-surface-text`}>
            Get new AI tools weekly
          </h2>
          <p className="mt-2 text-sm font-mono text-surface-muted leading-relaxed">
            A short note when the catalog adds or updates tools. No spam, and you can ask us to delete your email anytime.
          </p>
        </div>
      </div>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor={honeypotId}>Company website</label>
        <input
          id={honeypotId}
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      <div className={`flex flex-col ${compact ? 'gap-3' : 'sm:flex-row gap-3'}`}>
        <label className="sr-only" htmlFor={emailId}>Email address</label>
        <input
          id={emailId}
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="flex-1 min-h-11 px-4 py-3 bg-dark-900 border-2 border-dark-600 text-surface-text font-mono text-sm focus:outline-none focus:border-jenga-500"
        />
        <button
          type="submit"
          disabled={busy}
          className="min-h-11 px-5 py-3 bg-jenga-500 text-dark-950 font-black uppercase tracking-widest text-xs hover:bg-jenga-400 disabled:opacity-50"
        >
          {busy ? 'Saving...' : 'Join the list'}
        </button>
      </div>

      <label htmlFor={consentId} className="flex items-start gap-3 text-xs font-mono text-surface-muted leading-relaxed">
        <input
          id={consentId}
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          className="mt-1 w-5 h-5 shrink-0"
          required
        />
        <span>
          I agree to receive weekly JengaForge emails about new and updated AI tools. Jengo AI stores this email in Cloud Firestore for that purpose only. Read the{' '}
          <Link to="/privacy" className="inline-flex items-center min-h-11 text-jenga-400 underline">privacy note</Link>.
        </span>
      </label>

      {error && <p role="alert" className="text-xs font-mono text-red-400">{error}</p>}
      {status && <p role="status" className="text-xs font-mono text-emerald-400">{status}</p>}
    </form>
  );
};
