const API_URL = import.meta.env.VITE_API_URL ?? '';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, options) {
  const res = await fetch(`${API_URL}${path}`, options);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(
      body.error ?? `Request failed with ${res.status}`,
      res.status,
    );
  }
  return res.json();
}

export function fetchReels(signal) {
  return request('/api/v2/reels', { signal });
}

export function endorseReel(id, token, signal) {
  return request(`/api/v2/reels/${encodeURIComponent(id)}/endorse`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });
}
