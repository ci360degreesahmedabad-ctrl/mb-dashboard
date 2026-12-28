import axios from 'axios';
const api=axios.create({baseURL:'/api'});
api.interceptors.request.use(c=>{const t=localStorage.getItem('sc_token');if(t)c.headers.Authorization=`Bearer ${t}`;return c});
api.interceptors.response.use(r=>r,r=>{if(r.response?.status===401){localStorage.removeItem('sc_token');localStorage.removeItem('sc_user');if(location.pathname!='/login')location.href='/login'}return Promise.reject(r)});

export function saveGeneratedFileToStorage({ blob, filename, category = 'excel', title = null, meta = {} }) {
  try {
    if (!blob || !filename) return;
    if (!localStorage.getItem('sc_token')) return;
    const now = new Date();
    const monthLabel = meta.month || now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const cleanTitle = title || String(filename).replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
    const file = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
    const fd = new FormData();
    fd.append('file', file);
    fd.append('category', category);
    fd.append('title', cleanTitle);
    fd.append('meta_json', JSON.stringify({
      ...meta,
      month: monthLabel,
      generatedAt: now.toISOString()
    }));
    api.post('/storage/upload', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).catch(() => {});
  } catch {}
}

export default api;
