// Funciones y listas que comparten las dos páginas.
const ES_DEMO = !CONFIG.URL_GOOGLE;
const ESPECIES = ["Perro", "Gato", "Conejo", "Otro"];
const TAMANOS = ["Pequeño", "Mediano", "Grande"];
const $ = (id) => document.getElementById(id);

// Crea un elemento. El texto se inserta siempre como texto, nunca como HTML.
function crear(etiqueta, props = {}, ...hijos) {
  const el = Object.assign(document.createElement(etiqueta), props);
  el.append(...hijos.filter(Boolean));
  return el;
}

function llenar(select, opciones, primera) {
  select.replaceChildren(new Option(primera, ""), ...opciones.map((o) => new Option(o, o)));
}

// Enlaza departamento > provincia > distrito. Oculta la provincia si solo hay una.
function enlazarUbicacion(dep, prov, dist, cajaProv, primera) {
  const ponerDistritos = () => llenar(dist, UBICACIONES[dep.value]?.[prov.value] || [], primera);
  const ponerProvincias = () => {
    const lista = Object.keys(UBICACIONES[dep.value] || {});
    llenar(prov, lista, primera);
    if (lista.length === 1) prov.value = lista[0];
    cajaProv.hidden = lista.length < 2;
    ponerDistritos();
  };
  llenar(dep, Object.keys(UBICACIONES), primera);
  dep.addEventListener("change", ponerProvincias);
  prov.addEventListener("change", ponerDistritos);
  ponerProvincias();
}

document.querySelectorAll("[data-nombre]").forEach((el) => (el.textContent = CONFIG.NOMBRE));
document.title += " | " + CONFIG.NOMBRE;
$("demo").hidden = !ES_DEMO;
if (CONFIG.CORREO_CONTACTO) {
  const a = $("contacto").querySelector("a");
  a.href = "mailto:" + CONFIG.CORREO_CONTACTO;
  a.textContent = CONFIG.CORREO_CONTACTO;
  $("contacto").hidden = false;
}
