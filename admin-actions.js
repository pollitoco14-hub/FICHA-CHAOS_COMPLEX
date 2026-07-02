const ADMIN_PASSWORD = 'bolitayzonza';
const token = localStorage.getItem('adminToken');
if (token !== ADMIN_PASSWORD) {
  window.location.href = 'admin-password.html';
}

document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem('adminToken');
  window.location.href = 'admin-password.html';
});

document.getElementById('modifyOccupied').addEventListener('click', () => {
  window.location.href = 'admin-occupied.html';
});

document.getElementById('modifySearched').addEventListener('click', () => {
  window.location.href = 'admin-searched.html';
});
