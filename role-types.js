const roleCategories = {
  'Dirección': [
    'Director del Complejo',
    'Subdirector',
    'Jefe de Investigación',
    'Jefe Médico',
    'Supervisor de Contención',
    'Administrador del Búnker'
  ],
  'Científicos': [
    'Investigador Principal',
    'Bioquímico',
    'Virólogo',
    'Genetista',
    'Toxicólogo',
    'Especialista en Anomalías',
    'Técnico de Laboratorio',
    'Analista de Muestras'
  ],
  'Personal Médico': [
    'Psiquiatra',
    'Psicólogo Clínico',
    'Neurocirujano',
    'Médico de Emergencias',
    'Enfermero',
    'Paramédico',
    'Patólogo',
    'Farmacéutico'
  ],
  'Seguridad': [
    'Comandante de Seguridad',
    'Capitán de Contención',
    'Guardia de Contención',
    'Equipo Antimotines',
    'Fuerzas de Respuesta Rápida',
    'Francotirador',
    'Operador Táctico',
    'Vigilante'
  ],
  'Ingeniería y Soporte': [
    'Ingeniero Biomédico',
    'Ingeniero Eléctrico',
    'Técnico de Mantenimiento',
    'Operador de Sistemas',
    'Especialista en Comunicaciones',
    'Mecánico',
    'Logístico'
  ],
  'Pacientes': [
    'Paciente Nivel I (Estable)',
    'Paciente Nivel II (Inestable)',
    'Paciente Nivel III (Violento)',
    'Paciente Experimental',
    'Sujeto de Pruebas',
    'Portador',
    'Paciente Aislado'
  ],
  'Infectados y Anomalías': [
    'Infectado Reciente',
    'Mutante',
    'Aberración Biológica',
    'Híbrido',
    'Portador Alfa',
    'Sujeto Chaos',
    'Entidad Contenida',
    'Prototipo Fallido'
  ],
  'Personal Especial': [
    'Agente de Bioseguridad',
    'Especialista NBQ (Nuclear, Biológico y Químico)',
    'Oficial de Evacuación',
    'Operador de Cuarentena',
    'Recuperador de Muestras',
    'Explorador Externo'
  ]
};

function renderRoleTypes() {
  const container = document.getElementById('roleTypesContainer');
  container.innerHTML = '';
  
  Object.entries(roleCategories).forEach(([category, roles]) => {
    const categoryCard = document.createElement('div');
    categoryCard.className = 'card role-category';
    
    const categoryHeader = document.createElement('div');
    categoryHeader.style.display = 'flex';
    categoryHeader.style.alignItems = 'center';
    categoryHeader.style.justifyContent = 'space-between';
    categoryHeader.style.marginBottom = '12px';
    categoryHeader.style.cursor = 'pointer';
    
    const categoryTitle = document.createElement('strong');
    categoryTitle.textContent = category;
    
    const toggleIcon = document.createElement('span');
    toggleIcon.textContent = '▼';
    toggleIcon.style.fontSize = '12px';
    toggleIcon.style.color = 'var(--muted)';
    
    categoryHeader.appendChild(categoryTitle);
    categoryHeader.appendChild(toggleIcon);
    
    const rolesList = document.createElement('div');
    rolesList.className = 'roles-list';
    rolesList.style.display = 'none';
    rolesList.style.display = 'grid';
    rolesList.style.gridTemplateColumns = 'repeat(auto-fit, minmax(220px, 1fr))';
    rolesList.style.gap = '10px';
    rolesList.style.marginTop = '12px';
    rolesList.style.paddingTop = '12px';
    rolesList.style.borderTop = '1px solid var(--border)';
    
    roles.forEach(role => {
      const roleItem = document.createElement('div');
      roleItem.className = 'role-item';
      roleItem.style.padding = '10px 12px';
      roleItem.style.backgroundColor = 'var(--bg)';
      roleItem.style.borderRadius = '8px';
      roleItem.style.fontSize = '13px';
      roleItem.style.cursor = 'pointer';
      roleItem.style.transition = 'all .2s ease';
      roleItem.textContent = role;
      
      roleItem.addEventListener('mouseenter', () => {
        roleItem.style.backgroundColor = 'var(--accent)';
        roleItem.style.color = '#fff';
        roleItem.style.transform = 'translateX(4px)';
      });
      
      roleItem.addEventListener('mouseleave', () => {
        roleItem.style.backgroundColor = 'var(--bg)';
        roleItem.style.color = 'var(--text)';
        roleItem.style.transform = 'translateX(0)';
      });
      
      rolesList.appendChild(roleItem);
    });
    
    let isOpen = false;
    categoryHeader.addEventListener('click', () => {
      isOpen = !isOpen;
      rolesList.style.display = isOpen ? 'grid' : 'none';
      toggleIcon.style.transform = isOpen ? 'rotate(180deg)' : 'rotate(0deg)';
      toggleIcon.style.transition = 'transform .2s ease';
    });
    
    categoryCard.appendChild(categoryHeader);
    categoryCard.appendChild(rolesList);
    container.appendChild(categoryCard);
  });
}

document.getElementById('backButton').addEventListener('click', () => {
  window.location.href = 'index.html';
});

renderRoleTypes();
