# I-Search - Prototipo Web (UTL)

Proposito:
El proyecto tiene el fin de crear una herramienta mas cercana y optimizada a los estudiantes de la Universidad Tecnologica de Leon para que estos puedan realizar reportes acerca de algun objeto que hayan extraviado o encontrado. Quedando claro dentro de los terminos y condiciones que las personas se comprometen a ser honestas y amables con sus respuestas.

Integrantes y roles (Equipo Decadencia):

- Aguilera Martinez Karol David (Programacion / Coordinador y Front-End de acceso):
  Organizacion del repositorio en GitHub, vistas de acceso (index.html, registro.html, terminos.html) y desarrollo de la logica en JavaScript (js/datos.js, js/validaciones.js, js/main.js).

- Anguiano Guerra Miguel Angeluz (Maquetacion y diseno / Disenador UX/UI):
  Definicion de paleta institucional, tipografia, estilos en css/style.css y maquetacion de las vistas principales (inicio.html, reportar.html, mis-reportes.html).

- Ruano Ramos Alberto Ioannis (Maquetacion y diseno / Front-End de modulos):
  Maquetacion de modulos de soporte y panel administrador (notificaciones.html, contacto.html, inicioadmin.html, gestionreportes.html, notificacionesadmin.html) e integracion responsiva con Bootstrap 5.

- Navarro Valle Arlene Yareli (Documentacion / QA responsivo):
  Pruebas de responsividad en movil, tablet y escritorio, revision de navegacion y enlaces, redaccion del README y matriz de trazabilidad.

Tecnologias:
- HTML5
- CSS3
- Bootstrap 5
- JavaScript

Instrucciones de ejecucion:
1. Descargar o clonar el repositorio.
2. Abrir el archivo index.html en un navegador web. No requiere servidor ni base de datos.

Credenciales de demostracion:
- Estudiante: Usuario 24001234, Contrasena utl1234
- Administrador: Usuario admin, Contrasena admin123

API JSON consumida:
- Nombre: Open-Meteo (Clima actual en Campus UTL Leon)
- URL: https://api.open-meteo.com/v1/forecast?latitude=21.1236&longitude=-101.6822&current_weather=true
- Funcionalidad: Consulta mediante fetch() en js/main.js los datos en formato JSON de temperatura y velocidad del viento en Leon, Gto. para mostrarlos en inicio.html e inicioadmin.html.

Sesiones, persistencia y roles:
- sessionStorage: Guarda la sesion activa (isearch_sesion) y restringe el acceso segun el rol (estudiante o admin) en js/main.js.
- localStorage: Persiste los reportes creados y usuarios registrados en js/datos.js.

Matriz de trazabilidad:
- RF-01 Registro -> registro.html: Formulario con validacion de campos, correo institucional y terminos en js/validaciones.js.
- RF-02 Inicio de sesion -> index.html: Login simulado con redireccion a inicio.html o inicioadmin.html desde js/validaciones.js.
- RF-03 y RF-04 Reportar -> reportar.html: Selector de tipo, formulario y guardado simulado en js/main.js.
- RF-06 y RF-07 Catalogo -> inicio.html, inicioadmin.html: Tarjetas dinamicas, filtros por tipo y buscador en tiempo real en js/main.js.
- RF-08 Gestion -> mis-reportes.html, gestionreportes.html: Botones de accion y modal de confirmacion Bootstrap.
- Contacto por edificio -> contacto.html: Botones por edificio y modal con datos del encargado.
- RNF-02 Responsividad -> Todas las vistas: Menu colapsable en movil, imagenes fluidas y media queries en css/style.css.

Declaracion de uso de IA:
Se utilizo un poco de apoyo de inteligencia artificial para resolver dudas puntuales de sintaxis y revisar detalles del diseno responsivo.
