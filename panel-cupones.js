const STORAGE_KEY = "cupones_admin";
const ADMIN_PASSWORD = "Villaluzhospedaje25"; // Contraseña de acceso

// Datos iniciales por si está vacío el localStorage
const cuponesPorDefecto = [
    {
      "titulo": "Opción 1",
      "descripcion": "1 Habitación 🛏️\n1 Baño 🚽🚿\nCocina 🍽️\nParqueadero 🚗🏍️",
      "precio": 132000,
      "activo": true
    },
    {
      "titulo": "Opción 2",
      "descripcion": "2 Habitaciones 🛏️\n1 Baño 🚽🚿\nCocina 🍽️\nParqueadero 🚗🏍️",
      "precio": 264000,
      "activo": true
    },
    {
      "titulo": "Opción 3",
      "descripcion": "1 Habitación 🛏️\nCocina 🍽️\nParqueadero 🚗🏍️",
      "precio": 110000,
      "activo": true
    },
    {
      "titulo": "Opción 4",
      "descripcion": "3 Habitaciones 🛏️\n2 Baños 🚽🚿\nCocina 🍽️\nParqueadero 🚗🏍️",
      "precio": 374000,
      "activo": true
    }
];

let cupones = JSON.parse(localStorage.getItem(STORAGE_KEY)) || cuponesPorDefecto;
let modoEdicion = false; // false = creando, true = editando

// --- FUNCIONES DE AUTENTICACIÓN ---

function login() {
    const input = document.getElementById("passwordInput").value;
    const loginMessage = document.getElementById("loginMessage");

    if (input === ADMIN_PASSWORD) {
        localStorage.setItem("adminLoggedIn", "true");
        document.getElementById("loginScreen").style.display = "none";
        document.getElementById("adminPanel").style.display = "block";
        loginMessage.innerText = "";
        cargarCuponesAdmin();
    } else {
        loginMessage.innerText = "Contraseña incorrecta. Inténtalo de nuevo.";
        document.getElementById("passwordInput").value = "";
    }
}

function logout() {
    localStorage.removeItem("adminLoggedIn");
    document.getElementById("adminPanel").style.display = "none";
    document.getElementById("loginScreen").style.display = "flex";
    document.getElementById("passwordInput").value = "";
}

function checkLoginStatus() {
    if (localStorage.getItem("adminLoggedIn") === "true") {
        document.getElementById("loginScreen").style.display = "none";
        document.getElementById("adminPanel").style.display = "block";
        cargarCuponesAdmin();
    } else {
        document.getElementById("loginScreen").style.display = "flex";
        document.getElementById("adminPanel").style.display = "none";
    }
}

// --- FUNCIONES PRINCIPALES DE GESTIÓN ---

function guardarEnStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cupones));
    cargarCuponesAdmin(); // Recargar la vista
}

function cargarCuponesAdmin() {
    let contenedor = document.getElementById("listaCuponesAdmin");
    contenedor.innerHTML = "";

    if(cupones.length === 0) {
        contenedor.innerHTML = "<p class='no-cupones'>No hay cupones creados. ¡Empieza creando uno!</p>";
        return;
    }

    cupones.forEach((c, i) => {
        contenedor.innerHTML += `
            <div class="cupon-card-admin ${c.activo ? '' : 'inactivo'}">
                <h3>${c.titulo}</h3>
                <div class="descripcion-preview">${c.descripcion.replace(/\n/g, '<br>')}</div>
                <span class="precio-tag">$${parseInt(c.precio).toLocaleString('es-CO')} COP</span>

                <div class="admin-actions">
                    <div style="display:flex; align-items:center; gap:5px;">
                        <label class="switch">
                            <input type="checkbox" ${c.activo ? "checked" : ""} onchange="toggleEstado(${i})">
                            <span class="slider"></span>
                        </label>
                        <small>${c.activo ? "Visible" : "Oculto"}</small>
                    </div>

                    <div style="display:flex; gap:10px;">
                        <button class="btn-editar" onclick="abrirModalEditar(${i})">
                            <i class="fa-solid fa-pen-to-square"></i>
                        </button>
                        <button class="btn-eliminar" onclick="eliminarCupon(${i})">
                             <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
}

// --- OPERACIONES CRUD ---

function toggleEstado(index) {
    cupones[index].activo = !cupones[index].activo;
    guardarEnStorage();
}

function eliminarCupon(index) {
    if(confirm(`¿Estás seguro de eliminar el cupón "${cupones[index].titulo}" permanentemente?`)) {
        cupones.splice(index, 1);
        guardarEnStorage();
    }
}

// --- MANEJO DEL MODAL (Crear y Editar) ---

const modal = document.getElementById("modalCupon");
const tituloInput = document.getElementById("tituloInput");
const descripcionInput = document.getElementById("descripcionInput");
const precioInput = document.getElementById("precioInput");
const editIndexInput = document.getElementById("editIndex");
const modalTitle = document.getElementById("modalTitle");

function abrirModalCrear() {
    modoEdicion = false;
    modalTitle.innerText = "Crear Nuevo Cupón";
    // Limpiar formulario
    tituloInput.value = "";
    descripcionInput.value = "";
    precioInput.value = "";
    editIndexInput.value = "";
    modal.style.display = "flex";
}

function abrirModalEditar(index) {
    modoEdicion = true;
    modalTitle.innerText = "Editar Cupón Existente";
    // Llenar formulario con datos existentes
    editIndexInput.value = index;
    tituloInput.value = cupones[index].titulo;
    descripcionInput.value = cupones[index].descripcion;
    precioInput.value = cupones[index].precio;
    modal.style.display = "flex";
}

function cerrarModal() {
    modal.style.display = "none";
}

// Función unificada para guardar (sea nuevo o edición)
function guardarDatosCupon() {
    const titulo = tituloInput.value.trim();
    const descripcion = descripcionInput.value.trim();
    // Validar y parsear el precio
    const precioStr = precioInput.value.trim().replace(/\./g, ''); // Remover puntos si los hay
    const precio = parseInt(precioStr, 10);

    if (!titulo || !descripcion || isNaN(precio) || precio <= 0) {
        alert("Por favor completa todos los campos y asegúrate que el Precio sea un número válido y mayor a cero.");
        return;
    }

    const datosCupon = {
        titulo: titulo,
        descripcion: descripcion,
        precio: precio,
        activo: true 
    };

    if (modoEdicion) {
        // Actualizar existente
        const index = parseInt(editIndexInput.value);
        datosCupon.activo = cupones[index].activo; 
        cupones[index] = datosCupon;
    } else {
        // Crear nuevo (al principio de la lista)
        cupones.unshift(datosCupon);
    }

    guardarEnStorage();
    cerrarModal();
}

// Inicializar al cargar la página
document.addEventListener("DOMContentLoaded", checkLoginStatus);