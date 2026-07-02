const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, unique + ext);
  }
});
const upload = multer({ storage });

function readJSON(name) {
  const p = path.join(DATA_DIR, name);
  if (!fs.existsSync(p)) return [];
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return []; }
}
function writeJSON(name, data) {
  const p = path.join(DATA_DIR, name);
  fs.writeFileSync(p, JSON.stringify(data, null, 2), 'utf8');
}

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

app.use('/', express.static(__dirname));

app.get('/api/occupied', (req, res) => {
  res.json(readJSON('occupied.json'));
});

app.get('/api/searched', (req, res) => {
  res.json(readJSON('searched.json'));
});

app.post('/api/submit', upload.single('characterImage'), (req, res) => {
  const { roleName, version, charAge, roleSought, roleVersion, userAge, userPhone } = req.body;
  const age = parseInt(userAge, 10);
  if (isNaN(age) || age < 13 || age > 19) {
    return res.status(400).json({ ok: false, message: 'No será aceptado por límite de edad' });
  }

  // require an image for the character
  if (!req.file) {
    return res.status(400).json({ ok: false, message: 'Imagen requerida para identificar al personaje' });
  }

  const imagePath = path.join('uploads', path.basename(req.file.filename));
  const occupied = readJSON('occupied.json');
  const assignedRole = getRandomRole();
  occupied.unshift({
    id: Date.now() + Math.round(Math.random() * 1000),
    name: roleName || '',
    version: version || '',
    assignedRole: assignedRole,
    image: imagePath,
    userAge: age,
    userPhone: userPhone || '',
    createdAt: new Date().toISOString()
  });
  writeJSON('occupied.json', occupied);
  console.log('✓ Personaje guardado en occupied.json:', roleName);

  const searched = readJSON('searched.json');
  if (roleSought && roleSought.trim()) {
    searched.unshift({
      id: Date.now() + Math.round(Math.random() * 1000),
      roleName: roleName || '',
      version: version || '',
      roleSought: roleSought || '',
      roleVersion: roleVersion || '',
      searchedBy: roleName || '',
      assignedRole: assignedRole,
      charAge: charAge || '',
      userAge: age,
      userPhone: userPhone || '',
      image: imagePath,
      createdAt: new Date().toISOString()
    });
    writeJSON('searched.json', searched);
    console.log('✓ Rol buscado guardado en searched.json:', roleSought);
  }

  res.json({ ok: true, message: 'Solicitud aceptada. Tu personaje se registró automáticamente en roles ocupados.', assignedRole: assignedRole });
});

// Admin: add occupied role (image should be uploaded)
const ADMIN_PASSWORD = 'bolitayzonza';

function checkAuth(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (token !== ADMIN_PASSWORD) {
    return res.status(401).json({ ok: false, message: 'No autorizado' });
  }
  next();
}

app.post('/api/admin/add-occupied', checkAuth, upload.single('image'), (req, res) => {
  const { name, version } = req.body;
  if (!req.file) return res.status(400).json({ ok: false, message: 'Imagen requerida' });
  const occupied = readJSON('occupied.json');
  const entry = {
    id: Date.now(),
    name: name || '',
    version: version || '',
    image: path.join('uploads', path.basename(req.file.filename)),
    createdAt: new Date().toISOString()
  };
  occupied.unshift(entry);
  writeJSON('occupied.json', occupied);
  res.json({ ok: true, entry });
});

// Admin: delete occupied by id
app.delete('/api/admin/occupied/:id', checkAuth, (req, res) => {
  const id = Number(req.params.id);
  let occupied = readJSON('occupied.json');
  const idx = occupied.findIndex(x => Number(x.id) === id);
  if (idx === -1) return res.status(404).json({ ok: false, message: 'No encontrado' });
  const [removed] = occupied.splice(idx,1);
  writeJSON('occupied.json', occupied);
  // try remove image file
  try{
    if (removed && removed.image){
      const imgPath = path.join(__dirname, removed.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }
  }catch(e){ console.error('Error al borrar imagen:', e); }
  res.json({ ok: true });
});

// Admin: delete searched entry by id
app.delete('/api/admin/searched/:id', checkAuth, (req, res) => {
  const id = Number(req.params.id);
  let searched = readJSON('searched.json');
  const idx = searched.findIndex(x => Number(x.id) === id);
  if (idx === -1) return res.status(404).json({ ok: false, message: 'No encontrado' });
  searched.splice(idx,1);
  writeJSON('searched.json', searched);
  res.json({ ok: true });
});

app.get('/api/health', (req,res)=> res.json({ok:true, ts: Date.now()}));

app.get('/api/debug-occupied', (req, res) => {
  const occupied = readJSON('occupied.json');
  res.json({ count: occupied.length, data: occupied });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n✅ Servidor ejecutándose en http://localhost:${PORT}`);
  console.log(`📁 Directorio de datos: ${DATA_DIR}`);
  console.log(`📁 Directorio de uploads: ${UPLOADS_DIR}\n`);
});
