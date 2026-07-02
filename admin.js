const API_BASE = 'https://ficha-chaos-complex.onrender.com';
let authToken = localStorage.getItem('adminToken') || null;

if (authToken) {
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('adminPanel').classList.remove('hidden');
  document.getElementById('topLoginBtn').classList.add('hidden');
  loadOccupied();
  loadSearchedAdmin();
}

document.getElementById('topLoginBtn').addEventListener('click', () => {
  document.getElementById('loginScreen').scrollIntoView({ behavior: 'smooth' });
});

document.getElementById('loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const pwd = document.getElementById('adminPassword').value;
  authToken = pwd;
  localStorage.setItem('adminToken', pwd);
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('adminPanel').classList.remove('hidden');
  document.getElementById('adminPassword').value = '';
  loadOccupied();
  loadSearchedAdmin();
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  authToken = null;
  localStorage.removeItem('adminToken');
  document.getElementById('loginScreen').classList.remove('hidden');
  document.getElementById('adminPanel').classList.add('hidden');
});

function apiUrl(path) {
  return path.startsWith('http') ? path : `${API_BASE}${path}`;
}

async function fetchJson(url, opts){
  const res = await fetch(apiUrl(url), {
    ...opts,
    headers: {
      ...(opts?.headers || {}),
      'Authorization': `Bearer ${authToken}`
    }
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

// Add occupied
document.getElementById('addOccupiedForm').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const form = e.target;
  const fd = new FormData(form);
  const msg = document.getElementById('addMsg'); msg.innerText='';
  try{
    const data = await fetchJson('/api/admin/add-occupied', { method:'POST', body: fd });
    msg.innerText = 'Rol agregado correctamente.';
    loadOccupied();
    form.reset();
  }catch(err){
    console.error(err); msg.innerText = 'Error al agregar.';
  }
});

async function loadOccupied(){
  const wrap = document.getElementById('occupiedList'); wrap.innerHTML='';
  try{
    const data = await fetch(apiUrl('/api/occupied')).then(r=>r.json());
    if (!Array.isArray(data) || data.length===0){ wrap.innerHTML = '<div class="muted">No hay roles ocupados.</div>'; return; }
    data.forEach(item=>{
      const row = document.createElement('div'); row.className='card';
      const userInfo = [];
      if (item.userAge) userInfo.push(`Edad: ${escapeHtml(item.userAge)}`);
      if (item.userPhone) userInfo.push(`Teléfono: ${escapeHtml(item.userPhone)}`);
      row.innerHTML = `<div style="display:flex;align-items:center;gap:12px">
        <img src="${item.image||'placeholder.png'}" style="width:72px;height:72px;object-fit:cover;border-radius:8px" />
        <div style="flex:1"><strong>${escapeHtml(item.name)}</strong>
          <div class="muted">${item.version||''}</div>
          ${userInfo.length ? `<div class="muted" style="margin-top:6px">${userInfo.join(' • ')}</div>` : ''}
        </div>
        <div><button class="btn" data-id="${item.id}" data-action="del">Eliminar</button></div>
      </div>`;
      wrap.appendChild(row);
    });
  }catch(e){ console.error(e); wrap.innerHTML = '<div class="error card">Error cargando.</div>'; }
}

async function loadSearchedAdmin(){
  const wrap = document.getElementById('searchedListAdmin'); wrap.innerHTML='';
  try{
    const data = await fetch(apiUrl('/api/searched')).then(r=>r.json());
    if (!Array.isArray(data) || data.length===0){ wrap.innerHTML = '<div class="muted">No hay roles buscados.</div>'; return; }
    data.forEach(item=>{
      const row = document.createElement('div'); row.className='card';
      const userInfo = [];
      if (item.userAge) userInfo.push(`Edad: ${escapeHtml(item.userAge)}`);
      if (item.userPhone) userInfo.push(`Teléfono: ${escapeHtml(item.userPhone)}`);
      row.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between">
        <div><strong>${escapeHtml(item.roleSought||item.roleName||'Sin rol')}</strong>
          <div class="muted">${item.roleVersion? 'Versión ' + escapeHtml(item.roleVersion):''} ${item.searchedBy? '• Buscado por ' + escapeHtml(item.searchedBy):''} • ${new Date(item.createdAt).toLocaleString()}</div>
          ${userInfo.length ? `<div class="muted" style="margin-top:6px">${userInfo.join(' • ')}</div>` : ''}
        </div>
        <div><button class="btn" data-id="${item.id}" data-action="del-searched">Eliminar</button></div>
      </div>`;
      wrap.appendChild(row);
    });
  }catch(e){ console.error(e); wrap.innerHTML = '<div class="error card">Error cargando.</div>'; }
}

document.addEventListener('click', async (e)=>{
  const btn = e.target.closest('button'); if (!btn) return;
  const action = btn.dataset.action; const id = btn.dataset.id;
  if (action==='del'){
    if (!confirm('Eliminar este rol ocupado?')) return;
    try{ await fetchJson('/api/admin/occupied/' + id, { method:'DELETE' }); loadOccupied(); }catch(e){ console.error(e); alert('Error al eliminar'); }
  }
  if (action==='del-searched'){
    if (!confirm('Eliminar este rol buscado?')) return;
    try{ await fetchJson('/api/admin/searched/' + id, { method:'DELETE' }); loadSearchedAdmin(); }catch(e){ console.error(e); alert('Error al eliminar'); }
  }
});

function escapeHtml(s){ if(!s) return ''; return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]; }); }

loadOccupied(); loadSearchedAdmin();
