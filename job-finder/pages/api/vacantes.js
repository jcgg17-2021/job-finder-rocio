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

async function jsearch(termino, dias, modo) {
  const llave = process.env.RAPIDAPI_KEY;
  if (!llave) throw new Error("Falta RAPIDAPI_KEY en Vercel");
  const rango = dias <= 1 ? "today" : dias <= 3 ? "3days" : "week";
  const p = new URLSearchParams({
    query: termino + (modo === "remoto" ? " remoto" : modo === "cdmx" ? " en Ciudad de México" : ""),
    date_posted: rango,
    country: "mx",
    num_pages: "1",
  });
  if (modo === "remoto") p.set("work_from_home", "true");
  const datos = await pedir("https://jsearch.p.rapidapi.com/search-v2?" + p.toString(), {
    headers: { "x-rapidapi-key": llave, "x-rapidapi-host": "jsearch.p.rapidapi.com" },
  });
  const lista = (datos.data && datos.data.jobs) || (Array.isArray(datos.data) ? datos.data : []);
  return lista.map((j) => {
    const ms = j.job_posted_at_timestamp ? j.job_posted_at_timestamp * 1000 : null;
    return {
      id: "js-" + j.job_id,
      titulo: quitarHtml(j.job_title),
      empresa: j.employer_name || "",
      lugar: j.job_is_remote || modo === "remoto" ? "Remoto" : j.job_location || [j.job_city, j.job_state, j.job_country].filter(Boolean).join(", "),
      fecha: j.job_posted_at_datetime_utc || (ms ? new Date(ms).toISOString() : null),
      descripcion: quitarHtml(j.job_description),
      url: j.job_apply_link,
      fuente: j.job_publisher || "Google Empleos",
      termino,
    };
  });
}

export default async function handler(req, res) {
  const dias = [1, 3, 7].includes(Number(req.query.days)) ? Number(req.query.days) : 3;
  const modo = req.query.mode === "remoto" ? "remoto" : req.query.mode === "cdmx" ? "cdmx" : "todas";
  const terminos = String(req.query.terms || "")
    .split("|")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 4);

  if (!terminos.length) return res.status(200).json({ total: 0, vacantes: [], errores: [] });

  const usarAdzuna = process.env.USAR_ADZUNA === "si";
  const tareas = [];
  terminos.forEach((t) => {
    tareas.push(jsearch(t, dias, modo));
    if (usarAdzuna) tareas.push(adzuna(t, "mx", dias, modo === "cdmx" ? "Ciudad de México" : "", modo === "remoto"));
  });

  const resultados = await Promise.allSettled(tareas);
  const errores = [];
  let todas = [];
  resultados.forEach((r) => {
    if (r.status === "fulfilled") todas = todas.concat(r.value);
    else if (!errores.includes(r.reason.message)) errores.push(r.reason.message);
  });

  const vistas = new Set();
  const ahora = Date.now();
  const vacantes = todas
    .filter((v) => v.url && v.titulo)
    .filter((v) => {
      if (modo !== "remoto") return true;
      return v.lugar === "Remoto" || REMOTE_WORDS.test(v.titulo + " " + v.descripcion + " " + v.lugar);
    })
    .filter((v) => {
      const clave = (v.titulo + "|" + v.empresa).toLowerCase();
      if (vistas.has(clave) || vistas.has(v.url)) return false;
      vistas.add(clave);
      vistas.add(v.url);
      return true;
    })
    .map((v) => {
      const t = v.fecha ? new Date(v.fecha).getTime() : NaN;
      const dMs = isNaN(t) ? null : Math.max(0, Math.floor((ahora - t) / 86400000));
      return { ...v, haceDias: dMs, descripcion: v.descripcion.slice(0, 450) };
    })
    .sort((a, b) => (a.haceDias === null ? 999 : a.haceDias) - (b.haceDias === null ? 999 : b.haceDias));

  if (!errores.length && vacantes.length) res.setHeader("Cache-Control", "s-maxage=600, stale-while-revalidate=1200");
  return res.status(200).json({ total: vacantes.length, vacantes: vacantes.slice(0, 150), errores });
}
