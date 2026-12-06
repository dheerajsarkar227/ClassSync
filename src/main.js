import { React, html } from './utils/html.js';
import { createRoot } from 'https://esm.sh/react-dom@18.3.1/client';
import { App } from './App.js';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(html`<${App} />`);
}

// Register PWA Service Worker when running over HTTP/HTTPS (skip inside Capacitor native shell)
if (
  'serviceWorker' in navigator &&
  (window.location.protocol === 'https:' || window.location.hostname === 'localhost')
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
