const API_BASE = 'https://ficha-chaos-complex.onrender.com';

async function loadSearched(){
  const wrap = document.getElementById('searchedList');
  wrap.innerHTML = '';
  try{
    const res = await fetch(`${API_BASE}/api/searched`, { cache: 'no-store' });
    const data = await res.json();
    if (!Array.isArray(data)){ wrap.innerHTML = '<div class="error card">Error</div>'; return; }
    if (data.length===0){ wrap.innerHTML = '<div class="muted">No hay registros aún.</div>'; return; }
    const ul = document.createElement('div');
    ul.style.display = 'grid'; ul.style.gap = '10px';
    data.forEach(item => {
      const row = document.createElement('div');
      row.className = 'card';
      const roleInfo = item.assignedRole ? `<div style="margin-top: 10px; padding: 10px; background: var(--bg); border-radius: 8px; border-left: 3px solid var(--accent);">🎭 <strong>Rol:</strong> ${escapeHtml(item.assignedRole)}</div>` : '';
      const requesterName = item.roleName || item.searchedBy || 'desconocido';
      row.innerHTML = `<strong>${escapeHtml(item.roleSought||'Sin rol especificado')}</strong>
        <div class="muted">Búsqueda de ${escapeHtml(requesterName)} ${item.roleVersion? '• Versión ' + escapeHtml(item.roleVersion):''} ${item.createdAt? '• ' + new Date(item.createdAt).toLocaleString() : ''}</div>${roleInfo}`;
      ul.appendChild(row);
    });
    wrap.appendChild(ul);
  }catch(e){
    console.error('Error cargando roles buscados:', e);
    wrap.innerHTML = '<div class="error card">Error al cargar roles buscados. Asegúrate de iniciar el servidor (npm install && npm start).</div>';
  }
}

function escapeHtml(s){
  if(!s) return '';
  return String(s).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c];
  });
}

loadSearched();setInterval(loadSearched, 5000);