const formTareas = document.getElementById("formTareas");
const listaTareas = document.getElementById("listaTareas");
const btnAgregar = formTareas.querySelector("button[type='submit']");
const ordenar = document.getElementById("ordenar");
const filtro = document.getElementById("filtro");

// --- LocalStorage ---
function guardarTareas(tareas) {
  localStorage.setItem("tareas", JSON.stringify(tareas));
}
function obtenerTareas() {
  return JSON.parse(localStorage.getItem("tareas")) || [];
}

// --- Crear tarea ---
function crearTarea(tareaObj) {
  const tarea = document.createElement("div");
   tarea.classList.add("tarea", "fade-in");
  if (tareaObj.completada) tarea.classList.add("completada");
  tarea.innerHTML = `
    <div class="tarea-info">
      <h3 class="tarea-titulo">${tareaObj.titulo}</h3>
      <p class="tarea-desc">${tareaObj.descripcion || ""}</p>
      <p class="tarea-fecha">📅 ${tareaObj.fecha}</p>
    </div>
    <div class="acciones">
      <button class="btn-completada" title="Marcar como completada">✔</button>
      <button class="btn-eliminar" title="Eliminar tarea">✖</button>
    </div>
  `;

  // Marcar completada
  tarea.querySelector(".btn-completada").addEventListener("click", () => {
    const tareas = obtenerTareas().map(t =>
      t.id === tareaObj.id ? { ...t, completada: !t.completada } : t
    );
    guardarTareas(tareas);
    cargarTareas();
  });

  // Eliminar tarea
  tarea.querySelector(".btn-eliminar").addEventListener("click", () => {
    Swal.fire({
      title: "¿Eliminar tarea?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    }).then(result => {
      if (result.isConfirmed) {
        const tareas = obtenerTareas().filter(t => t.id !== tareaObj.id);
        guardarTareas(tareas);
        cargarTareas();
        Swal.fire("Eliminada", "La tarea fue eliminada correctamente.", "success");
      }
    });
  });

  return tarea;
}

// --- Cargar tareas ---
function cargarTareas() {
  listaTareas.innerHTML = "";
  let tareas = obtenerTareas();

  if (filtro.value === "completada") tareas = tareas.filter(t => t.completada);
  else if (filtro.value === "pendiente") tareas = tareas.filter(t => !t.completada);

  if (ordenar.value === "titulo") tareas.sort((a, b) => a.titulo.localeCompare(b.titulo));
  else tareas.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

  tareas.forEach(tareaObj => listaTareas.appendChild(crearTarea(tareaObj)));
}

// --- Agregar tarea ---
btnAgregar.addEventListener("click", e => {
  e.preventDefault();

  const titulo = document.getElementById("titulo").value.trim();
  const descripcion = document.getElementById("descripcion").value.trim();
  const fecha = document.getElementById("fecha").value;

  if (!titulo || !fecha) {
    Swal.fire({
      icon: "error",
      title: "Campos incompletos",
      text: "Por favor ingrese un título y una fecha.",
    });
    return;
  }

  const tareas = obtenerTareas();
  const nuevaTarea = {
    id: Date.now(),
    titulo,
    descripcion,
    fecha,
    completada: false
  };

  tareas.push(nuevaTarea);
  guardarTareas(tareas);
  cargarTareas();
  formTareas.reset();

  Swal.fire({
    icon: "success",
    title: "Tarea agregada",
    text: "La tarea se ha guardado correctamente.",
    timer: 1500,
    showConfirmButton: false
  });
});

// --- Listeners de orden y filtro ---
ordenar.addEventListener("change", cargarTareas);
filtro.addEventListener("change", cargarTareas);

// --- Inicialización ---
cargarTareas();





// --- Frases motivacionales (ZenQuotes a través de proxy + traducción automática) ---
async function cargarFraseMotivacional() {
  const fraseEl = document.querySelector("#frase-motivacional .texto-frase");
  fraseEl.textContent = "Cargando frase motivacional...";

  try {
    // Usamos proxy para evitar CORS
    const url = "https://zenquotes.io/api/random";
    const resp = await fetch("https://api.allorigins.win/get?url=" + encodeURIComponent(url), {
      cache: "no-store"
    });
    if (!resp.ok) throw new Error("No se pudo obtener la frase");

    const dataWrapped = await resp.json();
    const data = JSON.parse(dataWrapped.contents);
    const item = Array.isArray(data) ? data[0] : data;
    const fraseOriginal = item.q || "Keep going, every step counts.";
    const autor = item.a || "Unknown";

    // Traducir al español
    let fraseTraducida = fraseOriginal;
    try {
      const traducResp = await fetch(
        "https://api.mymemory.translated.net/get?q=" +
          encodeURIComponent(fraseOriginal) +
          "&langpair=en|es&de=jsproject@example.com"
      );
      if (traducResp.ok) {
        const traducData = await traducResp.json();
        fraseTraducida =
          traducData.responseData.translatedText || fraseOriginal;
      }
    } catch {
      // Si falla la traducción, mostramos la original
      fraseTraducida = fraseOriginal;
    }

    // Mostrar
    fraseEl.style.opacity = 0;
    fraseEl.innerHTML = `
      <p class="frase-original">“${fraseOriginal}”</p>
      <p class="autor-frase">— ${autor}</p>
      <hr style="width:60%;margin:6px auto;border:0;border-top:1px solid #ccc;">
      <p class="frase-traducida">“${fraseTraducida}”</p>
      <p class="idioma-label">(Traducción automática al español)</p>
    `;
    setTimeout(() => (fraseEl.style.opacity = 1), 100);

  } catch (error) {
    console.error("Error al cargar la frase motivacional:", error);
    fraseEl.textContent = "No se pudo cargar la frase motivacional 😕";
  }
}

// Cargar y escuchar el boton
cargarFraseMotivacional();
document
  .getElementById("btn-nueva-frase")
  .addEventListener("click", cargarFraseMotivacional);





  
  // --- Modo oscuro ---
const toggleDarkBtn = document.getElementById("toggle-dark");
const body = document.body;

// Revisar si el usuario ya tenía activado el modo oscuro
if (localStorage.getItem("modoOscuro") === "true") {
  body.classList.add("dark-mode");
  toggleDarkBtn.textContent = "☀️ Modo claro";
}

// Escuchar clic en el botón
toggleDarkBtn.addEventListener("click", () => {
  body.classList.toggle("dark-mode");

  const activo = body.classList.contains("dark-mode");
  toggleDarkBtn.textContent = activo ? "☀️ Modo claro" : "🌙 Modo oscuro";

  // Guardar preferencia
  localStorage.setItem("modoOscuro", activo);
});