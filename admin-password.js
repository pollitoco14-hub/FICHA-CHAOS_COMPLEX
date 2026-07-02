const ADMIN_PASSWORD = 'bolitayzonza';

const passwordForm = document.getElementById('passwordForm');
const passwordMsg = document.getElementById('passwordMsg');

passwordForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const password = document.getElementById('adminPassword').value.trim();
  if (password === ADMIN_PASSWORD) {
    localStorage.setItem('adminToken', password);
    window.location.href = 'admin-actions.html';
    return;
  }
  passwordMsg.innerText = 'Contraseña incorrecta. Intenta otra vez.';
});
