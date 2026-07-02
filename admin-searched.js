const ADMIN_PASSWORD = 'bolitayzonza';
const API_BASE = 'https://ficha-chaos-complex.onrender.com';
const token = localStorage.getItem('adminToken');
if (token !== ADMIN_PASSWORD) {
  window.location.href = 'admin-password.html';
}

const backBtn = document.getElementById('backBtn');
const searchedSection = document.getElementById('searchedSection');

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

async function loadSearched() {
  searchedSection.innerHTML = '<div class="muted">Cargando roles buscados...</div>';
  try {
    const items = await fetch(apiUrl('/api/searched')).then(r => r.json());
    if (!Array.isArray(items) || items.length === 0) {
      searchedSection.innerHTML = '<div class="muted">No hay roles buscados.</div>';
      return;
    }
    searchedSection.innerHTML = '';
    items.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'card';
      const searchedByText = item.searchedBy ? `• Buscado por ${escapeHtml(item.searchedBy)}` : '';
      const roleInfo = item.assignedRole ? `<div style="margin-top:10px;padding:10px;background:var(--bg);border-radius:8px;border-left:3px solid var(--accent);">🎭 <strong>Rol:</strong> ${escapeHtml(item.assignedRole)}</div>` : '';
      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          <div style="flex:1;min-width:220px;">
            <strong>${escapeHtml(item.roleSought || item.roleName)}</strong>
            <div class="muted">${escapeHtml(item.roleVersion)} ${searchedByText}</div>
            <div class="muted" style="margin-top:6px;font-size:0.95rem">${new Date(item.createdAt).toLocaleString()}</div>
            ${roleInfo}
          </div>
          <div style="margin-left:auto;">
            <button class="btn" data-id="${item.id}" data-action="delete">Eliminar</button>
          </div>
        </div>
      `;
      searchedSection.appendChild(card);
    });
  } catch (error) {
    searchedSection.innerHTML = '<div class="error">Error cargando roles buscados. Recarga la página.</div>';
    console.error(error);
  }
}

document.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button || button.dataset.action !== 'delete') return;
  const id = button.dataset.id;
  if (!id) return;
  const confirmDelete = confirm('Eliminar este rol buscado?');
  if (!confirmDelete) return;
  try {
    await fetchWithAuth(`/api/admin/searched/${id}`, { method: 'DELETE' });
    loadSearched();
  } catch (error) {
    alert('No se pudo eliminar el rol buscado. Verifica tu acceso o intenta de nuevo.');
    console.error(error);
  }
});

loadSearched();
