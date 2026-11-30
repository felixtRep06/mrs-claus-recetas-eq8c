// Present Village · lógica del módulo de donaciones (Sprint 2)
// Estado compartido por las tres historias de usuario.
const estado = {
  tipo: null,            // "dinero" | "objeto"  (US1 · ACT-7)
  anonima: null,         // true | false         (US2 · ACT-8)
  nombreDonante: "",     // solo si anonima = false
  datos: {}              // monto o descripción y cantidad (US3 · ACT-9)
};

// Donaciones registradas durante la visita (US3 · ACT-9)
const donaciones = [];

function mostrarSeccion(id) {
  document.querySelectorAll("main > section").forEach((s) => {
    s.hidden = s.id !== id;
  });
}

// ---------- US1 · Seleccionar el tipo de donación (ACT-7) ----------
const NOMBRES_TIPO = { dinero: "Dinero", objeto: "Objeto" };

function seleccionarTipo(tipo) {
  estado.tipo = tipo;
  document.querySelectorAll(".opcion-tipo[data-tipo]").forEach((b) => {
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
  document.querySelectorAll(".opcion-tipo[data-tipo]").forEach((b) => b.setAttribute("aria-pressed", "false"));
  document.getElementById("tipo-seleccionado").textContent = "Aún no eliges un tipo de donación.";
  document.getElementById("mensaje-tipo").hidden = true;
  mostrarSeccion("tipo-donacion");
}

document.querySelectorAll(".opcion-tipo[data-tipo]").forEach((b) => {
  b.addEventListener("click", () => seleccionarTipo(b.dataset.tipo));
});
document.getElementById("btn-confirmar-tipo").addEventListener("click", confirmarTipo);
document.getElementById("btn-cambiar-tipo").addEventListener("click", cambiarTipo);
document.getElementById("btn-regresar-tipo").addEventListener("click", () => mostrarSeccion("tipo-donacion"));

// ---------- US2 · Donación anónima o con nombre (ACT-8) ----------
function textoDonante() {
  return estado.anonima ? "Anónimo" : estado.nombreDonante;
}

function elegirIdentificacion(anonima) {
  estado.anonima = anonima;
  document.querySelectorAll(".opcion-identificacion").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.anonima === String(anonima)));
  });
  const campo = document.getElementById("campo-nombre");
  const input = document.getElementById("nombre-donante");
  campo.hidden = anonima;
  if (anonima) {
    input.value = "";            // al pasar a anónima se borra el nombre escrito
    estado.nombreDonante = "";
  } else {
    input.focus();
  }
  input.removeAttribute("aria-invalid");
  document.getElementById("mensaje-identificacion").hidden = true;
  actualizarTextoIdentificacion();
}

function actualizarTextoIdentificacion() {
  const texto = document.getElementById("identificacion-elegida");
  const nombre = document.getElementById("nombre-donante").value.trim();
  if (estado.anonima === null) {
    texto.textContent = "Aún no eliges cómo aparecerá tu donación.";
  } else if (estado.anonima) {
    texto.textContent = 'Tu donación aparecerá como "Anónimo".';
  } else {
    texto.textContent = nombre
      ? `Tu donación aparecerá a nombre de ${nombre}.`
      : "Escribe tu nombre para continuar.";
  }
}

function mostrarErrorIdentificacion(mensaje) {
  const error = document.getElementById("mensaje-identificacion");
  error.textContent = mensaje;
  error.hidden = false;
}

function continuarIdentificacion() {
  if (estado.anonima === null) {
    mostrarErrorIdentificacion("Elige si quieres donar de forma anónima o con tu nombre.");
    return;
  }
  const input = document.getElementById("nombre-donante");
  if (!estado.anonima) {
    const nombre = input.value.trim();
    if (!nombre) {
      input.setAttribute("aria-invalid", "true");
      mostrarErrorIdentificacion("Escribe tu nombre o elige donar de forma anónima.");
      input.focus();
      return;
    }
    estado.nombreDonante = nombre;
  }
  document.getElementById("resumen-tipo-captura").textContent = `Tipo: ${NOMBRES_TIPO[estado.tipo]}`;
  document.getElementById("resumen-donante").textContent = `Donante: ${textoDonante()}`;
  prepararFormulario();
  mostrarSeccion("captura-donacion");
}

document.querySelectorAll(".opcion-identificacion").forEach((b) => {
  b.addEventListener("click", () => elegirIdentificacion(b.dataset.anonima === "true"));
});
document.getElementById("nombre-donante").addEventListener("input", () => {
  document.getElementById("nombre-donante").removeAttribute("aria-invalid");
  document.getElementById("mensaje-identificacion").hidden = true;
  actualizarTextoIdentificacion();
});
document.getElementById("btn-continuar-identificacion").addEventListener("click", continuarIdentificacion);
document.getElementById("btn-regresar-identificacion").addEventListener("click", () => mostrarSeccion("identificacion-donante"));

// ---------- US3 · Captura de datos y registro (ACT-9) ----------
const CAMPOS = ["monto", "descripcion", "cantidad"];

function limpiarErrores() {
  CAMPOS.forEach((id) => {
    document.getElementById(id).removeAttribute("aria-invalid");
    document.getElementById(`error-${id}`).hidden = true;
  });
  document.getElementById("mensaje-captura").hidden = true;
}

function prepararFormulario() {
  const esDinero = estado.tipo === "dinero";
  document.getElementById("campos-dinero").hidden = !esDinero;
  document.getElementById("campos-objeto").hidden = esDinero;
  limpiarErrores();
}

function marcarError(id, mensaje) {
  document.getElementById(id).setAttribute("aria-invalid", "true");
  const error = document.getElementById(`error-${id}`);
  error.textContent = mensaje;
  error.hidden = false;
}

// Devuelve los datos válidos o null si hay errores
function validarDatos() {
  limpiarErrores();
  let valido = true;

  if (estado.tipo === "dinero") {
    const texto = document.getElementById("monto").value.trim();
    const monto = Number(texto);
    if (!texto) {
      marcarError("monto", "Escribe el monto que vas a donar.");
      valido = false;
    } else if (!/^\d+(\.\d{1,2})?$/.test(texto) || monto <= 0) {
      marcarError("monto", "Escribe un monto mayor a cero, solo con números.");
      valido = false;
    }
    return valido ? { monto } : null;
  }

  const descripcion = document.getElementById("descripcion").value.trim();
  const textoCantidad = document.getElementById("cantidad").value.trim();
  if (!descripcion) {
    marcarError("descripcion", "Escribe qué vas a donar.");
    valido = false;
  }
  if (!textoCantidad) {
    marcarError("cantidad", "Escribe cuántos objetos vas a donar.");
    valido = false;
  } else if (!/^\d+$/.test(textoCantidad) || Number(textoCantidad) <= 0) {
    marcarError("cantidad", "Escribe un número entero mayor a cero.");
    valido = false;
  }
  return valido ? { descripcion, cantidad: Number(textoCantidad) } : null;
}

function formatoFecha(fecha) {
  return fecha.toLocaleDateString("es-MX", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function registrarDonacion(evento) {
  evento.preventDefault();
  const datos = validarDatos();
  if (!datos) {
    document.getElementById("mensaje-captura").hidden = false;
    const primerError = document.querySelector('#form-donacion [aria-invalid="true"]');
    if (primerError) primerError.focus();
    return;
  }
  estado.datos = datos;
  const donacion = {
    tipo: estado.tipo,
    donante: textoDonante(),
    ...datos,
    fecha: new Date()
  };
  donaciones.push(donacion);
  mostrarConfirmacion(donacion);
}

function mostrarConfirmacion(d) {
  const filas = [["Tipo", NOMBRES_TIPO[d.tipo]]];
  if (d.tipo === "dinero") {
    filas.push(["Monto", d.monto.toLocaleString("es-MX", { style: "currency", currency: "MXN" })]);
  } else {
    filas.push(["Descripción", d.descripcion], ["Cantidad", String(d.cantidad)]);
  }
  filas.push(["Donante", d.donante], ["Fecha", formatoFecha(d.fecha)]);

  const lista = document.getElementById("resumen-confirmacion");
  lista.replaceChildren(...filas.map(([nombre, valor]) => {
    const fila = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = nombre;
    dd.textContent = valor;     // textContent: el texto del usuario no se interpreta como HTML
    fila.append(dt, dd);
    return fila;
  }));
  mostrarSeccion("confirmacion-donacion");
}

function nuevaDonacion() {
  estado.tipo = null;
  estado.anonima = null;
  estado.nombreDonante = "";
  estado.datos = {};
  document.getElementById("form-donacion").reset();
  document.getElementById("nombre-donante").value = "";
  document.getElementById("campo-nombre").hidden = true;
  document.querySelectorAll(".opcion-identificacion").forEach((b) => b.setAttribute("aria-pressed", "false"));
  actualizarTextoIdentificacion();
  document.getElementById("mensaje-identificacion").hidden = true;
  cambiarTipo();
}

document.getElementById("form-donacion").addEventListener("submit", registrarDonacion);
document.getElementById("btn-otra-donacion").addEventListener("click", nuevaDonacion);
