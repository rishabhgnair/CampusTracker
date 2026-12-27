import { useCallback, useState } from 'react';

export function useBrowserNotifications() {
  const supported = typeof window !== 'undefined' && 'Notification' in window;
  const [permission, setPermission] = useState<NotificationPermission>(
    supported ? Notification.permission : 'denied'
  );

  const requestPermission = useCallback(async () => {
    if (!supported) return 'denied' as NotificationPermission;
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  }, [supported]);

  const sendBrowserNotification = useCallback(
    (title: string, options?: NotificationOptions) => {
      if (!supported || Notification.permission !== 'granted') return false;
      new Notification(title, {
        icon: '/favicon.svg',
        ...options,
      });
      return true;
    },
    [supported]
  );

  return { supported, permission, requestPermission, sendBrowserNotification };
}
