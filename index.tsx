import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthWrapper } from './AuthWrapper';
import { LiveSessionProvider } from './context/LiveSessionContext';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}
const root = ReactDOM.createRoot(rootElement);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      if (!sessionStorage.getItem('raoprime_sw_reloaded_v5')) {
        sessionStorage.setItem('raoprime_sw_reloaded_v5', '1');
        refreshing = true;
        window.location.reload();
      }
    });

    navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .then((reg) => {
        reg.update().catch(() => {});
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              window.dispatchEvent(new CustomEvent('raoprime_sw_update_available', { detail: reg }));
            }
          });
        });
      })
      .catch(() => {});
  });
}

root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthWrapper>
        <LiveSessionProvider>
          <App />
        </LiveSessionProvider>
      </AuthWrapper>
    </ErrorBoundary>
  </React.StrictMode>
);
