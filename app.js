// =========================
// CONFIGURACION GENERAL
// =========================

// Esta constante apunta al backend que ya esta corriendo en localhost:8080.
// Todas las peticiones de usuarios y productos salen de aqui.
const API_BASE_URL = "http://localhost:8080/api";

// Guardamos solo el id del usuario que inicio sesion.
// Usamos sessionStorage para que la sesion dure mientras la pestaña siga abierta.
const SESION_KEY = "sesionUsuarioId";


// =========================
// FUNCIONES PEQUENAS DE APOYO
// =========================

// Esta funcion evita repetir document.getElementById muchas veces.
function obtenerElemento(id) {
    return document.getElementById(id);
}

// Esta funcion lee un input y devuelve su texto limpio.
function obtenerTexto(id) {
    const elemento = obtenerElemento(id);
    return elemento ? elemento.value.trim() : "";
}

// Convertimos el rol para que se vea mas bonito en pantalla.
function capitalizar(texto) {
    if (!texto) return "Sin rol";
    return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();
}

// El backend maneja estado como true/false, pero en pantalla es mas claro leer Activo/Inactivo.
function formatearEstado(estado) {
    return estado ? "Activo" : "Inactivo";
}

// Formato simple de dinero para que los valores del inventario se vean ordenados.
function formatearMoneda(valor) {
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        minimumFractionDigits: 0
    }).format(Number(valor) || 0);
}

// Esta ayuda convierte cualquier valor a numero de forma segura.
function numeroSeguro(valor, porDefecto = 0) {
    const numero = Number(valor);
    return Number.isFinite(numero) ? numero : porDefecto;
}

// Revisamos si el usuario actual es admin.
function esAdmin(usuario) {
    return String(usuario?.rol || "").toLowerCase() === "admin";
}

// Guardar y leer la sesion del navegador.
function guardarSesion(idUsuario) {
    sessionStorage.setItem(SESION_KEY, String(idUsuario));
}

function obtenerSesionId() {
    return sessionStorage.getItem(SESION_KEY);
}

function limpiarSesion() {
    sessionStorage.removeItem(SESION_KEY);
}

// Un mensaje centralizado ayuda a no duplicar alerts y console.error.
function mostrarError(error, mensajeUsuario) {
    console.error(error);
    alert(mensajeUsuario);
}


// =========================
// CAPA DE CONEXION CON API
// =========================

// Esta es la funcion base para hacer peticiones fetch.
// Aqui resolvemos JSON, errores HTTP y encabezados en un solo lugar.
async function apiFetch(ruta, opciones = {}) {
    const configuracion = {
        method: opciones.method || "GET",
        headers: {
            "Content-Type": "application/json",
            ...(opciones.headers || {})
        }
    };

    // Si enviamos un objeto en body, lo convertimos a texto JSON.
    if (opciones.body !== undefined) {
        configuracion.body = typeof opciones.body === "string"
            ? opciones.body
            : JSON.stringify(opciones.body);
    }

    const respuesta = await fetch(`${API_BASE_URL}${ruta}`, configuracion);

    // Si el servidor responde con error, intentamos leer el detalle para mostrarlo.
    if (!respuesta.ok) {
        let detalle = "";

        try {
            detalle = await respuesta.text();
        } catch (errorLectura) {
            detalle = "";
        }

        throw new Error(`Error ${respuesta.status} en ${ruta}. ${detalle}`.trim());
    }

    // DELETE a veces devuelve 200 sin cuerpo o 204 sin contenido.
    if (respuesta.status === 204) {
        return null;
    }

    const tipoContenido = respuesta.headers.get("content-type") || "";

    if (tipoContenido.includes("application/json")) {
        return respuesta.json();
    }

    return respuesta.text();
}


// =========================
// FUNCIONES DE USUARIOS
// =========================

// El backend de ejemplo usa estos endpoints:
// GET    /api/usuarios
// GET    /api/usuarios/:id
// POST   /api/usuarios
// PUT    /api/usuarios/:id
// DELETE /api/usuarios/:id
function obtenerUsuarios() {
    return apiFetch("/usuarios");
}

function obtenerUsuarioPorId(id) {
    return apiFetch(`/usuarios/${id}`);
}

function crearUsuario(datosUsuario) {
    return apiFetch("/usuarios", {
        method: "POST",
        body: datosUsuario
    });
}

function actualizarUsuario(id, datosUsuario) {
    return apiFetch(`/usuarios/${id}`, {
        method: "PUT",
        body: datosUsuario
    });
}

function borrarUsuario(id) {
    return apiFetch(`/usuarios/${id}`, {
        method: "DELETE"
    });
}

// El HTML original tenia campos nombre, correo, usuario y password.
// El backend de ejemplo no trae un campo usuario, asi que usamos correo como identificador visual.
function mapearUsuarioVista(usuario) {
    return {
        id: usuario.id,
        nombre: usuario.nombre || "Sin nombre",
        correo: usuario.correo || "Sin correo",
        usuario: usuario.usuario || usuario.correo || usuario.nombre || "Sin usuario",
        rol: capitalizar(usuario.rol),
        estado: formatearEstado(usuario.estado),
        password: usuario["contraseña"] || usuario.password || "",
        edad: Number(usuario.edad) || 18
    };
}

// Esta estructura coincide con el backend que vimos en localhost:8080.
function mapearUsuarioApi(datosFormulario, usuarioBase = {}) {
    return {
        nombre: datosFormulario.nombre,
        correo: datosFormulario.correo,
        edad: Number(datosFormulario.edad ?? usuarioBase.edad ?? 18),
        rol: datosFormulario.rol || usuarioBase.rol || "usuario",
        estado: typeof datosFormulario.estado === "boolean"
            ? datosFormulario.estado
            : (typeof usuarioBase.estado === "boolean" ? usuarioBase.estado : true),
        "contraseña": datosFormulario.password || usuarioBase["contraseña"] || usuarioBase.password || ""
    };
}


// =========================
// FUNCIONES DE PRODUCTOS
// =========================

// El backend de ejemplo usa estos endpoints:
// GET    /api/productos
// GET    /api/productos/:id
// POST   /api/productos
// PUT    /api/productos/:id
// DELETE /api/productos/:id
function obtenerProductos() {
    return apiFetch("/productos");
}

function obtenerProductoPorId(id) {
    return apiFetch(`/productos/${id}`);
}

function crearProducto(datosProducto) {
    return apiFetch("/productos", {
        method: "POST",
        body: datosProducto
    });
}

function actualizarProducto(id, datosProducto) {
    return apiFetch(`/productos/${id}`, {
        method: "PUT",
        body: datosProducto
    });
}

function borrarProducto(id) {
    return apiFetch(`/productos/${id}`, {
        method: "DELETE"
    });
}

// Convertimos el formato del backend al formato que la tabla necesita.
function mapearProductoVista(producto) {
    const cantidad = numeroSeguro(producto.stock, numeroSeguro(producto.cantidad, 0));
    const valor = numeroSeguro(producto.precio, numeroSeguro(producto.valor, 0));

    return {
        id: producto.id,
        nombre: producto.nombre || "Sin nombre",
        cantidad,
        valor,
        categoria: producto.categoria || "General"
    };
}

// Convertimos el formulario al formato del backend.
function mapearProductoApi(datosFormulario, productoBase = {}) {
    const valorBase = numeroSeguro(productoBase.precio, numeroSeguro(productoBase.valor, 0));
    const cantidadBase = numeroSeguro(productoBase.stock, numeroSeguro(productoBase.cantidad, 0));

    return {
        nombre: datosFormulario.nombre,
        precio: numeroSeguro(datosFormulario.valor ?? valorBase, 0),
        stock: numeroSeguro(datosFormulario.cantidad ?? cantidadBase, 0),
        categoria: datosFormulario.categoria || productoBase.categoria || "General"
    };
}


// =========================
// REGISTRO
// =========================

async function registrar() {
    try {
        const nombre = obtenerTexto("nombre");
        const correo = obtenerTexto("correo");
        const password = obtenerTexto("password");

        // Aunque existe un input llamado usuario en el HTML, el backend de ejemplo no lo usa.
        // Lo leemos solo para validar que la estudiante vea el dato, pero se informa en consola.
        const usuarioVisual = obtenerTexto("usuario");

        if (!nombre || !correo || !password) {
            alert("Completa nombre, correo y contraseña ❌");
            return;
        }

        const usuarios = await obtenerUsuarios();
        const correoExiste = usuarios.some((usuario) => {
            return String(usuario.correo || "").toLowerCase() === correo.toLowerCase();
        });

        if (correoExiste) {
            alert("Ese correo ya existe ❌");
            return;
        }

        const nuevoUsuario = mapearUsuarioApi({
            nombre,
            correo,
            password,
            rol: "usuario",
            estado: true,
            edad: 18
        });

        // Dejamos esta pista en consola para que se entienda por que el campo usuario no viaja al backend.
        if (usuarioVisual) {
            console.log("El backend de ejemplo no tiene campo usuario. Se usa el correo como identificador visual.");
        }

        await crearUsuario(nuevoUsuario);

        alert("Registrado correctamente 💜");
        window.location.href = "login.html";
    } catch (error) {
        mostrarError(error, "No se pudo registrar el usuario ❌");
    }
}


// =========================
// LOGIN
// =========================

async function login() {
    try {
        const identificador = obtenerTexto("loginUser").toLowerCase();
        const password = obtenerTexto("loginPass");

        if (!identificador || !password) {
            alert("Escribe usuario y contraseña ❌");
            return;
        }

        // Como el backend de ejemplo no trae /auth/login, hacemos una validacion sencilla:
        // consultamos /api/usuarios y buscamos coincidencia por correo, nombre o usuario si existiera.
        const usuarios = await obtenerUsuarios();

        const usuarioEncontrado = usuarios.find((usuario) => {
            const posiblesIdentificadores = [usuario.usuario, usuario.correo, usuario.nombre]
                .filter(Boolean)
                .map((valor) => String(valor).trim().toLowerCase());

            const passwordApi = usuario["contraseña"] || usuario.password || "";

            return posiblesIdentificadores.includes(identificador) && String(passwordApi) === password;
        });

        if (!usuarioEncontrado) {
            alert("Datos incorrectos ❌");
            return;
        }

        guardarSesion(usuarioEncontrado.id);
        window.location.href = "dashboard.html";
    } catch (error) {
        mostrarError(error, "No se pudo iniciar sesión ❌");
    }
}


// =========================
// SESION
// =========================

function cerrarSesion() {
    limpiarSesion();
    window.location.href = "index.html";
}

function verificarSesion() {
    const sesionId = obtenerSesionId();

    if (!sesionId) {
        window.location.href = "login.html";
    }
}

async function getUsuarioActual() {
    const sesionId = obtenerSesionId();

    if (!sesionId) {
        return null;
    }

    try {
        return await obtenerUsuarioPorId(sesionId);
    } catch (error) {
        // Si el usuario ya no existe en el backend, limpiamos la sesion para evitar errores repetidos.
        limpiarSesion();
        return null;
    }
}


// =========================
// PERFIL
// =========================

async function cargarPerfil() {
    const tablaPerfil = obtenerElemento("perfil");

    if (!tablaPerfil) {
        return;
    }

    try {
        const usuario = await getUsuarioActual();

        if (!usuario) {
            tablaPerfil.innerHTML = "<tr><td colspan='2'>No hay sesión activa ❌</td></tr>";
            return;
        }

        const vista = mapearUsuarioVista(usuario);

        tablaPerfil.innerHTML = `
            <tr><th>Nombre</th><td>${vista.nombre}</td></tr>
            <tr><th>Correo</th><td>${vista.correo}</td></tr>
            <tr><th>Usuario</th><td>${vista.usuario}</td></tr>
            <tr><th>Contraseña</th><td>********</td></tr>
            <tr><th>Rol</th><td>${vista.rol}</td></tr>
            <tr><th>Estado</th><td>${vista.estado}</td></tr>
            <tr><th>Edad</th><td>${vista.edad}</td></tr>
        `;
    } catch (error) {
        mostrarError(error, "No se pudo cargar el perfil ❌");
    }
}


// =========================
// EDITAR PERFIL
// =========================

async function editarPerfil() {
    try {
        const usuario = await getUsuarioActual();

        if (!usuario || !esAdmin(usuario)) {
            alert("No tienes permisos ❌");
            return;
        }

        const opcion = prompt("1. Nombre\n2. Correo\n3. Contraseña");

        if (!opcion) {
            return;
        }

        const datosActualizados = {
            nombre: usuario.nombre,
            correo: usuario.correo,
            password: usuario["contraseña"] || usuario.password || "",
            edad: usuario.edad,
            rol: usuario.rol,
            estado: usuario.estado
        };

        if (opcion === "1") {
            const nuevoNombre = prompt("Nuevo nombre:", usuario.nombre || "");
            if (!nuevoNombre) return;
            datosActualizados.nombre = nuevoNombre.trim();
        }

        if (opcion === "2") {
            const nuevoCorreo = prompt("Nuevo correo:", usuario.correo || "");
            if (!nuevoCorreo) return;
            datosActualizados.correo = nuevoCorreo.trim();
        }

        if (opcion === "3") {
            const nuevaPassword = prompt("Nueva contraseña:");
            if (!nuevaPassword) return;
            datosActualizados.password = nuevaPassword.trim();
        }

        await actualizarUsuario(usuario.id, mapearUsuarioApi(datosActualizados, usuario));

        alert("Perfil actualizado 💜");
        await cargarPerfil();
    } catch (error) {
        mostrarError(error, "No se pudo editar el perfil ❌");
    }
}


// =========================
// INVENTARIO
// =========================

async function agregarProducto() {
    try {
        const nombre = obtenerTexto("producto");
        const cantidad = Number(obtenerTexto("cantidad"));
        const valor = Number(obtenerTexto("valor"));

        if (!nombre || Number.isNaN(cantidad) || Number.isNaN(valor)) {
            alert("Completa nombre, cantidad y valor ❌");
            return;
        }

        const nuevoProducto = mapearProductoApi({
            nombre,
            cantidad,
            valor,
            categoria: "General"
        });

        await crearProducto(nuevoProducto);

        obtenerElemento("producto").value = "";
        obtenerElemento("cantidad").value = "";
        obtenerElemento("valor").value = "";

        await mostrar();
        await actualizarReportes();
    } catch (error) {
        mostrarError(error, "No se pudo agregar el producto ❌");
    }
}

async function mostrar() {
    const tablaInventario = obtenerElemento("lista");

    if (!tablaInventario) {
        return;
    }

    try {
        const productos = await obtenerProductos();
        let html = "";

        productos.forEach((producto) => {
            const vista = mapearProductoVista(producto);

            const estado = vista.cantidad <= 0
                ? "<span class='agotado'>❌ Agotado</span>"
                : "<span class='disponible'>✔ Disponible</span>";

            html += `
                <tr>
                    <td>${vista.nombre}</td>
                    <td>${vista.cantidad}</td>
                    <td>${formatearMoneda(vista.valor)}</td>
                    <td>${estado}</td>
                    <td>
                        <button onclick="editarProducto(${vista.id})">✏️</button>
                        <button onclick="sumar(${vista.id})">➕</button>
                        <button onclick="restar(${vista.id})">➖</button>
                        <button onclick="eliminar(${vista.id})">🗑</button>
                    </td>
                </tr>
            `;
        });

        tablaInventario.innerHTML = html || "<tr><td colspan='5'>No hay productos ❌</td></tr>";
    } catch (error) {
        mostrarError(error, "No se pudo cargar el inventario ❌");
    }
}

async function editarProducto(id) {
    try {
        const producto = await obtenerProductoPorId(id);
        const vista = mapearProductoVista(producto);

        // Cargamos los datos en el formulario HTML de edición.
        const cardEditar = obtenerElemento("cardEditarProducto");
        const inputId = obtenerElemento("editProductoId");
        const inputNombre = obtenerElemento("editProductoNombre");
        const inputCantidad = obtenerElemento("editProductoCantidad");
        const inputValor = obtenerElemento("editProductoValor");

        if (!cardEditar || !inputId || !inputNombre || !inputCantidad || !inputValor) {
            return;
        }

        inputId.value = String(vista.id);
        inputNombre.value = vista.nombre;
        inputCantidad.value = String(vista.cantidad);
        inputValor.value = String(vista.valor);

        cardEditar.classList.remove("oculto");
        cardEditar.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
        mostrarError(error, "No se pudo editar el producto ❌");
    }
}

async function guardarEdicionProducto() {
    const inputId = obtenerElemento("editProductoId");
    const inputNombre = obtenerElemento("editProductoNombre");
    const inputCantidad = obtenerElemento("editProductoCantidad");
    const inputValor = obtenerElemento("editProductoValor");

    if (!inputId || !inputNombre || !inputCantidad || !inputValor) {
        return;
    }

    try {
        const id = inputId.value;
        const nombre = inputNombre.value.trim();
        const cantidad = numeroSeguro(inputCantidad.value, NaN);
        const valor = numeroSeguro(inputValor.value, NaN);

        if (!id || !nombre || Number.isNaN(cantidad) || Number.isNaN(valor)) {
            alert("Completa correctamente nombre, cantidad y valor ❌");
            return;
        }

        const productoOriginal = await obtenerProductoPorId(id);

        await actualizarProducto(id, mapearProductoApi({
            nombre,
            cantidad,
            valor,
            categoria: productoOriginal.categoria
        }, productoOriginal));

        cancelarEdicionProducto();
        await mostrar();
        await actualizarReportes();
    } catch (error) {
        mostrarError(error, "No se pudo guardar la edición del producto ❌");
    }
}

function cancelarEdicionProducto() {
    const cardEditar = obtenerElemento("cardEditarProducto");
    const inputId = obtenerElemento("editProductoId");
    const inputNombre = obtenerElemento("editProductoNombre");
    const inputCantidad = obtenerElemento("editProductoCantidad");
    const inputValor = obtenerElemento("editProductoValor");

    if (inputId) inputId.value = "";
    if (inputNombre) inputNombre.value = "";
    if (inputCantidad) inputCantidad.value = "";
    if (inputValor) inputValor.value = "";

    if (cardEditar) {
        cardEditar.classList.add("oculto");
    }
}

async function sumar(id) {
    try {
        const producto = await obtenerProductoPorId(id);

        await actualizarProducto(id, mapearProductoApi({
            nombre: producto.nombre,
            cantidad: Number(producto.stock) + 1,
            valor: producto.precio,
            categoria: producto.categoria
        }, producto));

        await mostrar();
        await actualizarReportes();
    } catch (error) {
        mostrarError(error, "No se pudo aumentar el stock ❌");
    }
}

async function restar(id) {
    try {
        const producto = await obtenerProductoPorId(id);
        const nuevoStock = Math.max(0, Number(producto.stock) - 1);

        await actualizarProducto(id, mapearProductoApi({
            nombre: producto.nombre,
            cantidad: nuevoStock,
            valor: producto.precio,
            categoria: producto.categoria
        }, producto));

        await mostrar();
        await actualizarReportes();
    } catch (error) {
        mostrarError(error, "No se pudo disminuir el stock ❌");
    }
}

async function eliminar(id) {
    try {
        if (!confirm("¿Eliminar producto?")) {
            return;
        }

        await borrarProducto(id);
        await mostrar();
        await actualizarReportes();
    } catch (error) {
        mostrarError(error, "No se pudo eliminar el producto ❌");
    }
}


// =========================
// USUARIOS
// =========================

async function cargarUsuarios() {
    const tablaUsuarios = obtenerElemento("listaUsuarios");

    if (!tablaUsuarios) {
        return;
    }

    try {
        const usuarios = await obtenerUsuarios();
        let html = "";

        if (usuarios.length === 0) {
            tablaUsuarios.innerHTML = "<tr><td colspan='5'>No hay usuarios ❌</td></tr>";
            return;
        }

        usuarios.forEach((usuario) => {
            const vista = mapearUsuarioVista(usuario);

            html += `
                <tr>
                    <td>${vista.nombre}</td>
                    <td>${vista.usuario}</td>
                    <td>${vista.rol}</td>
                    <td>${vista.estado}</td>
                    <td>
                        <button onclick="editarUsuario(${vista.id})">✏️</button>
                        <button onclick="eliminarUsuario(${vista.id})">🗑</button>
                    </td>
                </tr>
            `;
        });

        tablaUsuarios.innerHTML = html;
    } catch (error) {
        mostrarError(error, "No se pudo cargar la lista de usuarios ❌");
    }
}

// Crear usuario desde la pagina usuarios.html (formulario simple).
async function crearUsuarioDesdePagina() {
    const inputNombre = obtenerElemento("uNombre");
    const inputCorreo = obtenerElemento("uCorreo");
    const inputPassword = obtenerElemento("uPassword");
    const inputEdad = obtenerElemento("uEdad");
    const inputRol = obtenerElemento("uRol");
    const inputEstado = obtenerElemento("uEstado");

    if (!inputNombre || !inputCorreo || !inputPassword || !inputEdad || !inputRol || !inputEstado) {
        return;
    }

    try {
        const nombre = inputNombre.value.trim();
        const correo = inputCorreo.value.trim();
        const password = inputPassword.value.trim();
        const edad = numeroSeguro(inputEdad.value, NaN);
        const rol = inputRol.value;
        const estadoTexto = inputEstado.value;
        const estado = estadoTexto === "true";

        if (!nombre || !correo || !password || Number.isNaN(edad) || !rol || !estadoTexto) {
            alert("Completa todos los campos del formulario de usuario ❌");
            return;
        }

        const usuarios = await obtenerUsuarios();
        const correoExiste = usuarios.some((usuario) => {
            return String(usuario.correo || "").toLowerCase() === correo.toLowerCase();
        });

        if (correoExiste) {
            alert("Ese correo ya existe ❌");
            return;
        }

        await crearUsuario(mapearUsuarioApi({
            nombre,
            correo,
            password,
            edad,
            rol,
            estado
        }));

        inputNombre.value = "";
        inputCorreo.value = "";
        inputPassword.value = "";
        inputEdad.value = "";
        inputRol.value = "";
        inputEstado.value = "";

        await cargarUsuarios();
    } catch (error) {
        mostrarError(error, "No se pudo crear el usuario ❌");
    }
}

async function editarUsuario(id) {
    try {
        const usuario = await obtenerUsuarioPorId(id);

        // Cargamos los datos en el formulario HTML de edición de usuario.
        const cardEditar = obtenerElemento("cardEditarUsuario");
        const inputId = obtenerElemento("editUsuarioId");
        const inputNombre = obtenerElemento("editUNombre");
        const inputCorreo = obtenerElemento("editUCorreo");
        const inputPassword = obtenerElemento("editUPassword");
        const inputEdad = obtenerElemento("editUEdad");
        const inputRol = obtenerElemento("editURol");
        const inputEstado = obtenerElemento("editUEstado");

        if (!cardEditar || !inputId || !inputNombre || !inputCorreo || !inputPassword || !inputEdad || !inputRol || !inputEstado) {
            return;
        }

        inputId.value = String(usuario.id);
        inputNombre.value = usuario.nombre || "";
        inputCorreo.value = usuario.correo || "";
        inputPassword.value = usuario["contraseña"] || usuario.password || "";
        inputEdad.value = String(numeroSeguro(usuario.edad, 18));
        inputRol.value = String(usuario.rol || "usuario").toLowerCase();
        inputEstado.value = String(Boolean(usuario.estado));

        cardEditar.classList.remove("oculto");
        cardEditar.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
        mostrarError(error, "No se pudo editar el usuario ❌");
    }
}

async function guardarEdicionUsuario() {
    const inputId = obtenerElemento("editUsuarioId");
    const inputNombre = obtenerElemento("editUNombre");
    const inputCorreo = obtenerElemento("editUCorreo");
    const inputPassword = obtenerElemento("editUPassword");
    const inputEdad = obtenerElemento("editUEdad");
    const inputRol = obtenerElemento("editURol");
    const inputEstado = obtenerElemento("editUEstado");

    if (!inputId || !inputNombre || !inputCorreo || !inputPassword || !inputEdad || !inputRol || !inputEstado) {
        return;
    }

    try {
        const id = inputId.value;
        const nombre = inputNombre.value.trim();
        const correo = inputCorreo.value.trim();
        const password = inputPassword.value.trim();
        const edad = numeroSeguro(inputEdad.value, NaN);
        const rol = inputRol.value;
        const estado = inputEstado.value === "true";

        if (!id || !nombre || !correo || !password || Number.isNaN(edad)) {
            alert("Completa correctamente todos los campos de edición ❌");
            return;
        }

        const usuarioOriginal = await obtenerUsuarioPorId(id);

        await actualizarUsuario(id, mapearUsuarioApi({
            nombre,
            correo,
            password,
            edad,
            rol,
            estado
        }, usuarioOriginal));

        cancelarEdicionUsuario();
        await cargarUsuarios();
    } catch (error) {
        mostrarError(error, "No se pudo guardar la edición del usuario ❌");
    }
}

function cancelarEdicionUsuario() {
    const cardEditar = obtenerElemento("cardEditarUsuario");
    const inputId = obtenerElemento("editUsuarioId");
    const inputNombre = obtenerElemento("editUNombre");
    const inputCorreo = obtenerElemento("editUCorreo");
    const inputPassword = obtenerElemento("editUPassword");
    const inputEdad = obtenerElemento("editUEdad");
    const inputRol = obtenerElemento("editURol");
    const inputEstado = obtenerElemento("editUEstado");

    if (inputId) inputId.value = "";
    if (inputNombre) inputNombre.value = "";
    if (inputCorreo) inputCorreo.value = "";
    if (inputPassword) inputPassword.value = "";
    if (inputEdad) inputEdad.value = "18";
    if (inputRol) inputRol.value = "usuario";
    if (inputEstado) inputEstado.value = "true";

    if (cardEditar) {
        cardEditar.classList.add("oculto");
    }
}


// =========================
// ELIMINAR USUARIO
// =========================

async function eliminarUsuario(id) {
    try {
        const usuarioActual = await getUsuarioActual();

        if (String(id) === String(usuarioActual?.id)) {
            alert("No puedes eliminarte a ti misma ❌");
            return;
        }

        if (!confirm("¿Eliminar usuario?")) {
            return;
        }

        await borrarUsuario(id);
        await cargarUsuarios();
    } catch (error) {
        mostrarError(error, "No se pudo eliminar el usuario ❌");
    }
}


// =========================
// REPORTES
// =========================

async function actualizarReportes() {
    if (!obtenerElemento("rTotal")) {
        return;
    }

    try {
        const productos = await obtenerProductos();

        let total = productos.length;
        let disponibles = 0;
        let agotados = 0;
        let valorTotal = 0;

        productos.forEach((producto) => {
            const vista = mapearProductoVista(producto);

            if (vista.cantidad > 0) {
                disponibles += 1;
            } else {
                agotados += 1;
            }

            valorTotal += vista.cantidad * vista.valor;
        });

        obtenerElemento("rTotal").innerText = total;
        obtenerElemento("rDisponibles").innerText = disponibles;
        obtenerElemento("rAgotados").innerText = agotados;
        obtenerElemento("rValor").innerText = formatearMoneda(valorTotal);
    } catch (error) {
        mostrarError(error, "No se pudieron cargar los reportes ❌");
    }
}


// =========================
// MENU TOPBAR E INICIO
// =========================

async function inicializarPagina() {
    // Cada pagina llama solo lo que necesita segun los elementos que existan en pantalla.
    await cargarPerfil();
    await cargarUsuarios();
    await mostrar();
    await actualizarReportes();

    // El boton editar solo debe verse para admin.
    const btnEditar = obtenerElemento("btnEditar");
    if (btnEditar) {
        const usuario = await getUsuarioActual();
        if (!usuario || !esAdmin(usuario)) {
            btnEditar.style.display = "none";
        }
    }
}

document.addEventListener("DOMContentLoaded", function () {
    const btnMenu = obtenerElemento("btnMenu");
    const menu = obtenerElemento("menu");

    if (btnMenu && menu) {
        btnMenu.addEventListener("click", function (event) {
            event.stopPropagation();
            menu.classList.toggle("oculto");
        });

        menu.addEventListener("click", function (event) {
            event.stopPropagation();
        });

        document.addEventListener("click", function () {
            menu.classList.add("oculto");
        });
    }

    const btnPerfil = obtenerElemento("btnPerfil");
    if (btnPerfil) {
        btnPerfil.onclick = function () {
            window.location.href = "perfil.html";
        };
    }

    const btnCerrar = obtenerElemento("btnCerrar");
    if (btnCerrar) {
        btnCerrar.onclick = cerrarSesion;
    }

    const btnSalir = document.querySelector(".btn-salir");
    if (btnSalir) {
        btnSalir.addEventListener("click", cerrarSesion);
    }

    // Ejecutamos la carga inicial despues de conectar eventos.
    inicializarPagina();
});


// =========================
// ATAJO CON ENTER
// =========================

document.addEventListener("keydown", function (event) {
    if (event.key !== "Enter") {
        return;
    }

    const activo = document.activeElement;

    // Login rapido cuando el foco esta en login.
    if (activo.id === "loginUser" || activo.id === "loginPass") {
        login();
    }

    // Registro rapido cuando el foco esta en el formulario de registro.
    else if (
        activo.id === "nombre" ||
        activo.id === "correo" ||
        activo.id === "usuario" ||
        activo.id === "password"
    ) {
        registrar();
    }

    // Flujo simple para agregar productos con Enter.
    else if (activo.id === "producto") {
        obtenerElemento("cantidad").focus();
    }
    else if (activo.id === "cantidad") {
        obtenerElemento("valor").focus();
    }
    else if (activo.id === "valor") {
        agregarProducto();
    }
});
