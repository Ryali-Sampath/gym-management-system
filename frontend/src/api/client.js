// frontend/src/api/client.js
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

let MEM_TOKEN = localStorage.getItem('token') || '';

export function setToken(t) {
  MEM_TOKEN = t || '';
  if (t) localStorage.setItem('token', t);
  else localStorage.removeItem('token');
}

function authHeaders() {
  const t = MEM_TOKEN || localStorage.getItem('token');
  return t ? { Authorization: 'Bearer ' + t } : {};
}

async function req(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...authHeaders(), ...(opts.headers || {}) };
  const res = await fetch(API_URL + path, { ...opts, headers });
  const ct = res.headers.get('content-type') || '';
  const isJson = ct.includes('application/json');

  if (!res.ok) {
    let msg = 'Error';
    try {
      const j = isJson ? await res.json() : await res.text();
      msg = (j && j.error) || (typeof j === 'string' ? j : JSON.stringify(j));
    } catch (_) {}
    const err = new Error(msg || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return isJson ? res.json() : res.text();
}

export const api = {
  setToken,
  get:  (p)   => req(p),
  post: (p,b) => req(p, { method: 'POST', body: JSON.stringify(b) }),
  put:  (p,b) => req(p, { method: 'PUT',  body: JSON.stringify(b) }),
  patch:(p,b) => req(p, { method: 'PATCH',body: JSON.stringify(b) }),
  del:  (p)   => req(p, { method: 'DELETE' }),
};
