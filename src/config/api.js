export const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export async function apiFetch(path, options = {}) {
  const { token: explicitToken, ...fetchOptions } = options;
  const token = explicitToken || localStorage.getItem('df_token');
  const headers = new Headers(fetchOptions.headers || {});
  if (fetchOptions.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(`${API_BASE_URL}${path}`, { ...fetchOptions, headers });
  const payload = await response.json().catch(() => ({}));
  if (response.status === 401 && token && !path.startsWith('/api/auth/')) {
    localStorage.removeItem('df_token'); localStorage.removeItem('df_user');
    window.dispatchEvent(new Event('df-auth-expired'));
  }
  if (!response.ok) throw Object.assign(new Error(payload.error || `Request failed (${response.status})`), { status: response.status });
  return payload;
}

// Deleting forecast history younger than the retention period is refused by the server; the user may confirm and force it.
export async function deleteForecastData(path) {
  try { return await apiFetch(path, { method: 'DELETE' }); } catch (e) {
    if (e.status === 409 && /kept for at least/.test(e.message) && window.confirm(`${e.message}\n\nDelete anyway?`)) return apiFetch(`${path}?override=retention`, { method: 'DELETE' });
    throw e;
  }
}
