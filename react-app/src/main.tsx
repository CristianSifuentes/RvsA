// Entry point. Note the nesting order: the ErrorBoundary wraps the provider so
// even provider-level render errors show the fallback. Angular's equivalent of
// this whole file is bootstrapApplication(AppComponent, { providers: [...] })
// — where the ErrorHandler and interceptors are registered as providers, not
// wrapped as components.

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { BooksProvider } from './state/BooksContext';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <BooksProvider>
        <App />
      </BooksProvider>
    </ErrorBoundary>
  </StrictMode>,
);
