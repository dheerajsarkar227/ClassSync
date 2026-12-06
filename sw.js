const CACHE_NAME = 'classsync-shell-v2';

const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './src/styles/app.css',
  './src/main.js',
  './src/App.js',
  './src/config/firebaseConfig.js',
  './src/data/seedData.js',
  './src/services/firebaseClient.js',
  './src/services/demoAdapter.js',
  './src/services/firestoreAdapter.js',
  './src/services/classSyncService.js',
  './src/utils/html.js',
  './src/utils/dateUtils.js',
  './src/utils/smartParser.js',
  './src/components/Icons.js',
  './src/components/Header.js',
  './src/components/RoleEntryGate.js',
  './src/components/PendingApprovalScreen.js',
  './src/components/SummaryCards.js',
  './src/components/FilterBar.js',
  './src/components/TaskCard.js',
  './src/components/StudentDashboard.js',
  './src/components/TeacherPortal.js',
  './src/components/AccessManager.js',
  './src/components/ClassroomCustomizer.js',
  './src/components/WhyClassSyncModal.js',
  './src/components/ToastContainer.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Only cache same-origin app shell files; let Firebase/CDN requests go directly to network
  if (url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match('./index.html')))
  );
});
