// Consulta vacantes reales desde el servidor.
// Fuente principal: JSearch (llave RAPIDAPI_KEY en Vercel).
// Adzuna queda apagado; para encenderlo, crea la variable USAR_ADZUNA con el valor si.

const REMOTE_WORDS = /remot|home ?office|teletrabajo|trabajo desde casa|work from home|remote|anywhere|virtual/i;

function quitarHtml(texto) {
  return String(texto || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

async function pedir(url, opciones) {
  const control = new AbortController();
  const reloj = setTimeout(() => control.abort(), 9000);
  try {
    const r = await fetch(url, { ...(opciones || {}), signal: control.signal });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json();
  } finally {
    clearTimeout(reloj);
  }
}

async function adzuna(termino, pais, dias, zona, soloRemoto) {
  const id = process.env.ADZUNA_APP_ID;
  const llave = process.env.ADZUNA_APP_KEY;
  if (!id || !llave) throw new Error("Faltan ADZUNA_APP_ID y ADZUNA_APP_KEY en Vercel");
  const p = new URLSearchParams({
    app_id: id,
    app_key: llave,
    results_per_page: "20",
    what_phrase: termino,
    max_days_old: String(dias),
    sort_by: "date",
    "content-type": "application/json",
  });
  if (!soloRemoto && zona) p.set("where", zona);
  const datos = await pedir("https://api.adzuna.com/v1/api/jobs/" + pais + "/search/1?" + p.toString());
  return (datos.results || []).map((j) => ({
    id: "az-" + j.id,
    titulo: quitarHtml(j.title),
    empresa: (j.company && j.company.display_name) || "",
    lugar: (j.location && j.location.display_name) || "",
    fecha: j.created,
    descripcion: quitarHtml(j.description),
    url: j.redirect_url,
    fuente: "Adzuna " + pais.toUpperCase(),
    termino,
  }));
}

async function jsearch(termino, dias, zona, soloRemoto) {
  const llave = process.env.RAPIDAPI_KEY;
  if (!llave) throw new Error("Falta RAPIDAPI_KEY en Vercel");
  const rango = dias <= 1 ? "today" : dias <= 3 ? "3days" : "week";
  const p = new URLSearchParams({
    query: termino + (soloRemoto ? " remoto" : " en " + zona),
    date_posted: rango,
    country: "mx",
    num_pages: "1",
  });
  if (soloRemoto) p.set("work_from_home", "true");
  const datos = await pedir("https://jsearch.p.rapidapi.com/search-v2?" + p.toString(), {
    headers: { "x-rapidapi-key": llave,
