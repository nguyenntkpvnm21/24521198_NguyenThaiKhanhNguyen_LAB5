const READ_LIMIT = 100;
const WINDOW_MS = 60000;

export function createReadQuota({ now = Date.now } = {}) {
  const buckets = new Map();

  return {
    reserve(ip) {
      const time = now();
      const cutoff = time - WINDOW_MS;
      for (const [key, timestamps] of buckets) {
        const active = timestamps.filter((timestamp) => timestamp > cutoff);
        if (active.length === 0) buckets.delete(key);
        else buckets.set(key, active);
      }

      const timestamps = buckets.get(ip) ?? [];
      if (timestamps.length >= READ_LIMIT) {
        return { allowed: false, retryAfterMs: timestamps[0] + WINDOW_MS - time };
      }

      // Reservation is synchronous: the caller can await the database only after this.
      timestamps.push(time);
      buckets.set(ip, timestamps);
      return { allowed: true };
    },
    get bucketCount() {
      return buckets.size;
    },
  };
}
