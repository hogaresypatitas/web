// Página principal: muestra y filtra las mascotas publicadas.
const DIBUJO = { Perro: "🐶", Gato: "🐱", Conejo: "🐰", Otro: "🐾" };
const MOTIVOS = ["Ya fue adoptada", "No responden al WhatsApp", "Parece una venta o estafa", "Otro problema"];
const haceDias = (n) => new Date(Date.now() - n * 86400000).toISOString();
const EJEMPLOS = [
  { id: "demo-1", publicado: haceDias(0), especie: "Perro", nombre: "Canela", sexo: "Hembra", tamano: "Mediano", edad: "2 años", esterilizado: "Sí", vacunado: "Sí", desparasitado: "Sí", descripcion: "Tranquila y cariñosa. Se lleva bien con niños y otros perros.", departamento: "Lima Metropolitana", provincia: "Lima", distrito: "Comas", contacto: "Ejemplo", whatsapp: "", fotos: [] },
  { id: "demo-2", publicado: haceDias(1), especie: "Gato", nombre: "Michi", sexo: "Macho", tamano: "Pequeño", edad: "5 meses", esterilizado: "No", vacunado: "Sí", desparasitado: "Sí", descripcion: "Juguetón y curioso. Busca un departamento con ventanas protegidas.", departamento: "Lima Metropolitana", provincia: "Lima", distrito: "San Miguel", contacto: "Ejemplo", whatsapp: "", fotos: [] },
  { id: "demo-3", publicado: haceDias(5), especie: "Conejo", nombre: "Copito", sexo: "Macho", tamano: "Pequeño", edad: "1 año", esterilizado: "No sé", vacunado: "No sé", desparasitado: "Sí", descripcion: "Acostumbrado a estar suelto en casa.", departamento: "Arequipa", provincia: "Arequipa", distrito: "Cayma", contacto: "Ejemplo", whatsapp: "", fotos: [] },
  { id: "demo-4", publicado: haceDias(40), especie: "Otro", otra: "Cuy", nombre: "", sexo: "No sé", tamano: "Pequeño", edad: "", esterilizado: "No sé", vacunado: "No sé", desparasitado: "No sé", descripcion: "Rescatado. Busca un hogar donde lo cuiden como mascota.", departamento: "Callao", provincia: "Callao", distrito: "Bellavista", contacto: "Ejemplo", whatsapp: "", fotos: [] },
];

let mascotas = [];
let sexo = "";

const nombreDe = (m) => m.nombre || (m.especie === "Otro" && m.otra ? m.otra : m.especie) + " sin nombre";
const lugarDe = (m) => (m.provincia === "Lima" || m.departamento === "Callao" ? `${m.distrito}, ${m.departamento}` : `${m.distrito}, ${m.provincia}, ${m.departamento}`);
const saludDe = (m) => [["esterilizado", "Esterilización"], ["vacunado", "Vacunas"], ["desparasitado", "Desparasitación"]].filter(([c]) => m[c] === "Sí").map(([, t]) => t).join(", ");
const datosDe = (m) => [m.especie === "Otro" ? m.otra || "Otro" : m.especie, m.sexo === "No sé" ? "" : m.sexo, m.edad, "tamaño " + m.tamano.toLowerCase()].filter(Boolean).join(", ");

function fechaDe(m) {
  if (!m.publicado) return "";
  const dia = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const n = Math.max(0, Math.round((dia(new Date()) - dia(new Date(m.publicado))) / 86400000));
  if (n < 2) return n ? "Publicado ayer" : "Publicado hoy";
  if (n < 60) return `Publicado hace ${n} días`;
  return `Publicado hace ${Math.floor(n / 30)} meses`;
}

function formularioReporte(m) {
  const motivo = crear("select", { required: true });
  llenar(motivo, MOTIVOS, "Elige un motivo");
  const detalle = crear("textarea", { rows: 2, maxLength: 300 });
  const boton = crear("button", { className: "boton claro", textContent: "Enviar reporte" });
  const aviso = crear("p", { className: "error" });
  aviso.setAttribute("role", "alert");
  const form = crear("form", {}, crear("label", {}, "Motivo ", motivo), crear("label", {}, "Detalle (opcional) ", detalle), boton, aviso);
  form.onsubmit = async (e) => {
    e.preventDefault();
    aviso.textContent = "";
    boton.disabled = true;
    try {
      if (!ES_DEMO) {
        const r = await (await fetch(CONFIG.URL_GOOGLE, { method: "POST", body: JSON.stringify({ accion: "reportar", id: m.id, motivo: motivo.value, detalle: detalle.value }) })).json();
        if (!r.ok) throw new Error(r.error);
      }
      const gracias = crear("p", { textContent: "Gracias. Revisaremos esta publicación.", tabIndex: -1 });
      form.replaceWith(gracias);
      gracias.focus();
    } catch (err) {
      console.error(err);
      aviso.textContent = err instanceof TypeError || err instanceof SyntaxError ? "No pudimos enviar el reporte. Inténtalo de nuevo." : err.message;
      boton.disabled = false;
    }
  };
  return crear("details", { className: "reporte" }, crear("summary", { textContent: "Reportar esta publicación" }), form);
}

function imagen(idFoto, alt) {
  const img = crear("img", { alt, loading: "lazy", referrerPolicy: "no-referrer" });
  const id = encodeURIComponent(idFoto);
  const rutas = [`https://lh3.googleusercontent.com/d/${id}=w1000`, `https://drive.google.com/thumbnail?id=${id}&sz=w1000`];
  img.onerror = () => (rutas.length ? (img.src = rutas.shift()) : img.remove());
  img.src = rutas.shift();
  return img;
}

function botonWhatsapp(m, texto) {
  const enlace = location.href.split("#")[0] + "#" + m.id;
  const mensaje = `Hola, vi a ${nombreDe(m)} en ${CONFIG.NOMBRE} y quisiera saber si sigue en adopción. ${enlace}`;
  // En las mascotas de ejemplo no hay número: WhatsApp pide elegir un contacto.
  const numero = m.whatsapp ? "51" + m.whatsapp : "";
  return crear("a", { className: "boton", target: "_blank", rel: "noopener", href: `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`, textContent: texto });
}

function ficha(m) {
  const nombre = nombreDe(m);
  const foto = crear("button", { className: "foto", type: "button" }, DIBUJO[m.especie] || "🐾", m.fotos[0] && imagen(m.fotos[0], ""));
  foto.setAttribute("aria-label", "Ver fotos y detalles de " + nombre);
  foto.onclick = () => (location.hash = m.id);
  const salud = saludDe(m);
  return crear("article", { className: "ficha" }, foto,
    crear("div", { className: "texto" },
      crear("h2", { textContent: nombre }),
      crear("p", { textContent: datosDe(m) }),
      crear("p", { className: "lugar", textContent: "📍 " + lugarDe(m) }),
      salud && crear("p", { className: "salud", textContent: "✓ " + salud }),
      m.publicado && crear("p", { className: "ayuda", textContent: fechaDe(m) }),
      crear("div", { className: "fin" }, botonWhatsapp(m, "Preguntar por WhatsApp"))));
}

function pintar() {
  const f = { especie: $("f-especie").value, tamano: $("f-tamano").value, departamento: $("f-departamento").value, provincia: $("f-provincia").value, distrito: $("f-distrito").value, sexo };
  const lista = mascotas.filter((m) => Object.entries(f).every(([campo, v]) => !v || m[campo] === v));
  $("rejilla").replaceChildren(...lista.map(ficha));
  $("conteo").textContent = lista.length ? (lista.length === 1 ? "1 mascota busca hogar" : `${lista.length} mascotas buscan hogar`)
    : mascotas.length ? "No hay mascotas con esos filtros. Prueba con otro distrito o quita alguno." : "Todavía no hay mascotas publicadas. Puedes publicar la primera.";
}

function abrirDesdeEnlace() {
  const m = mascotas.find((x) => x.id === location.hash.slice(1));
  if (!m) { if ($("dialogo").open) $("dialogo").close(); return; }
  const nombre = nombreDe(m);
  const marco = crear("div", { className: "foto" });
  const minis = crear("div", { className: "minis", hidden: m.fotos.length < 2 });
  const mostrar = (i) => {
    marco.replaceChildren(DIBUJO[m.especie] || "🐾", ...(m.fotos[i] ? [imagen(m.fotos[i], `Foto ${i + 1} de ${nombre}`)] : []));
    [...minis.children].forEach((b, j) => b.setAttribute("aria-pressed", i === j));
  };
  m.fotos.forEach((id, i) => {
    const b = crear("button", { type: "button", onclick: () => mostrar(i) }, imagen(id, ""));
    b.setAttribute("aria-label", "Ver foto " + (i + 1));
    minis.append(b);
  });
  mostrar(0);

  const datos = crear("dl", { className: "datos" });
  [["Mascota", m.especie === "Otro" ? m.otra || "Otro" : m.especie], ["Sexo", m.sexo], ["Edad", m.edad || "No sé"], ["Tamaño", m.tamano], ["Esterilización", m.esterilizado], ["Vacunas", m.vacunado], ["Desparasitación", m.desparasitado], ["Ubicación", lugarDe(m)], ["Contacto", m.contacto]]
    .forEach(([t, v]) => datos.append(crear("dt", { textContent: t }), crear("dd", { textContent: v === "No sé" ? "Sin información" : v })));

  const compartir = crear("button", { className: "boton claro", type: "button", textContent: "Compartir" });
  compartir.onclick = async () => {
    try {
      if (navigator.share) await navigator.share({ title: nombre + " busca hogar", url: location.href });
      else { await navigator.clipboard.writeText(location.href); compartir.textContent = "Enlace copiado"; }
    } catch { /* la persona canceló */ }
  };
  $("detalle").replaceChildren(crear("div", {}, marco, minis),
    crear("div", { className: "info" }, crear("h2", { id: "d-nombre", textContent: nombre }), m.publicado && crear("p", { className: "ayuda", textContent: fechaDe(m) }), datos,
      crear("p", { textContent: m.descripcion }),
      crear("div", { className: "acciones" }, botonWhatsapp(m, "Preguntar por WhatsApp"), compartir),
      crear("p", { className: "ayuda", textContent: "Conoce a la mascota en persona y no envíes dinero por adelantado." }),
      formularioReporte(m)));
  if (!$("dialogo").open) $("dialogo").showModal();
}

async function cargar() {
  try {
    if (ES_DEMO) mascotas = EJEMPLOS;
    else {
      const r = await (await fetch(CONFIG.URL_GOOGLE)).json();
      if (!r.ok) throw new Error(r.error);
      mascotas = r.mascotas;
    }
    pintar();
    abrirDesdeEnlace();
  } catch (e) {
    console.error(e);
    $("conteo").textContent = "No pudimos cargar las mascotas. Revisa tu conexión y vuelve a abrir la página.";
  }
}

llenar($("f-especie"), ESPECIES, "Todas");
llenar($("f-tamano"), TAMANOS, "Todos");
enlazarUbicacion($("f-departamento"), $("f-provincia"), $("f-distrito"), $("c-provincia"), "Todos");
document.querySelectorAll(".filtros select").forEach((s) => s.addEventListener("change", pintar));
document.querySelectorAll("#f-sexo button").forEach((b) => (b.onclick = () => {
  sexo = b.dataset.v;
  document.querySelectorAll("#f-sexo button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  pintar();
}));
$("cerrar").onclick = () => $("dialogo").close();
$("dialogo").onclick = (e) => e.target === $("dialogo") && $("dialogo").close();
$("dialogo").onclose = () => location.hash && history.replaceState(null, "", location.pathname + location.search);
window.addEventListener("hashchange", abrirDesdeEnlace);
cargar();
