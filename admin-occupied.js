const ADMIN_PASSWORD = 'bolitayzonza';
const API_BASE = 'https://ficha-chaos-complex.onrender.com';
const token = localStorage.getItem('adminToken');
if (token !== ADMIN_PASSWORD) {
  window.location.href = 'admin-password.html';
}

const backBtn = document.getElementById('backBtn');
const occupiedSection = document.getElementById('occupiedSection');

backBtn.addEventListener('click', () => {
  window.location.href = 'admin-actions.html';
});

function apiUrl(path) {
  return path.startsWith('http') ? path : `${API_BASE}${path}`;
}

async function fetchWithAuth(url, options = {}) {
  const res = await fetch(apiUrl(url), {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`
    }
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"]+/g, (chr) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;'
  })[chr]);
}

async function loadOccupied() {
  occupiedSection.innerHTML = '<div class="muted">Cargando roles ocupados...</div>';
  try {
    const items = await fetch(apiUrl('/api/occupied')).then(r => r.json());
    if (!Array.isArray(items) || items.length === 0) {
      occupiedSection.innerHTML = '<div class="muted">No hay roles ocupados.</div>';
      return;
    }
    occupiedSection.innerHTML = '';
    items.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'card';
      const userInfo = [];
      if (item.userAge) userInfo.push(`Edad: ${escapeHtml(item.userAge)}`);
      if (item.userPhone) userInfo.push(`Teléfono: ${escapeHtml(item.userPhone)}`);
      const extraInfo = userInfo.length ? `<div class="muted" style="margin-top:6px">${userInfo.join(' • ')}</div>` : '';
      const roleInfo = item.assignedRole ? `<div style="margin-top:10px;padding:10px;background:var(--bg);border-radius:8px;border-left:3px solid var(--accent);">🎭 <strong>Rol:</strong> ${escapeHtml(item.assignedRole)}</div>` : '';
      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          <img src="${escapeHtml(item.image)}" style="width:90px;height:90px;object-fit:cover;border-radius:10px" />
          <div style="flex:1;min-width:180px;">
            <strong>${escapeHtml(item.name)}</strong>
            <div class="muted">${escapeHtml(item.version)}</div>
            ${extraInfo}
            ${roleInfo}
          </div>
          <div style="margin-left:auto;">
            <button class="btn" data-id="${item.id}" data-action="delete">Eliminar</button>
          </div>
        </div>
      `;
      occupiedSection.appendChild(card);
    });
  } catch (error) {
    occupiedSection.innerHTML = '<div class="error">Error cargando roles. Recarga la página.</div>';
    console.error(error);
  }
}

document.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button || button.dataset.action !== 'delete') return;
  const id = button.dataset.id;
  if (!id) return;
  const confirmDelete = confirm('Eliminar este rol ocupado?');
  if (!confirmDelete) return;
  try {
    await fetchWithAuth(`/api/admin/occupied/${id}`, { method: 'DELETE' });
    loadOccupied();
  } catch (error) {
    alert('No se pudo eliminar el rol. Verifica tu acceso o intenta de nuevo.');
    console.error(error);
  }
});

loadOccupied();
