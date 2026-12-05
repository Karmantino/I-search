// Lógica de interfaz, renderizado dinámico, filtros y componentes interactivos

document.addEventListener("DOMContentLoaded", () => {
  configurarSesion();
  configurarClimaAPI();
  configurarFeed();
  configurarFormularioReporte();
  configurarContacto();
});

/**
 * Controla la sesión con sessionStorage, valida el rol por vista y gestiona el cierre de sesión.
 */
function configurarSesion() {
  const sesionRaw = sessionStorage.getItem("isearch_sesion");
  const pagina = window.location.pathname.split("/").pop() || "index.html";
  const paginasAdmin = ["inicioadmin.html", "gestionreportes.html", "notificacionesadmin.html"];
  const paginasUsuario = ["inicio.html", "mis-reportes.html", "reportar.html", "notificaciones.html", "contacto.html"];

  if (!sesionRaw) {
    if (paginasAdmin.includes(pagina) || paginasUsuario.includes(pagina)) {
      window.location.href = "index.html";
      return;
    }
  } else {
    const sesion = JSON.parse(sesionRaw);
    if (paginasAdmin.includes(pagina) && sesion.rol !== "admin") {
      window.location.href = "inicio.html";
      return;
    }
    if (paginasUsuario.includes(pagina) && sesion.rol === "admin") {
      window.location.href = "inicioadmin.html";
      return;
    }

    const userLabel = document.querySelector(".username");
    if (userLabel && sesion.rol !== "admin") {
      userLabel.textContent = sesion.nombre || sesion.usuario;
    }
  }

  const btnLogout = document.querySelector(".logout");
  if (btnLogout) {
    btnLogout.addEventListener("click", () => {
      sessionStorage.removeItem("isearch_sesion");
    });
  }
}

/**
 * Consume la API JSON pública de Open-Meteo para mostrar el clima actual en León, Gto. (UTL).
 */
async function configurarClimaAPI() {
  const cajaClima = document.getElementById("climaCampus");
  if (!cajaClima) return;

  const url = "https://api.open-meteo.com/v1/forecast?latitude=21.1236&longitude=-101.6822&current_weather=true";

  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok) throw new Error("Error al consultar la API");
    const datos = await respuesta.json();
    const clima = datos.current_weather;

    cajaClima.textContent = `Campus UTL León: ${clima.temperature} °C | Viento: ${clima.windspeed} km/h`;
  } catch (error) {
    cajaClima.textContent = "Campus UTL León: Clima no disponible sin conexión.";
  }
}

/**
 * Renderiza tarjetas de reportes y conecta el buscador y filtros por tipo.
 */
function configurarFeed() {
  const contenedor = document.getElementById("listaReportes");
  if (!contenedor) return;

  const modo = contenedor.dataset.modo || "general";
  const buscador = document.getElementById("buscador");
  const filtros = document.querySelectorAll(".filtro-btn");
  let tipoActual = "Todos";

  function pintar() {
    const texto = buscador ? buscador.value.trim().toLowerCase() : "";
    let reportes = obtenerReportes();

    if (modo === "mis-reportes") {
      const sesionRaw = sessionStorage.getItem("isearch_sesion");
      const usuarioActivo = sesionRaw ? JSON.parse(sesionRaw).usuario : "24001234";
      reportes = reportes.filter((r) => r.usuario === usuarioActivo || r.usuario === "24001234");
    }

    const filtrados = reportes.filter((r) => {
      const coincideTipo = tipoActual === "Todos" || r.tipo === tipoActual;
      const coincideTexto =
        !texto ||
        r.titulo.toLowerCase().includes(texto) ||
        r.descripcion.toLowerCase().includes(texto) ||
        r.ubicacion.toLowerCase().includes(texto);
      return coincideTipo && coincideTexto;
    });

    if (filtrados.length === 0) {
      contenedor.innerHTML = `<div class="alert alert-light text-center border">No se encontraron reportes que coincidan con tu búsqueda.</div>`;
      return;
    }

    contenedor.innerHTML = filtrados.map((r) => crearTarjetaHTML(r, modo)).join("");
    conectarBotonesTarjeta(pintar);
  }

  if (buscador) {
    buscador.addEventListener("input", pintar);
  }

  filtros.forEach((btn) => {
    btn.addEventListener("click", () => {
      filtros.forEach((b) => b.classList.remove("activo"));
      btn.classList.add("activo");
      tipoActual = btn.dataset.tipo;
      pintar();
    });
  });

  pintar();
}

/**
 * Construye el HTML de una tarjeta de reporte.
 */
function crearTarjetaHTML(r, modo) {
  const claseBadge =
    r.estado === "Entregado"
      ? "badge-entregado"
      : r.tipo === "Perdí objeto"
        ? "badge-perdido"
        : "badge-encontrado";

  const etiquetaEstado = r.estado === "Entregado" ? "Entregado" : r.tipo;
  const mostrarAcciones = modo === "mis-reportes" || modo === "admin";

  const accionesHTML = mostrarAcciones
    ? `
      <div class="card-actions">
        <button type="button" class="btn-sm btn-entregado" data-accion="entregado" data-id="${r.id}">
          ${modo === "admin" ? "Marcar entregado" : "Entregado"}
        </button>
        <button type="button" class="btn-sm btn-borrar" data-accion="eliminar" data-id="${r.id}">
          Eliminar
        </button>
      </div>`
    : "";

  return `
    <article class="card">
      <div class="card-head flex-wrap">
        <span class="card-user">${r.usuario}</span>
        <span>• ${r.tiempo}</span>
        <span class="badge-tipo ${claseBadge}">${etiquetaEstado}</span>
        ${r.cerca ? '<span class="badge-cerca">✦ Cerca tuyo ✦</span>' : ""}
      </div>
      <p class="card-desc"><strong>${r.titulo}</strong> (${r.ubicacion}): ${r.descripcion}</p>
      <div class="card-img-box">
        <span>Entrega: ${r.puntoEntrega}</span>
      </div>
      ${accionesHTML}
    </article>
  `;
}

/**
 * Conecta los botones de acción con el modal de confirmación de Bootstrap.
 */
function conectarBotonesTarjeta(refrescar) {
  const modalEl = document.getElementById("modalConfirmar");
  const modalTexto = document.getElementById("modalConfirmarTexto");
  const btnConfirmar = document.getElementById("btnConfirmarAccion");
  const botones = document.querySelectorAll("[data-accion]");

  botones.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const accion = btn.dataset.accion;

      if (!modalEl || typeof bootstrap === "undefined") {
        ejecutarAccionReporte(id, accion, refrescar);
        return;
      }

      modalTexto.textContent =
        accion === "eliminar"
          ? "¿Seguro que deseas eliminar este reporte del listado?"
          : "¿Confirmas que este objeto ya fue entregado/recuperado?";

      const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
      btnConfirmar.onclick = () => {
        ejecutarAccionReporte(id, accion, refrescar);
        modal.hide();
      };
      modal.show();
    });
  });
}

/**
 * Actualiza o elimina un reporte en localStorage y vuelve a pintar la vista.
 */
function ejecutarAccionReporte(id, accion, refrescar) {
  let reportes = obtenerReportes();
  if (accion === "eliminar") {
    reportes = reportes.filter((r) => r.id !== id);
  } else {
    reportes = reportes.map((r) => (r.id === id ? { ...r, estado: "Entregado" } : r));
  }
  guardarReportes(reportes);
  refrescar();
}

/**
 * Gestiona el formulario de reportar.html (selector de tipo y guardado simulado).
 */
function configurarFormularioReporte() {
  const form = document.getElementById("reporte");
  if (!form) return;

  const botonesTipo = form.querySelectorAll(".btn-tipo");
  const alerta = document.getElementById("alertaReporte");
  const inputFoto = form.querySelector(".file-input");
  const nombreFoto = document.getElementById("nombreFoto");
  let tipoSeleccionado = "Perdí objeto";

  botonesTipo.forEach((btn) => {
    btn.addEventListener("click", () => {
      botonesTipo.forEach((b) => b.classList.add("inactivo"));
      btn.classList.remove("inactivo");
      tipoSeleccionado = btn.textContent.trim();
    });
  });

  if (inputFoto && nombreFoto) {
    inputFoto.addEventListener("change", () => {
      nombreFoto.textContent = inputFoto.files.length > 0 ? inputFoto.files[0].name : "";
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const titulo = document.getElementById("titulo").value.trim();
    const categoria = document.getElementById("categoria").value;
    const ubicacion = document.getElementById("ubicacion").value.trim();
    const fecha = document.getElementById("fecha").value;
    const descripcion = document.getElementById("descripcion").value.trim();
    const entrega = document.getElementById("entrega").value.trim();

    if (!titulo || !categoria || !ubicacion || !fecha || !descripcion || !entrega) {
      if (alerta) {
        alerta.className = "alert alert-danger py-2 px-3 mb-3";
        alerta.textContent = "Completa todos los campos obligatorios del reporte.";
        alerta.classList.remove("d-none");
      }
      return;
    }

    const sesionRaw = localStorage.getItem("isearch_sesion");
    const usuarioActivo = sesionRaw ? JSON.parse(sesionRaw).usuario : "24001234";
    const reportes = obtenerReportes();

    reportes.unshift({
      id: Date.now(),
      usuario: usuarioActivo,
      tiempo: "Justo ahora",
      ubicacion,
      tipo: tipoSeleccionado,
      categoria,
      titulo,
      descripcion,
      puntoEntrega: entrega,
      estado: "Activo",
      cerca: true
    });

    guardarReportes(reportes);

    if (alerta) {
      alerta.className = "alert alert-success py-2 px-3 mb-3";
      alerta.textContent = "Reporte publicado correctamente. Redirigiendo al inicio...";
      alerta.classList.remove("d-none");
    }

    setTimeout(() => {
      window.location.href = "inicio.html";
    }, 900);
  });
}

/**
 * Muestra la información del encargado de edificio en un modal en contacto.html.
 */
function configurarContacto() {
  const botones = document.querySelectorAll("[data-edificio]");
  const modalEl = document.getElementById("modalContacto");
  if (botones.length === 0 || !modalEl) return;

  botones.forEach((btn) => {
    btn.addEventListener("click", () => {
      const clave = btn.dataset.edificio;
      const info = CONTACTOS_EDIFICIOS[clave];
      if (!info || typeof bootstrap === "undefined") return;

      document.getElementById("modalContactoTitulo").textContent = info.nombre;
      document.getElementById("modalContactoCuerpo").innerHTML = `
        <p class="mb-2"><strong>Encargado:</strong> ${info.encargado}</p>
        <p class="mb-2"><strong>Horario:</strong> ${info.horario}</p>
        <p class="mb-0"><strong>Correo:</strong> ${info.correo}</p>
      `;

      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    });
  });
}
