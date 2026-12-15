export default async function handler(req, res) {
  const llave = process.env.RAPIDAPI_KEY;
  const url = "https://jsearch.p.rapidapi.com/search-v2?query=" + encodeURIComponent(req.query.q || "asistente legal bilingüe en México") + "&country=mx&date_posted=week&num_pages=1";
  try {
    const r = await fetch(url, { headers: { "x-rapidapi-key": llave || "", "x-rapidapi-host": "jsearch.p.rapidapi.com" } });
    const t = await r.text();
    res.status(200).json({ estado: r.status, largoLlave: String(llave || "").length, respuesta: t.slice(0, 1500) });
  } catch (e) {
    res.status(200).json({ falla: String(e) });
  }
}
