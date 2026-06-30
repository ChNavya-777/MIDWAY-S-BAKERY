import { useEffect, useRef } from 'react';

export function useRealtime(eventTypes: string[], callback: (event: any) => void) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const eventTypesKey = eventTypes.join(',');

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const eventSource = new EventSource(`${apiUrl}/api/realtime`, {
      withCredentials: true
    });

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (eventTypes.includes(data.type)) {
          callbackRef.current(data);
        }
      } catch (err) {
        // Silently skip ping/malformed events
      }
    };

    eventSource.onerror = () => {
      // Automatic browser reconnect is handled by EventSource naturally
    };

    return () => {
      eventSource.close();
    };
  }, [eventTypesKey]);
}
