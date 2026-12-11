import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { CatalogFeedback } from '../components/CatalogFeedback';

test('an empty filtered catalog explains how to recover', () => {
  const html = renderToStaticMarkup(createElement(CatalogFeedback, {
    state: 'empty-filtered', onRecover: () => {},
  }));
  assert.match(html, /No tools match these filters/);
  assert.match(html, />Clear all filters</);
});

test('catalog failure is retryable without asking users to discard filters', () => {
  const html = renderToStaticMarkup(createElement(CatalogFeedback, {
    state: 'error', onRecover: () => {},
  }));
  assert.match(html, /Could not load the tool directory/);
  assert.match(html, />Try again</);
  assert.doesNotMatch(html, /Clear all filters/);
});

test('an empty unfiltered catalog does not offer a meaningless reset', () => {
  const html = renderToStaticMarkup(createElement(CatalogFeedback, {
    state: 'empty-unfiltered', onRecover: () => {},
  }));
  assert.match(html, /No tools to display/);
  assert.doesNotMatch(html, /Clear all filters/);
});
