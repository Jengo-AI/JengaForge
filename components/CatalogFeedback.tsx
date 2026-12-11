import React from 'react';

const FEEDBACK = {
  'empty-filtered': {
    title: 'No tools match these filters',
    detail: 'Try a shorter search or browse all categories.',
    action: 'Clear all filters',
  },
  'empty-unfiltered': {
    title: 'No tools to display',
    detail: 'There are no tools in the directory yet.',
  },
  'error': {
    title: 'Could not load the tool directory',
    detail: 'Try again without losing your search or filters.',
    action: 'Try again',
  },
} as const;

interface CatalogFeedbackProps {
  state: keyof typeof FEEDBACK;
  onRecover: () => void;
}

export function CatalogFeedback({ state, onRecover }: CatalogFeedbackProps) {
  const feedback = FEEDBACK[state];

  return (
    <div className="text-center px-4 py-12 bg-dark-800 border-2 border-dashed border-dark-600">
      <h3 className="text-surface-text text-lg font-black">{feedback.title}</h3>
      <p className="mt-2 text-sm text-surface-muted">{feedback.detail}</p>
      {'action' in feedback && (
        <button
          type="button"
          onClick={onRecover}
          className="mt-4 min-h-11 px-4 py-2 bg-dark-700 border-2 border-dark-600 text-jenga-500 hover:bg-jenga-500 hover:text-dark-950 hover:border-jenga-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jenga-500 transition-colors font-mono uppercase tracking-widest text-xs font-black"
        >
          {feedback.action}
        </button>
      )}
    </div>
  );
}
