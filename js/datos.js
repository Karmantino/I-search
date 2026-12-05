// Datos simulados para el prototipo i-Search UTL (sin backend)

const USUARIOS_DEMO = [
  {
    usuario: "24001234",
    correo: "24001234@utleon.edu.mx",
    password: "utl1234",
    rol: "estudiante",
    nombre: "Estudiante UTL"
  },
  {
    usuario: "admin",
    correo: "admin@utleon.edu.mx",
    password: "admin123",
    rol: "admin",
    nombre: "Admin UTL"
  }
];

const REPORTES_INICIALES = [
  {
    id: 1,
    usuario: "24001234",
    tiempo: "Hace 10 min",
    ubicacion: "Edificio D - Lab. Web",
    tipo: "Encontré objeto",
    categoria: "accesorios",
    titulo: "Termo naranja",
    descripcion: "Encontré este termo naranja en el laboratorio de desarrollo web, ¿alguien lo reconoce?",
    puntoEntrega: "Prefectura Edificio D",
    estado: "Activo",
    cerca: true
  },
  {
    id: 2,
    usuario: "24001234",
    tiempo: "Hace 1 día",
    ubicacion: "Edificio D - Aula D11",
    tipo: "Encontré objeto",
    categoria: "accesorios",
    titulo: "Llaves con llavero azul",
    descripcion: "Encontré estas llaves en el salón D11 al terminar la clase, ¿alguien logra reconocerlas?",
    puntoEntrega: "Edificio D planta baja",
    estado: "Activo",
    cerca: true
  },
  {
    id: 3,
    usuario: "24005678",
    tiempo: "Hace 2 horas",
    ubicacion: "Edificio A - Biblioteca",
    tipo: "Perdí objeto",
    categoria: "credenciales",
    titulo: "Credencial UTL",
    descripcion: "Se me extravió mi credencial institucional cerca de las mesas de estudio en biblioteca.",
    puntoEntrega: "Módulo de Servicios Escolares",
    estado: "Activo",
    cerca: false
  },
  {
    id: 4,
    usuario: "24009012",
    tiempo: "Hace 3 horas",
    ubicacion: "Cafetería Central",
    tipo: "Encontré objeto",
    categoria: "electronicos",
    titulo: "Audífonos inalámbricos negros",
    descripcion: "Se quedaron cargando junto a las mesas de cafetería. Se entregan verificando el dispositivo.",
    puntoEntrega: "Módulo CVD",
    estado: "Activo",
    cerca: true
  }
];

const CONTACTOS_EDIFICIOS = {
  A: { nombre: "Edificio A", encargado: "Lic. Laura Méndez", horario: "07:00 - 20:00", correo: "edificio.a@utleon.edu.mx" },
  B: { nombre: "Edificio B", encargado: "Ing. Carlos Ríos", horario: "07:00 - 20:00", correo: "edificio.b@utleon.edu.mx" },
  C: { nombre: "Edificio C", encargado: "Mtra. Sofía Herrera", horario: "07:00 - 20:00", correo: "edificio.c@utleon.edu.mx" },
  D: { nombre: "Edificio D", encargado: "Ing. Marco Ramírez", horario: "07:00 - 21:00", correo: "edificio.d@utleon.edu.mx" },
  E: { nombre: "Edificio E", encargado: "Lic. Patricia Vega", horario: "08:00 - 19:00", correo: "edificio.e@utleon.edu.mx" },
  F: { nombre: "Edificio F", encargado: "Ing. Jorge Morales", horario: "08:00 - 19:00", correo: "edificio.f@utleon.edu.mx" },
  LAP: { nombre: "Laboratorio Pesado A (LAP)", encargado: "Ing. Luis Torres", horario: "07:00 - 20:00", correo: "lap@utleon.edu.mx" },
  LBP: { nombre: "Laboratorio Pesado B (LBP)", encargado: "Ing. Diana Cruz", horario: "07:00 - 20:00", correo: "lbp@utleon.edu.mx" },
  LCP: { nombre: "Laboratorio Pesado C (LCP)", encargado: "Ing. Raúl Ortiz", horario: "07:00 - 20:00", correo: "lcp@utleon.edu.mx" },
  CVD: { nombre: "Centro de Vinculación y Desarrollo (CVD)", encargado: "Servicios Escolares UTL", horario: "08:00 - 18:00", correo: "escolares@utleon.edu.mx" }
};

/**
 * Obtiene la lista de reportes desde localStorage o carga los iniciales.
 */
function obtenerReportes() {
  const guardados = localStorage.getItem("isearch_reportes");
  if (guardados) {
    return JSON.parse(guardados);
  }
  localStorage.setItem("isearch_reportes", JSON.stringify(REPORTES_INICIALES));
  return [...REPORTES_INICIALES];
}

/**
 * Guarda la lista actualizada de reportes en localStorage.
 */
function guardarReportes(lista) {
  localStorage.setItem("isearch_reportes", JSON.stringify(lista));
}

/**
 * Obtiene los usuarios disponibles (demo + registrados en la sesión).
 */
function obtenerUsuarios() {
  const extra = localStorage.getItem("isearch_usuarios");
  const registrados = extra ? JSON.parse(extra) : [];
  return [...USUARIOS_DEMO, ...registrados];
}
