import { configureStore } from '@reduxjs/toolkit';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import ProtectedRoute from './ProtectedRoute';

const render = (auth) => renderToStaticMarkup(
  <Provider store={configureStore({ reducer: { auth: () => auth } })}>
    <MemoryRouter><ProtectedRoute><p>page</p></ProtectedRoute></MemoryRouter>
  </Provider>,
);

describe('ProtectedRoute', () => {
  it('keeps the page mounted while a signed-in user is refreshed', () => {
    expect(render({ token: 't', loading: true, user: { id: 1 } })).toContain('<p>page</p>');
  });

  it('shows a skeleton while the first user load is in flight', () => {
    expect(render({ token: 't', loading: true, user: null })).not.toContain('<p>page</p>');
  });
});
