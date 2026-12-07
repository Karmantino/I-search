const USUARIOS_DEMO = [
  { usuario: "24001234", correo: "24001234@utleon.edu.mx", password: "utl1234", rol: "estudiante", nombre: "Estudiante UTL" },
  { usuario: "admin", correo: "admin@utleon.edu.mx", password: "admin123", rol: "admin", nombre: "Admin UTL" },
  { usuario: "superadmin", correo: "cuentas@utleon.edu.mx", password: "cuentas123", rol: "cuentas", nombre: "Admin Cuentas" },
  { usuario: "encargado", correo: "encargado@utleon.edu.mx", password: "edificio123", rol: "encargado", nombre: "Encargado Edificio" }
];

const REPORTES_BASE = [
  {
    id: 1,
    usuario: "24001234",
    tiempo: "Hace 10 min",
    ubicacion: "Laboratorio de desarrollo web",
    tipo: "Encontré objeto",
    titulo: "Termo naranja",
    descripcion: "Encontré esto en el laboratorio de desarrollo web, ¿alguien lo reconoce?",
    puntoEntrega: "Edificio D",
    estado: "Activo"
  },
  {
    id: 2,
    usuario: "24001234",
    tiempo: "Hace 1 día",
    ubicacion: "D11",
    tipo: "Encontré objeto",
    titulo: "Llaves",
    descripcion: "Encontré estas llaves en el D11, ¿alguien logra reconocerlas?",
    puntoEntrega: "Edificio D",
    estado: "Activo"
  }
];

function obtenerReportes() {
  const data = localStorage.getItem("isearch_reportes");
  if (data) return JSON.parse(data);
  localStorage.setItem("isearch_reportes", JSON.stringify(REPORTES_BASE));
  return [...REPORTES_BASE];
}

function guardarReportes(lista) {
  localStorage.setItem("isearch_reportes", JSON.stringify(lista));
}

function obtenerUsuarios() {
  const extra = localStorage.getItem("isearch_usuarios");
  return [...USUARIOS_DEMO, ...(extra ? JSON.parse(extra) : [])];
}

function mostrarAlerta(el, msg, tipo) {
  if (!el) return;
  el.className = `alert alert-${tipo} py-2 px-3 mb-3`;
  el.textContent = msg;
  el.classList.remove("d-none");
}

document.addEventListener("DOMContentLoaded", () => {
  iniciarAuth();
  iniciarSesionYRoles();
  iniciarClima();
  iniciarFeed();
  iniciarReporte();
  iniciarContacto();
  iniciarAdminCuentas();
  iniciarEncargado();
});

function iniciarAuth() {
  const login = document.getElementById("login");
  const registro = document.getElementById("registro");
  const alerta = document.getElementById("alertaAuth");

  if (login) {
    login.addEventListener("submit", (e) => {
      e.preventDefault();
      const usuario = document.getElementById("usuario").value.trim();
      const password = document.getElementById("password").value.trim();

      if (!usuario || !password) {
        return mostrarAlerta(alerta, "Ingresa usuario y contraseña.", "danger");
      }

      const encontrado = obtenerUsuarios().find(
        (u) => (u.usuario === usuario || u.correo === usuario) && u.password === password
      );

      if (!encontrado) {
        return mostrarAlerta(alerta, "Credenciales incorrectas.", "danger");
      }

      sessionStorage.setItem("isearch_sesion", JSON.stringify(encontrado));
      const rutas = { admin: "inicioadmin.html", cuentas: "admincuentas.html", encargado: "encargado.html", estudiante: "inicio.html" };
      window.location.href = rutas[encontrado.rol] || "inicio.html";
    });
  }

  if (registro) {
    registro.addEventListener("submit", (e) => {
      e.preventDefault();
      const usuario = document.getElementById("usuario").value.trim();
      const correo = document.getElementById("correo").value.trim();
      const password = document.getElementById("password").value.trim();
      const terminos = document.getElementById("terminos").checked;

      if (!usuario || !correo || !password) return mostrarAlerta(alerta, "Completa todos los campos.", "danger");
      if (!/@utleon\.edu\.mx$/i.test(correo)) return mostrarAlerta(alerta, "Usa un correo @utleon.edu.mx.", "danger");
      if (password.length < 6) return mostrarAlerta(alerta, "Mínimo 6 caracteres en la contraseña.", "danger");
      if (!terminos) return mostrarAlerta(alerta, "Acepta los términos y condiciones.", "danger");

      const extra = JSON.parse(localStorage.getItem("isearch_usuarios") || "[]");
      extra.push({ usuario, correo, password, rol: "estudiante", nombre: usuario });
      localStorage.setItem("isearch_usuarios", JSON.stringify(extra));

      mostrarAlerta(alerta, "Cuenta creada. Redirigiendo...", "success");
      setTimeout(() => { window.location.href = "index.html"; }, 700);
    });
  }
}

function iniciarSesionYRoles() {
  const sesionRaw = sessionStorage.getItem("isearch_sesion");
  const pagina = window.location.pathname.split("/").pop() || "index.html";
  const rutas = { admin: "inicioadmin.html", cuentas: "admincuentas.html", encargado: "encargado.html", estudiante: "inicio.html" };
  const rolesPorPagina = {
    "inicio.html": "estudiante", "mis-reportes.html": "estudiante", "reportar.html": "estudiante",
    "notificaciones.html": "estudiante", "contacto.html": "estudiante",
    "inicioadmin.html": "admin", "gestionreportes.html": "admin", "notificacionesadmin.html": "admin",
    "admincuentas.html": "cuentas", "encargado.html": "encargado"
  };

  if (rolesPorPagina[pagina]) {
    if (!sesionRaw) { window.location.href = "index.html"; return; }
    const sesion = JSON.parse(sesionRaw);
    if (sesion.rol !== rolesPorPagina[pagina]) {
      window.location.href = rutas[sesion.rol] || "index.html";
      return;
    }
    const userLabel = document.querySelector(".username");
    if (userLabel && sesion.rol === "estudiante") userLabel.textContent = sesion.nombre || sesion.usuario;
  }

  const logout = document.querySelector(".logout");
  if (logout) logout.addEventListener("click", () => sessionStorage.removeItem("isearch_sesion"));
}

async function iniciarClima() {
  const caja = document.getElementById("climaCampus");
  if (!caja) return;
  try {
    const res = await fetch("https://api.open-meteo.com/v1/forecast?latitude=21.1236&longitude=-101.6822&current_weather=true");
    const data = await res.json();
    caja.textContent = `Campus UTL León: ${data.current_weather.temperature} °C | Viento: ${data.current_weather.windspeed} km/h`;
  } catch {
    caja.textContent = "Campus UTL León: Clima no disponible.";
  }
}

function iniciarFeed() {
  const cont = document.getElementById("listaReportes");
  if (!cont) return;

  const modo = cont.dataset.modo || "general";
  const buscador = document.getElementById("buscador");
  const filtros = document.querySelectorAll(".filtro-btn");
  let tipo = "Todos";

  function pintar() {
    const q = buscador ? buscador.value.trim().toLowerCase() : "";
    let lista = obtenerReportes();
    if (modo === "mis-reportes") {
      const sesion = JSON.parse(sessionStorage.getItem("isearch_sesion") || "{}");
      lista = lista.filter((r) => r.usuario === (sesion.usuario || "24001234"));
    }

    const filtrados = lista.filter((r) =>
      (tipo === "Todos" || r.tipo === tipo) &&
      (!q || r.titulo.toLowerCase().includes(q) || r.descripcion.toLowerCase().includes(q))
    );

    if (!filtrados.length) {
      cont.innerHTML = `<div class="alert alert-light text-center border">Sin reportes.</div>`;
      return;
    }

    cont.innerHTML = filtrados.map((r) => {
      const badge = r.estado === "Entregado" ? "badge-entregado" : (r.tipo === "Perdí objeto" ? "badge-perdido" : "badge-encontrado");
      const acciones = (modo === "mis-reportes" || modo === "admin")
        ? `<div class="card-actions">
             <button type="button" class="btn-sm btn-entregado" data-accion="entregado" data-id="${r.id}">Entregado</button>
             <button type="button" class="btn-sm btn-borrar" data-accion="eliminar" data-id="${r.id}">Eliminar</button>
           </div>`
        : "";
      return `
        <article class="card">
          <div class="card-head flex-wrap">
            <span class="card-user">${r.usuario}</span>
            <span>• ${r.tiempo}</span>
            <span class="badge-tipo ${badge}">${r.estado === "Entregado" ? "Entregado" : r.tipo}</span>
          </div>
          <p class="card-desc"><strong>${r.titulo}</strong> (${r.ubicacion}): ${r.descripcion}</p>
          ${acciones}
        </article>`;
    }).join("");

    cont.querySelectorAll("[data-accion]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.id);
        const accion = btn.dataset.accion;
        const ejecutar = () => {
          const nuevos = accion === "eliminar"
            ? obtenerReportes().filter((r) => r.id !== id)
            : obtenerReportes().map((r) => (r.id === id ? { ...r, estado: "Entregado" } : r));
          guardarReportes(nuevos);
          pintar();
        };

        const modalEl = document.getElementById("modalConfirmar");
        if (!modalEl || typeof bootstrap === "undefined") return ejecutar();
        document.getElementById("modalConfirmarTexto").textContent =
          accion === "eliminar" ? "¿Eliminar este reporte?" : "¿Marcar como entregado?";
        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        document.getElementById("btnConfirmarAccion").onclick = () => { ejecutar(); modal.hide(); };
        modal.show();
      });
    });
  }

  if (buscador) buscador.addEventListener("input", pintar);
  filtros.forEach((b) => b.addEventListener("click", () => {
    filtros.forEach((x) => x.classList.remove("activo"));
    b.classList.add("activo");
    tipo = b.dataset.tipo;
    pintar();
  }));
  pintar();
}

function iniciarReporte() {
  const form = document.getElementById("reporte");
  if (!form) return;

  let tipo = "Perdí objeto";
  const botones = form.querySelectorAll(".btn-tipo");
  botones.forEach((b) => b.addEventListener("click", () => {
    botones.forEach((x) => x.classList.add("inactivo"));
    b.classList.remove("inactivo");
    tipo = b.textContent.trim();
  }));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const titulo = document.getElementById("titulo").value.trim();
    const ubicacion = document.getElementById("ubicacion").value.trim();
    const descripcion = document.getElementById("descripcion").value.trim();
    const entrega = document.getElementById("entrega").value.trim();

    if (!titulo || !ubicacion || !descripcion || !entrega) {
      return mostrarAlerta(document.getElementById("alertaReporte"), "Completa los campos obligatorios.", "danger");
    }

    const sesion = JSON.parse(sessionStorage.getItem("isearch_sesion") || "{}");
    const lista = obtenerReportes();
    lista.unshift({
      id: Date.now(),
      usuario: sesion.usuario || "24001234",
      tiempo: "Justo ahora",
      ubicacion,
      tipo,
      titulo,
      descripcion,
      puntoEntrega: entrega,
      estado: "Activo"
    });
    guardarReportes(lista);
    window.location.href = "inicio.html";
  });
}

function iniciarContacto() {
  const modalEl = document.getElementById("modalContacto");
  if (!modalEl) return;

  document.querySelectorAll("[data-edificio]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("modalContactoTitulo").textContent = `Edificio ${btn.dataset.edificio}`;
      document.getElementById("modalContactoCuerpo").textContent = "Módulo de atención y entrega de objetos perdidos UTL.";
      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    });
  });
}

function iniciarAdminCuentas() {
  const listaEl = document.getElementById("listaCuentas");
  const form = document.getElementById("formCuenta");
  if (!listaEl || !form) return;

  function pintar() {
    listaEl.innerHTML = obtenerUsuarios().map((u, i) => `
      <article class="card">
        <div class="card-head flex-wrap justify-content-between">
          <div><span class="card-user">${u.usuario}</span> <span class="ms-2">${u.correo}</span> <span class="badge bg-primary ms-2">${u.rol}</span></div>
          ${i < USUARIOS_DEMO.length ? '<span class="badge bg-secondary">Demo</span>' : `<button type="button" class="btn-sm btn-borrar" data-del="${u.usuario}">Eliminar</button>`}
        </div>
      </article>`).join("");

    listaEl.querySelectorAll("[data-del]").forEach((b) => {
      b.addEventListener("click", () => {
        const extra = JSON.parse(localStorage.getItem("isearch_usuarios") || "[]");
        localStorage.setItem("isearch_usuarios", JSON.stringify(extra.filter((u) => u.usuario !== b.dataset.del)));
        pintar();
      });
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const usuario = document.getElementById("nuevoUsuario").value.trim();
    const correo = document.getElementById("nuevoCorreo").value.trim();
    const password = document.getElementById("nuevoPassword").value.trim();
    const rol = document.getElementById("nuevoRol").value;
    if (!usuario || !correo || !password) return;

    const extra = JSON.parse(localStorage.getItem("isearch_usuarios") || "[]");
    extra.push({ usuario, correo, password, rol, nombre: usuario });
    localStorage.setItem("isearch_usuarios", JSON.stringify(extra));
    form.reset();
    pintar();
  });

  pintar();
}

function iniciarEncargado() {
  const cont = document.getElementById("listaResguardo");
  if (!cont) return;

  const buscador = document.getElementById("buscadorEncargado");
  function pintar() {
    const q = buscador ? buscador.value.trim().toLowerCase() : "";
    const lista = obtenerReportes().filter((r) => !q || r.titulo.toLowerCase().includes(q) || r.puntoEntrega.toLowerCase().includes(q));
    cont.innerHTML = lista.map((r) => `
      <article class="card">
        <div class="card-head flex-wrap">
          <span class="card-user">${r.titulo}</span>
          <span>• ${r.ubicacion}</span>
          <span class="badge-tipo ${r.estado === "Entregado" ? "badge-entregado" : "badge-encontrado"}">${r.estado}</span>
        </div>
        <p class="card-desc">Entrega: ${r.puntoEntrega}</p>
        ${r.estado === "Entregado" ? "" : `<div class="card-actions"><button type="button" class="btn-sm btn-entregado" data-ent="${r.id}">Registrar entrega</button></div>`}
      </article>`).join("");

    cont.querySelectorAll("[data-ent]").forEach((b) => {
      b.addEventListener("click", () => {
        guardarReportes(obtenerReportes().map((r) => (r.id === Number(b.dataset.ent) ? { ...r, estado: "Entregado" } : r)));
        pintar();
      });
    });
  }

  if (buscador) buscador.addEventListener("input", pintar);
  pintar();
}
