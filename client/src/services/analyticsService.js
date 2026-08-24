import api from './api.js';

export const analyticsService = {
  /**
   * Fire-and-forget lightweight event tracker (non-blocking)
   */
  trackEvent: (eventType, options = {}) => {
    try {
      const payload = {
        eventType,
        path: options.path || window.location.pathname,
        target: options.target || '',
        referrer: options.referrer || document.referrer || '',
      };

      const endpoint = '/api/analytics/event';

      // Prefer navigator.sendBeacon for true zero-latency non-blocking background dispatch
      if (navigator.sendBeacon) {
        const blob = new Blob([JSON.stringify(payload)], {
          type: 'application/json; charset=UTF-8',
        });
        navigator.sendBeacon(endpoint, blob);
      } else {
        // Fallback to fetch with keepalive
        fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          keepalive: true,
        }).catch(() => {});
      }
    } catch (err) {
      // Silently ignore analytics errors to keep client performance 100% smooth
    }
  },

  /**
   * Get aggregated telemetry metrics for the admin console
   */
  getSummary: async () => {
    return await api.get('/admin/analytics/summary');
  },
};
