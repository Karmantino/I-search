// Validación de formularios y autenticación simulada en el cliente

/**
 * Muestra un mensaje de alerta Bootstrap dentro del contenedor indicado.
 * @param {HTMLElement} contenedor - Elemento donde se muestra la alerta
 * @param {string} mensaje - Texto a mostrar
 * @param {string} tipo - Tipo de alerta Bootstrap ('danger' o 'success')
 */
function mostrarAlerta(contenedor, mensaje, tipo) {
  if (!contenedor) return;
  contenedor.className = `alert alert-${tipo} py-2 px-3 mb-3`;
  contenedor.textContent = mensaje;
  contenedor.classList.remove("d-none");
}

/**
 * Oculta el contenedor de alertas.
 */
function ocultarAlerta(contenedor) {
  if (!contenedor) return;
  contenedor.classList.add("d-none");
}

/**
 * Valida que el correo pertenezca al dominio institucional @utleon.edu.mx.
 */
function validarCorreoUTL(correo) {
  return /^[^\s@]+@utleon\.edu\.mx$/i.test(correo.trim());
}

document.addEventListener("DOMContentLoaded", () => {
  const formLogin = document.getElementById("login");
  const formRegistro = document.getElementById("registro");
  const alerta = document.getElementById("alertaAuth");

  if (formLogin) {
    formLogin.addEventListener("submit", (e) => {
      e.preventDefault();
      ocultarAlerta(alerta);

      const usuario = document.getElementById("usuario").value.trim();
      const password = document.getElementById("password").value.trim();

      if (!usuario || !password) {
        mostrarAlerta(alerta, "Ingresa tu usuario/matrícula y contraseña.", "danger");
        return;
      }

      const lista = obtenerUsuarios();
      const encontrado = lista.find(
        (u) => (u.usuario === usuario || u.correo === usuario) && u.password === password
      );

      if (!encontrado) {
        mostrarAlerta(alerta, "Credenciales incorrectas. Usa 24001234 / utl1234 o admin / admin123.", "danger");
        return;
      }

      sessionStorage.setItem("isearch_sesion", JSON.stringify(encontrado));
      mostrarAlerta(alerta, "Acceso correcto. Redirigiendo...", "success");

      setTimeout(() => {
        window.location.href = encontrado.rol === "admin" ? "inicioadmin.html" : "inicio.html";
      }, 600);
    });
  }

  if (formRegistro) {
    formRegistro.addEventListener("submit", (e) => {
      e.preventDefault();
      ocultarAlerta(alerta);

      const usuario = document.getElementById("usuario").value.trim();
      const correo = document.getElementById("correo").value.trim();
      const password = document.getElementById("password").value.trim();
      const terminos = document.getElementById("terminos").checked;

      if (!usuario || !correo || !password) {
        mostrarAlerta(alerta, "Todos los campos son obligatorios.", "danger");
        return;
      }

      if (!validarCorreoUTL(correo)) {
        mostrarAlerta(alerta, "El correo debe terminar en @utleon.edu.mx.", "danger");
        return;
      }

      if (password.length < 6) {
        mostrarAlerta(alerta, "La contraseña debe tener al menos 6 caracteres.", "danger");
        return;
      }

      if (!terminos) {
        mostrarAlerta(alerta, "Debes aceptar los términos y condiciones.", "danger");
        return;
      }

      const extra = localStorage.getItem("isearch_usuarios");
      const registrados = extra ? JSON.parse(extra) : [];
      registrados.push({
        usuario,
        correo,
        password,
        rol: "estudiante",
        nombre: usuario
      });
      localStorage.setItem("isearch_usuarios", JSON.stringify(registrados));

      mostrarAlerta(alerta, "Cuenta creada correctamente. Redirigiendo al inicio de sesión...", "success");
      setTimeout(() => {
        window.location.href = "index.html";
      }, 900);
    });
  }
});
