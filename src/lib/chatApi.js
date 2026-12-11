const BASE_URL = import.meta.env.VITE_API_URL ?? '';

async function request(path, options) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status})`);
  return body;
}

const messagesPath = (roomId) => `/api/v2/rooms/${encodeURIComponent(roomId)}/messages`;

export const fetchMessages = (roomId, signal) => request(messagesPath(roomId), { signal });

export const postMessage = (roomId, text, token, signal) =>
  request(messagesPath(roomId), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ text }),
    ...(signal ? { signal } : {}),
  });
