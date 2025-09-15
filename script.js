const formTareas = document.getElementById("formTareas");
const listaTareas = document.getElementById("listaTareas");
const btnAgregar = formTareas.querySelector("button[type='submit']");
const ordenar = document.getElementById("ordenar");
const filtro = document.getElementById("filtro");

// --- Función para guardar en localStorage ---
function guardarTareas(tareas) {
    localStorage.setItem("tareas", JSON.stringify(tareas));
}

// --- Obtener tareas desde localStorage ---
function obtenerTareas() {
    return JSON.parse(localStorage.getItem("tareas")) || [];
}

// --- Crear tarea ---
function crearTarea(tareaObj) {
    const tarea = document.createElement("div");
    tarea.classList.add("tarea");
    if (tareaObj.completada) tarea.classList.add("completada");
    tarea.innerHTML = `
        <div class="tarea-info">
            <p class="tarea-titulo"> ${tareaObj.titulo}</p>
            <p class="tarea-desc">${tareaObj.descripcion}</p>
            <p class="tarea-fecha">📅 ${tareaObj.fecha}</p>
        </div>
        <div class="acciones">
            <button class="btn-completada">✔</button>
            <button class="btn-eliminar">✖</button>
        </div>
    `;

    // Marcar como completada
    tarea.querySelector(".btn-completada").addEventListener("click", () => {
        tarea.classList.toggle("completada");

        const tareas = obtenerTareas();
        const upfechad = tareas.map(t =>
            t.titulo === tareaObj.titulo && t.fecha === tareaObj.fecha
                ? { ...t, completada: !tareaObj.completada }
                : t
        );
        guardarTareas(upfechad);
        cargarTareas();
    });

     // Eliminar tarea
     tarea.querySelector(".btn-eliminar").addEventListener("click", () =>{
        const tareas = obtenerTareas().filter(
            t => !(t.titulo === tareaObj.titulo && t.fecha === tareaObj.fecha)
        );
        guardarTareas(tareas);
        cargarTareas();
     });

     return tarea;
}

// --- Cargar tareas aplicando orden y filtro ---
function cargarTareas(){
    listaTareas.innerHTML= "";
    let tareas = obtenerTareas();

    if (filtro.value === "completada"){
        tareas = tareas.filter(t => t.completada);
    } else if (filtro.value === "pendiente"){
        tareas = tareas.filter(t => !t.completada);
    }

    if (ordenar.value === "titulo"){
        tareas.sort((a, b) => a.titulo.localeCompare(b.titulo));
    } else {
        tareas.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
    }
    
    tareas.forEach(tareaObj =>{
        const tareaElement = crearTarea(tareaObj);
        listaTareas.appendChild(tareaElement);
    });
}

// --- Evento click en el botón agregar ---
btnAgregar.addEventListener("click", (e) => {
  e.preventDefault();

  const titulo = document.getElementById("titulo").value;
  const descripcion = document.getElementById("descripcion").value;
  const fecha = document.getElementById("fecha").value;

  if (!titulo || !fecha) {
    alert("Ingrese los datos solicitados");
    return;
  }
  const tareas = obtenerTareas();
  tareas.push({titulo, descripcion, fecha, completada: false});
  guardarTareas(tareas);
  cargarTareas();
  formTareas.reset();
});

// --- Listeners de orden y filtro ---
ordenar.addEventListener("change", cargarTareas);
filtro.addEventListener("change", cargarTareas);

// --- Ejecutar al cargar la página ---
cargarTareas();