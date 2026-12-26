const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

async function request(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}/api/tasks${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Không kết nối được máy chủ. Vui lòng thử lại.');
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.message || `Lỗi ${res.status}`);
    error.fields = data?.errors;
    throw error;
  }
  return data;
}

export const api = {
  list: (filter) => request(`?filter=${filter}`),
  stats: () => request('/stats'),
  create: (task) => request('', { method: 'POST', body: task }),
  update: (id, task) => request(`/${id}`, { method: 'PUT', body: task }),
  setStatus: (id, isCompleted) => request(`/${id}/status`, { method: 'PATCH', body: { isCompleted } }),
  remove: (id) => request(`/${id}`, { method: 'DELETE' }),
};
