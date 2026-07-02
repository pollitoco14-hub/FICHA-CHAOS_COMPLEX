const API_BASE = 'https://ficha-chaos-complex.onrender.com';

async function loadOccupied(){
  const wrap = document.getElementById('occupiedList');
  wrap.innerHTML = '';
  try{
    const res = await fetch(`${API_BASE}/api/occupied`, { cache: 'no-store' });
    const data = await res.json();
    if (!Array.isArray(data)){
      wrap.innerHTML = '<div class="error card">Error</div>';
      return;
    }
    if (data.length === 0){
      wrap.innerHTML = '<div class="muted">No hay personajes ocupados aún.</div>';
      return;
    }
    const container = document.createElement('div');
    container.style.display = 'grid';
    container.style.gap = '10px';

    data.forEach(item => {
      const row = document.createElement('div');
      row.className = 'card';
      const roleDisplay = item.assignedRole ? `<div style="margin-top: 10px; padding: 10px; background: var(--bg); border-radius: 8px; border-left: 3px solid var(--accent);">🎭 <strong>Rol asignado:</strong> ${escapeHtml(item.assignedRole)}</div>` : '';
      row.innerHTML = `<strong>${escapeHtml(item.name || 'Sin personaje')}</strong>
        <div class="muted">${item.version ? 'Versión ' + escapeHtml(item.version) : ''} ${item.createdAt ? ' • ' + new Date(item.createdAt).toLocaleString() : ''}</div>${roleDisplay}`;
      container.appendChild(row);
    });

    wrap.appendChild(container);
  }catch(e){
    console.error('Error cargando roles ocupados:', e);
    wrap.innerHTML = '<div class="card error">Error al cargar roles ocupados. Asegúrate de iniciar el servidor (npm install && npm start).</div>';
  }
}

function escapeHtml(s){
  if(!s) return '';
  return String(s).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c];
  });
}

loadOccupied();
setInterval(loadOccupied, 5000);
