// Present Village · lógica del módulo de donaciones (Sprint 2)
// Estado compartido por las tres historias de usuario.
const estado = {
  tipo: null,            // "dinero" | "objeto"  (US1 · ACT-7)
  anonima: null,         // true | false         (US2 · ACT-8)
  nombreDonante: "",     // solo si anonima = false
  datos: {}              // monto o descripción y cantidad (US3 · ACT-9)
};

function mostrarSeccion(id) {
  document.querySelectorAll("main > section").forEach((s) => {
    s.hidden = s.id !== id;
  });
}

// ---------- US1 · Seleccionar el tipo de donación (ACT-7) ----------
const NOMBRES_TIPO = { dinero: "Dinero", objeto: "Objeto" };

function seleccionarTipo(tipo) {
  estado.tipo = tipo;
  document.querySelectorAll(".opcion-tipo").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.tipo === tipo));
  });
  document.getElementById("tipo-seleccionado").textContent =
    `Elegiste: ${NOMBRES_TIPO[tipo]}. Presiona Confirmar para continuar.`;
  document.getElementById("mensaje-tipo").hidden = true;
}

function confirmarTipo() {
  if (!estado.tipo) {
    document.getElementById("mensaje-tipo").hidden = false;
    return;
  }
  document.getElementById("resumen-tipo").textContent = `Tipo de donación: ${NOMBRES_TIPO[estado.tipo]}`;
  mostrarSeccion("identificacion-donante");
}

function cambiarTipo() {
  estado.tipo = null;
  document.querySelectorAll(".opcion-tipo").forEach((b) => b.setAttribute("aria-pressed", "false"));
  document.getElementById("tipo-seleccionado").textContent = "Aún no eliges un tipo de donación.";
  document.getElementById("mensaje-tipo").hidden = true;
  mostrarSeccion("tipo-donacion");
}

document.querySelectorAll(".opcion-tipo").forEach((b) => {
  b.addEventListener("click", () => seleccionarTipo(b.dataset.tipo));
});
document.getElementById("btn-confirmar-tipo").addEventListener("click", confirmarTipo);
document.getElementById("btn-cambiar-tipo").addEventListener("click", cambiarTipo);
document.getElementById("btn-regresar-tipo").addEventListener("click", () => mostrarSeccion("tipo-donacion"));

// ---------- US2 · Donación anónima o con nombre (ACT-8) ----------

// ---------- US3 · Captura de datos y registro (ACT-9) ----------
