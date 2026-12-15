export default async function handler(req, res) {
  const id = process.env.ADZUNA_APP_ID;
  const llave = process.env.ADZUNA_APP_KEY;
  const url = "https://api.adzuna.com/v1/api/jobs/mx/search/1?app_id=" + id + "&app_key=" + llave + "&results_per_page=5&what=" + encodeURIComponent(req.query.q || "asistente");
  try {
    const r = await fetch(url);
    const t = await r.text();
    res.status(200).json({ estado: r.status, largoId: String(id || "").length, largoLlave: String(llave || "").length, respuesta: t.slice(0, 700) });
  } catch (e) {
    res.status(200).json({ falla: String(e) });
  }
}
