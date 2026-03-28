// Prefer env-configured API base for production; fallback to Vite proxy ('/api' relative) in dev
const API_BASE = ((import.meta?.env?.VITE_API_BASE || '').trim() || '/').replace(/\/+$/, '') + '/';

function getToken() {
  return localStorage.getItem('token') || '';
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const txt = await res.text().catch(()=>'');
    throw new Error(txt || res.statusText);
  }
  const ctype = res.headers.get('content-type') || '';
  if (ctype.includes('application/json')) return res.json();
  return res.text();
}

export const api = {
  request,
  register: (username, password, email, code) => request('api/auth/register', { method:'POST', body: JSON.stringify({ username, password, email, code }) }),
  login: (username, password) => request('api/auth/login', { method:'POST', body: JSON.stringify({ username, password }) }),
  emailCode: (email) => request('api/auth/email-code', { method:'POST', body: JSON.stringify({ email }) }),
  me: () => request('api/auth/me'),

  createProduct: (data) => request('api/admin/products', { method:'POST', body: JSON.stringify(data) }),
  listProducts: () => request('api/products'),
  createOrder: (product_id, amount_usdt, shipping_address_id=null) => request('api/orders', { method:'POST', body: JSON.stringify({ product_id, amount_usdt, shipping_address_id }) }),
  streamAI: (prompt, provider='openai', onData) => {
    const url = `${API_BASE}api/ai/stream?prompt=${encodeURIComponent(prompt)}&provider=${encodeURIComponent(provider)}`
    const es = new EventSource(url)
    es.onmessage = (e)=>{
      if (e.data === '[DONE]') { es.close(); return }
      onData && onData(e.data)
    }
    es.onerror = ()=>{ es.close() }
    return ()=> es.close()
  },
  payOrder: (oid) => request(`api/orders/${oid}/pay`, { method:'POST' }),
  listOrders: () => request('api/orders'),
  getOrder: (oid) => request(`api/orders/${oid}`),
  bindInvite: (oid, code) => request(`api/orders/${oid}/bind-invite/${code}`, { method:'POST' }),
  activateOrder: (oid) => request(`api/orders/${oid}/activate`, { method:'POST' }),
  createInvite: (reward_rate=0.05) => request('api/invite', { method:'POST', body: JSON.stringify({ reward_rate }) }),
  createPaymentIntent: (oid, provider, symbol='USDT') => request(`api/orders/${oid}/intent?provider=${encodeURIComponent(provider)}&symbol=${encodeURIComponent(symbol)}`, { method:'POST' }),
  vipPerks: () => request('api/vip/perks'),
  notifications: (read='all') => request(`api/notifications?read=${encodeURIComponent(read)}`),
  markNotificationRead: (nid) => request(`api/notifications/${nid}/read`, { method:'POST' }),

  createAddress: (addr) => request('api/address', { method:'POST', body: JSON.stringify(addr) }),
  listAddress: () => request('api/address'),
  addCart: (pid) => request(`api/cart/${pid}`, { method:'POST' }),
  listCart: () => request('api/cart'),
  delCart: (itemId) => request(`api/cart/${itemId}`, { method:'DELETE' }),

  computeBazi: (payload) => request('api/bazi', { method:'POST', body: JSON.stringify(payload) }),
  baziById: (id) => request(`api/bazi/${id}`),
  baziList: (limit=20, offset=0) => request(`api/bazi?limit=${limit}&offset=${offset}`),
  aiAnalyze: (id, start_year, end_year, engine='openai') => request(`api/bazi/${id}/ai`, { method:'POST', body: JSON.stringify({ start_year, end_year, engine }) }),
  unlockDossier: (rid) => request(`api/dossier/${rid}/unlock`, { method:'POST' }),
  generateDossier: (rid) => request(`api/dossier/${rid}/generate`, { method:'POST' }),
  aiFengshuiImage: (image_b64, provider='openai') => request('api/ai/fengshui/image', { method:'POST', body: JSON.stringify({ image_b64, provider }) }),
  aiFengshuiImages: (images_b64, provider='openai') => request('api/ai/fengshui/images', { method:'POST', body: JSON.stringify({ images_b64, provider }) }),
  notificationsReadBatch: (ids) => request('api/notifications/read-batch', { method:'POST', body: JSON.stringify(ids) }),
  webrtcToken: () => request('api/webrtc/token'),

  setPersona: (p) => request('api/ai/persona', { method:'POST', body: JSON.stringify(p) }),
  createAutomation: (rule) => request('api/automation', { method:'POST', body: JSON.stringify(rule) }),
  listAutomation: () => request('api/automation'),
  listNotifications: () => request('api/notifications'),

  // community
  communityList: (zone='peace') => request(`api/community?zone=${encodeURIComponent(zone)}`),
  communityCreate: (payload) => request('api/community', { method:'POST', body: JSON.stringify(payload) }),
  communityDetail: (pid) => request(`api/community/${pid}`),
  communityBuy: (pid, provider) => request(`api/community/${pid}/buy${provider?`?provider=${encodeURIComponent(provider)}`:''}`, { method:'POST' }),
  communitySellerOrders: () => request('api/community/seller/orders'),
  supportCreate: (payload) => request('api/support', { method:'POST', body: JSON.stringify(payload) }),
  supportList: () => request('api/support'),
};

export function setToken(token){ localStorage.setItem('token', token); }
export function clearToken(){ localStorage.removeItem('token'); }
export function isAuthed(){ return !!getToken(); }
