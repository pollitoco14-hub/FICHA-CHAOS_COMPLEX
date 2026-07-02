document.getElementById('viewOccupied').addEventListener('click', ()=>{
  window.location.href = 'occupied.html';
});
document.getElementById('viewSearched').addEventListener('click', ()=>{
  window.location.href = 'searched.html';
});
document.getElementById('viewRoleTypes').addEventListener('click', ()=>{
  window.location.href = 'role-types.html';
});

// Handle conditional role search question
document.querySelectorAll('input[name="searchesRole"]').forEach(radio => {
  radio.addEventListener('change', (e) => {
    const roleField = document.getElementById('roleSearchField');
    const roleSoughtInput = document.querySelector('input[name="roleSought"]');
    const roleVersionInput = document.querySelector('input[name="roleVersion"]');
    if (e.target.value === 'yes') {
      roleField.classList.remove('hidden');
    } else {
      roleField.classList.add('hidden');
      roleSoughtInput.value = '';
      roleVersionInput.value = '';
    }
  });
});

const form = document.getElementById('roleForm');
const msg = document.getElementById('message');
const whatsappWrap = document.getElementById('whatsappWrap');
const API_BASE = 'https://ficha-chaos-complex.onrender.com';

const allRoles = {
  'Dirección': ['Director del Complejo', 'Subdirector', 'Jefe de Investigación', 'Jefe Médico', 'Supervisor de Contención', 'Administrador del Búnker'],
  'Científicos': ['Investigador Principal', 'Bioquímico', 'Virólogo', 'Genetista', 'Toxicólogo', 'Especialista en Anomalías', 'Técnico de Laboratorio', 'Analista de Muestras'],
  'Personal Médico': ['Psiquiatra', 'Psicólogo Clínico', 'Neurocirujano', 'Médico de Emergencias', 'Enfermero', 'Paramédico', 'Patólogo', 'Farmacéutico'],
  'Seguridad': ['Comandante de Seguridad', 'Capitán de Contención', 'Guardia de Contención', 'Equipo Antimotines', 'Fuerzas de Respuesta Rápida', 'Francotirador', 'Operador Táctico', 'Vigilante'],
  'Ingeniería y Soporte': ['Ingeniero Biomédico', 'Ingeniero Eléctrico', 'Técnico de Mantenimiento', 'Operador de Sistemas', 'Especialista en Comunicaciones', 'Mecánico', 'Logístico'],
  'Pacientes': ['Paciente Nivel I (Estable)', 'Paciente Nivel II (Inestable)', 'Paciente Nivel III (Violento)', 'Paciente Experimental', 'Sujeto de Pruebas', 'Portador', 'Paciente Aislado'],
  'Infectados y Anomalías': ['Infectado Reciente', 'Mutante', 'Aberración Biológica', 'Híbrido', 'Portador Alfa', 'Sujeto Chaos', 'Entidad Contenida', 'Prototipo Fallido'],
  'Personal Especial': ['Agente de Bioseguridad', 'Especialista NBQ (Nuclear, Biológico y Químico)', 'Oficial de Evacuación', 'Operador de Cuarentena', 'Recuperador de Muestras', 'Explorador Externo']
};

function getRandomRole() {
  const categories = Object.values(allRoles);
  const randomCategory = categories[Math.floor(Math.random() * categories.length)];
  return randomCategory[Math.floor(Math.random() * randomCategory.length)];
}

function showMessage(text, type){
  msg.className = 'full';
  msg.classList.remove('hidden');
  msg.classList.remove('success','error');
  msg.classList.add(type?type:'');
  msg.innerText = text;
}

form.addEventListener('submit', async (e)=>{
  e.preventDefault();
  msg.className = 'full hidden';
  whatsappWrap.innerHTML = '';
  whatsappWrap.classList.add('hidden');

  const fd = new FormData(form);
  const age = parseInt(fd.get('userAge'),10);
  if (isNaN(age) || age < 13 || age > 19){
    showMessage('No será aceptado por límite de edad', 'error');
    return;
  }

  try{
    const res = await fetch(`${API_BASE}/api/submit`, { method:'POST', body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error');
    
    const assignedRole = data.assignedRole || getRandomRole();
    const successMsg = `Solicitud aceptada. Tu rol asignado es: <strong style="color: var(--accent); font-size: 16px;">${assignedRole}</strong>`;
    
    msg.className = 'full success';
    msg.classList.remove('hidden');
    msg.innerHTML = successMsg;

    // show WhatsApp button
    const a = document.createElement('a');
    a.className = 'whatsapp';
    a.href = 'https://chat.whatsapp.com/LmuBg0llY5m7MFWC3P84HX';
    a.target = '_blank';
    a.innerText = 'Unirme al grupo de WhatsApp';
    whatsappWrap.classList.remove('hidden');
    whatsappWrap.appendChild(a);
    a.classList.add('fade-in');

    const viewOccupiedBtn = document.createElement('button');
    viewOccupiedBtn.type = 'button';
    viewOccupiedBtn.className = 'btn';
    viewOccupiedBtn.style.marginTop = '12px';
    viewOccupiedBtn.innerText = 'Ver Roles Ocupados';
    viewOccupiedBtn.addEventListener('click', () => {
      window.location.href = 'occupied.html';
    });
    whatsappWrap.appendChild(viewOccupiedBtn);

    const contactLink = document.createElement('a');
    contactLink.href = 'https://wa.me/message/ZKZYGAYCYPDJL1';
    contactLink.target = '_blank';
    contactLink.style.display = 'inline-flex';
    contactLink.style.alignItems = 'center';
    contactLink.style.gap = '8px';
    contactLink.style.marginTop = '16px';
    contactLink.style.padding = '10px 16px';
    contactLink.style.background = 'linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%)';
    contactLink.style.color = '#fff';
    contactLink.style.borderRadius = '999px';
    contactLink.style.textDecoration = 'none';
    contactLink.style.fontWeight = '600';
    contactLink.style.fontSize = '14px';
    contactLink.style.transition = 'transform .12s ease';
    contactLink.innerText = '📱 Para más información, contactanos';
    whatsappWrap.appendChild(contactLink);

    try{ a.scrollIntoView({behavior:'smooth',block:'center'}); }catch(e){}
  }catch(err){
    console.error('Error al enviar formulario:', err);
    const text = (err && err.message) ? err.message : 'Error al enviar. Asegúrate de ejecutar el servidor con: npm install && npm start';
    showMessage(text, 'error');
  }
});
