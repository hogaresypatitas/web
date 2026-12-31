// Formulario para enviar una mascota a revisión.
const MAX_FOTOS = 4;
let fotos = []; // imágenes ya reducidas, en formato data:image/jpeg

llenar($("especie"), ESPECIES, "Elige");
llenar($("tamano"), TAMANOS, "Elige");
document.querySelectorAll("[data-sino]").forEach((s) => s.replaceChildren(...["No sé", "Sí", "No"].map((o) => new Option(o, o))));
enlazarUbicacion($("departamento"), $("provincia"), $("distrito"), $("c-provincia"), "Elige");

$("especie").addEventListener("change", () => {
  const esOtro = $("especie").value === "Otro";
  $("c-otro").hidden = !esOtro;
  $("otra").required = esOtro;
});

// Reduce la foto. Al redibujarla también se borra la ubicación GPS que guarda el celular.
async function reducir(archivo) {
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const escala = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
    const lienzo = crear("canvas", { width: Math.max(1, Math.round(img.naturalWidth * escala)), height: Math.max(1, Math.round(img.naturalHeight * escala)) });
    const c = lienzo.getContext("2d");
    c.fillStyle = "#fff";
    c.fillRect(0, 0, lienzo.width, lienzo.height);
    c.drawImage(img, 0, 0, lienzo.width, lienzo.height);
    return lienzo.toDataURL("image/jpeg", 0.8);
  } finally { URL.revokeObjectURL(url); }
}

function pintarFotos() {
  $("previas").replaceChildren(...fotos.map((src, i) => {
    const quitar = crear("button", { type: "button", textContent: "×", onclick: () => { fotos.splice(i, 1); pintarFotos(); } });
    quitar.setAttribute("aria-label", "Quitar foto " + (i + 1));
    return crear("div", {}, crear("img", { src, alt: "Foto " + (i + 1) }), quitar);
  }));
}

$("fotos").addEventListener("change", async (e) => {
  const elegidas = [...e.target.files];
  e.target.value = "";
  $("enviar").disabled = true;
  let aviso = "";
  for (const archivo of elegidas) {
    if (fotos.length >= MAX_FOTOS) { aviso = `Puedes subir hasta ${MAX_FOTOS} fotos.`; break; }
    try { fotos.push(await reducir(archivo)); }
    catch { aviso = `No pudimos abrir "${archivo.name}". Prueba con una foto JPG o PNG.`; }
  }
  $("error-fotos").textContent = aviso;
  $("enviar").disabled = false;
  pintarFotos();
});

$("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("error").textContent = "";
  const d = Object.fromEntries(new FormData($("form")));
  d.whatsapp = d.whatsapp.replace(/\D/g, "").replace(/^51(?=9\d{8}$)/, "");
  if (!/^9\d{8}$/.test(d.whatsapp)) return ($("error").textContent = "Escribe un WhatsApp peruano de 9 dígitos que empiece con 9.");
  if (!fotos.length) return ($("error").textContent = "Agrega al menos una foto.");
  const n = Number(d.edadNumero);
  d.edad = n ? `${n} ${n === 1 ? { años: "año", meses: "mes" }[d.edadUnidad] : d.edadUnidad}` : "";
  d.fotos = fotos;

  $("enviar").disabled = true;
  $("enviar").textContent = "Enviando…";
  try {
    if (!ES_DEMO) {
      // Se envía como texto simple porque Google Apps Script no acepta otros formatos desde otra web.
      const r = await (await fetch(CONFIG.URL_GOOGLE, { method: "POST", body: JSON.stringify(d) })).json();
      if (!r.ok) throw new Error(r.error);
    }
    $("form").hidden = true;
    $("gracias").hidden = false;
    window.scrollTo(0, 0);
    $("gracias").querySelector("h1").focus();
  } catch (err) {
    console.error(err);
    $("error").textContent = err instanceof TypeError || err instanceof SyntaxError ? "No pudimos enviar los datos. Revisa tu conexión e inténtalo de nuevo." : err.message;
  }
  $("enviar").disabled = false;
  $("enviar").textContent = "Enviar para revisión";
});
