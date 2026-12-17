async function call(path, options = {}) {
  const res = await fetch('/api' + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  start: (playerName, size) => call('/games/start', { method: 'POST', body: JSON.stringify({ playerName, size }) }),
  get: (id) => call(`/games/${id}`),
  roll: (id) => call(`/games/${id}/roll`, { method: 'POST' }),
  move: (id, cells) => call(`/games/${id}/move`, { method: 'POST', body: JSON.stringify({ cells }) }),
  history: () => call('/games/history'),
  stats: () => call('/games/stats'),
};
