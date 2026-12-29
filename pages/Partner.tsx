import React, { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { Handshake, PlusCircle } from 'lucide-react';
import { PageWrapper } from '../components/PageWrapper';
import { NewsletterSignup } from '../components/NewsletterSignup';
import { submitPartnerLead } from '../services/leadService';
import type { PartnerKind } from '../services/leadValidation';

export const Partner: React.FC = () => {
  const nameId = useId();
  const emailId = useId();
  const orgId = useId();
  const urlId = useId();
  const messageId = useId();
  const consentId = useId();
  const honeypotId = useId();
  const [kind, setKind] = useState<PartnerKind>('submit-tool');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setStatus(null);
    const result = await submitPartnerLead({
      kind, name, email, organization, websiteUrl, message, consent, website,
    });
    setBusy(false);
    if (result.success) {
      setStatus(result.message);
      setName('');
      setEmail('');
      setOrganization('');
      setWebsiteUrl('');
      setMessage('');
      setConsent(false);
    } else {
      setError(result.message);
    }
  };

  return (
    <PageWrapper>
      <div className="container mx-auto px-4 py-16 max-w-4xl space-y-12">
        <div className="border-b-4 border-dark-700 pb-8">
          <p className="font-mono text-jenga-400 uppercase tracking-widest text-xs mb-3">For AI tool makers</p>
          <h1 className="text-4xl md:text-6xl font-black text-surface-text uppercase tracking-widest mb-4">
            Submit a tool or partner
          </h1>
          <p className="text-surface-muted font-mono leading-relaxed max-w-2xl">
            Tell us about a tool that belongs in the catalog, or propose a partnership with JengaForge. Signed-in creators can also queue a moderated listing from the directory. This form does not publish a listing automatically.
          </p>
        </div>

        <form onSubmit={(event) => void onSubmit(event)} className="bg-dark-800 border-4 border-dark-600 p-6 md:p-8 space-y-5" noValidate>
          <fieldset className="space-y-3">
            <legend className="text-sm font-black uppercase tracking-widest text-surface-text">What do you want to do?</legend>
            <label className="flex items-center gap-3 font-mono text-sm text-surface-text">
              <input type="radio" name="kind" checked={kind === 'submit-tool'} onChange={() => setKind('submit-tool')} />
              <PlusCircle className="w-4 h-4 text-jenga-500" aria-hidden="true" />
              Submit a tool
            </label>
            <label className="flex items-center gap-3 font-mono text-sm text-surface-text">
              <input type="radio" name="kind" checked={kind === 'partner'} onChange={() => setKind('partner')} />
              <Handshake className="w-4 h-4 text-jenga-500" aria-hidden="true" />
              Partner with JengaForge
            </label>
          </fieldset>

          <div className="sr-only" aria-hidden="true">
            <label htmlFor={honeypotId}>Company fax</label>
            <input id={honeypotId} tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor={nameId} className="block text-xs font-black uppercase tracking-widest mb-2">Your name</label>
              <input id={nameId} value={name} onChange={(event) => setName(event.target.value)} required className="w-full min-h-11 px-3 py-2 bg-dark-900 border-2 border-dark-600 text-surface-text font-mono text-sm focus:outline-none focus:border-jenga-500" />
            </div>
            <div>
              <label htmlFor={emailId} className="block text-xs font-black uppercase tracking-widest mb-2">Email</label>
              <input id={emailId} type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="w-full min-h-11 px-3 py-2 bg-dark-900 border-2 border-dark-600 text-surface-text font-mono text-sm focus:outline-none focus:border-jenga-500" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor={orgId} className="block text-xs font-black uppercase tracking-widest mb-2">Organization (optional)</label>
              <input id={orgId} value={organization} onChange={(event) => setOrganization(event.target.value)} className="w-full min-h-11 px-3 py-2 bg-dark-900 border-2 border-dark-600 text-surface-text font-mono text-sm focus:outline-none focus:border-jenga-500" />
            </div>
            <div>
              <label htmlFor={urlId} className="block text-xs font-black uppercase tracking-widest mb-2">Website (optional)</label>
              <input id={urlId} type="url" value={websiteUrl} onChange={(event) => setWebsiteUrl(event.target.value)} placeholder="https://yourtool.com" className="w-full min-h-11 px-3 py-2 bg-dark-900 border-2 border-dark-600 text-surface-text font-mono text-sm focus:outline-none focus:border-jenga-500" />
            </div>
          </div>

          <div>
            <label htmlFor={messageId} className="block text-xs font-black uppercase tracking-widest mb-2">Note</label>
            <textarea id={messageId} value={message} onChange={(event) => setMessage(event.target.value)} rows={5} required className="w-full px-3 py-2 bg-dark-900 border-2 border-dark-600 text-surface-text font-mono text-sm focus:outline-none focus:border-jenga-500" placeholder="What should we review, and how can we reach you?" />
          </div>

          <label htmlFor={consentId} className="flex items-start gap-3 text-xs font-mono text-surface-muted leading-relaxed">
            <input id={consentId} type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 w-5 h-5 shrink-0" required />
            <span>
              I agree that Jengo AI may store this note and email address in Cloud Firestore so the team can review it and reply. Read the{' '}
              <Link to="/privacy" className="inline-flex items-center min-h-11 text-jenga-400 underline">privacy note</Link>.
            </span>
          </label>

          {error && <p role="alert" className="text-xs font-mono text-red-400">{error}</p>}
          {status && <p role="status" className="text-xs font-mono text-emerald-400">{status}</p>}

          <button type="submit" disabled={busy} className="min-h-11 px-6 py-3 bg-jenga-500 text-dark-950 font-black uppercase tracking-widest text-xs hover:bg-jenga-400 disabled:opacity-50">
            {busy ? 'Sending...' : 'Send note'}
          </button>
        </form>

        <div className="bg-dark-900 border-2 border-dark-600 p-6">
          <NewsletterSignup source="partner" compact />
        </div>
      </div>
    </PageWrapper>
  );
};
