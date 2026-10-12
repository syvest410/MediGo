import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

// Unregister service workers if application boot encounters fatal errors
if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    if (event.error || (event.message && event.message.includes('script'))) {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then((regs) => {
          regs.forEach((reg) => reg.unregister());
        }).catch(() => {});
      }
    }
  });
}

// Strict Service Worker Activation Policy:
// Register ONLY when ALL of the following conditions are met:
// 1. Production build (import.meta.env.PROD)
// 2. Hostname matches the verified production host from VITE_PUBLIC_HOST
// 3. Origin is NOT *.run.app, *.google.com, localhost, or 127.0.0.1
if (typeof window !== 'undefined') {
  const hostname = window.location.hostname;
  const isForbiddenOrigin =
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.endsWith('.run.app') ||
    hostname.endsWith('.google.com') ||
    hostname.includes('run.app') ||
    hostname.includes('google.com');

  const prodHost = import.meta.env.VITE_PUBLIC_HOST;
  const isProdHostMatch = Boolean(prodHost && hostname === prodHost);
  const shouldRegisterSW = Boolean(import.meta.env.PROD) && isProdHostMatch && !isForbiddenOrigin;

  if (shouldRegisterSW && 'serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          console.log('[PWA] Service Worker registered on production domain:', reg.scope);
        })
        .catch((err) => {
          console.warn('[PWA] Service Worker registration failed:', err);
        });
    });
  } else {
    // On every other origin (localhost, dev, cloud preview, test runner):
    // Actively unregister all existing service workers and purge all caches on load
    window.addEventListener('load', async () => {
      if ('serviceWorker' in navigator) {
        try {
          const registrations = await navigator.serviceWorker.getRegistrations();
          for (const reg of registrations) {
            await reg.unregister();
            console.log('[PWA] Cleaned up active Service Worker registration:', reg.scope);
          }
        } catch (err) {
          console.warn('[PWA] Failed to unregister service worker:', err);
        }
      }
      if ('caches' in window) {
        try {
          const keys = await caches.keys();
          for (const key of keys) {
            await caches.delete(key);
            console.log('[PWA] Purged cache key on non-production origin:', key);
          }
        } catch (err) {
          console.warn('[PWA] Failed to purge caches:', err);
        }
      }
    });
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  </StrictMode>,
);
