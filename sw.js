// Service Worker mínimo para habilitar la instalación como PWA sin insignia de Chrome
self.addEventListener('fetch', () => {});
// Service Worker para PWA y notificaciones de recordatorio con acciones
self.addEventListener('fetch', () => {});

self.addEventListener('notificationclick', (event) => {
  const notification = event.notification;
  const missionId = notification?.data?.missionId;
  const action = event.action || 'open';

  notification.close();

  event.waitUntil((async () => {
    const allClients = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    });

    if (action === 'snooze') {
      for (const client of allClients) {
        client.postMessage({ type: 'MISSION_REMINDER_SNOOZE', missionId });
      }
      return;
    }

    const messageType = action === 'done' ? 'MISSION_REMINDER_DONE' : 'MISSION_REMINDER_OPEN';
    let targetClient = allClients.find((c) => c.focused) || allClients[0];

    if (targetClient) {
      await targetClient.focus();
      targetClient.postMessage({ type: messageType, missionId });
    } else if (self.clients.openWindow) {
      const opened = await self.clients.openWindow('./');
      if (opened) {
        setTimeout(() => {
          opened.postMessage({ type: messageType, missionId });
        }, 1200);
      }
    }
  })());
});
