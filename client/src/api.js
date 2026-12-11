export const API = import.meta.env.VITE_API_URL || '';
export const asset = (url) => (url ? (url.startsWith('http') ? url : API + url) : '');

// One fetch wrapper: adds the token, parses JSON, throws Error(message) with .errors for field errors
export async function api(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = 'Bearer ' + token;
  let payload;
  if (form) payload = form;
  else if (body) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(API + '/api' + path, { method, headers, body: payload });
  } catch {
    throw new Error('Cannot reach the server. Check your connection');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || 'Request failed'), { errors: data.errors, status: res.status });
  return data;
}

export async function uploadImage(file) {
  const form = new FormData();
  form.append('file', file);
  return (await api('/upload', { method: 'POST', form })).url;
}

export async function downloadCsv(eventId, params, filename) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  const res = await fetch(`${API}/api/events/${eventId}/export?${qs}`, { headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  if (!res.ok) throw new Error('Export failed');
  const url = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}
