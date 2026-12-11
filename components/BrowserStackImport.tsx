import React, { useEffect, useRef, useState } from 'react';
import { filterCanonicalToolIds, legacyStackDestination } from '../services/stackService';
import { LEGACY_STACK_KEY, readLegacyStackDrafts, runExclusiveLegacyStackImport } from '../services/legacyStackImport';

interface BrowserStackImportProps {
  uid: string;
  email: string;
  onImported: (isCurrent: () => boolean) => void;
}

const buttonStyles = 'min-h-11 px-4 border-2 border-dark-600 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jenga-500 disabled:opacity-50';

export function BrowserStackImport({ uid, email, onImported }: BrowserStackImportProps) {
  const [hasDrafts] = useState(() => {
    try { return typeof localStorage !== 'undefined' && localStorage.getItem(LEGACY_STACK_KEY) !== null; }
    catch { return false; }
  });
  const [review, setReview] = useState<Awaited<ReturnType<typeof readLegacyStackDrafts>> | null>(null);
  const [selected, setSelected] = useState(new Set<string>());
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const working = useRef(false);
  const active = useRef(false);

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  async function reviewDrafts() {
    if (working.current) return;
    const destination = legacyStackDestination(uid, email);
    if (!destination) {
      setNotice('Sign in again to review browser drafts.');
      return;
    }
    working.current = true;
    setBusy(true);
    setNotice('');
    try {
      const drafts = await readLegacyStackDrafts(localStorage, uid, filterCanonicalToolIds);
      if (active.current && destination.isCurrent()) {
        setReview(drafts);
        setSelected(new Set());
      }
    } catch {
      if (active.current && destination.isCurrent()) {
        setNotice('Could not read browser drafts. No copies were made.');
      }
    } finally {
      working.current = false;
      if (active.current) setBusy(false);
    }
  }

  async function importDrafts() {
    if (working.current || selected.size === 0) return;
    const destination = legacyStackDestination(uid, email);
    if (!destination) {
      setNotice('This session cannot safely import drafts. The originals are unchanged.');
      return;
    }
    const isCurrent = () => active.current && destination.isCurrent();
    working.current = true;
    setBusy(true);
    setNotice('Importing selected drafts…');
    try {
      const outcome = await runExclusiveLegacyStackImport(navigator.locks, {
        storage: localStorage, account: { uid, isCurrent }, selected,
        validTools: filterCanonicalToolIds, save: destination.save,
      });
      if (!isCurrent()) return;
      if (outcome.saved > 0) onImported(isCurrent);
      const remaining = await readLegacyStackDrafts(localStorage, uid, filterCanonicalToolIds);
      if (!isCurrent()) return;
      setReview(remaining);
      setSelected(new Set());
      setNotice(outcome.failed > 0
        ? `${outcome.saved} copied. ${outcome.failed} could not be confirmed. Select the remaining drafts to retry with this account.`
        : outcome.saved > 0 ? `${outcome.saved} copied as private stacks. Browser originals were kept.`
          : 'No new copies were made. Review the current drafts before trying again.');
    } catch {
      if (isCurrent()) setNotice('Import could not finish safely on this browser. The originals were kept. Review the drafts before trying again.');
    } finally {
      working.current = false;
      if (active.current) setBusy(false);
    }
  }

  if (!hasDrafts) return null;
  return (
    <section aria-labelledby="browser-stack-heading" className="mb-8 space-y-3 border-2 border-dark-600 bg-dark-800 p-4">
      <h2 id="browser-stack-heading" className="font-black text-surface-text">Browser stack drafts</h2>
      <p className="text-sm text-surface-muted">Older drafts on this browser may belong to someone else. Only select drafts you recognize and want to copy to <strong className="break-all">{email}</strong>. Copies are private. The originals stay on this browser, even after a successful copy; copied drafts are hidden from this review.</p>
      {!review ? (
        <button type="button" disabled={busy} onClick={() => void reviewDrafts()} className={buttonStyles}>Review browser drafts</button>
      ) : (
        <>
          {review.drafts.length > 0 ? (
            <fieldset disabled={busy} className="space-y-2">
              <legend className="text-sm font-bold text-surface-text">Choose drafts to copy</legend>
              {review.drafts.map(draft => (
                <label key={draft.key} className="flex min-h-11 gap-3 p-2 text-sm text-surface-text">
                  <input type="checkbox" checked={selected.has(draft.key)} onChange={event => {
                    const checked = event.currentTarget.checked;
                    setSelected(previous => {
                      const next = new Set(previous);
                      if (checked) next.add(draft.key);
                      else next.delete(draft.key);
                      return next;
                    });
                  }} />
                  <span className="min-w-0 break-words">{draft.name} · {draft.toolIds.length} tools</span>
                </label>
              ))}
            </fieldset>
          ) : <p className="text-sm text-surface-muted">No drafts available to copy.</p>}
          {review.unavailable > 0 && (
            <p className="text-sm text-surface-muted">Some originals cannot be copied because their format is unsupported or a different account already started the import.</p>
          )}
          <div className="flex flex-wrap gap-2">
            {review.drafts.length > 0 && (
              <button type="button" disabled={busy || selected.size === 0} onClick={() => void importDrafts()} className={`${buttonStyles} bg-jenga-500 text-dark-950`}>
                Copy selected as private stacks
              </button>
            )}
            <button type="button" disabled={busy} onClick={() => {
              setSelected(new Set());
              setReview(null);
            }} className={buttonStyles}>Close draft review</button>
          </div>
        </>
      )}
      <p role="status" className="text-sm text-surface-muted">{notice}</p>
    </section>
  );
}
