/* Deevi service worker: PWA shell caching is minimal; main responsibility is Web Push delivery. */

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

function normalizeNotificationData(data) {
  if (!data || typeof data !== 'object') return {};
  return data;
}

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : '' };
  }

  const data = normalizeNotificationData(payload.data);
  const title = payload.title || 'Deevi';
  const body = payload.body || data.body || 'You have a new notification.';
  const url = data.url || payload.url || '/notifications';

  const options = {
    body,
    icon: payload.icon || '/icon.svg',
    badge: payload.badge || '/icon.svg',
    data: { ...data, url },
    tag: data.notificationId ? `deevi-notification-${data.notificationId}` : undefined,
    renotify: false,
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || '/notifications';

  event.waitUntil((async () => {
    const allClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const absoluteTarget = new URL(targetUrl, self.location.origin).href;

    for (const client of allClients) {
      if ('focus' in client) {
        const clientUrl = client.url;
        if (clientUrl === absoluteTarget || clientUrl.startsWith(self.location.origin)) {
          await client.focus();
          if ('navigate' in client && clientUrl !== absoluteTarget) {
            try { await client.navigate(absoluteTarget); } catch {}
          }
          return;
        }
      }
    }

    if (self.clients.openWindow) {
      await self.clients.openWindow(absoluteTarget);
    }
  })());
});
