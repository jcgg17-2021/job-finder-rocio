async function jsearch(termino, dias, zona, soloRemoto) {
  const llave = process.env.RAPIDAPI_KEY;
  if (!llave) return [];
  const rango = dias <= 1 ? "today" : dias <= 3 ? "3days" : "week";
  const p = new URLSearchParams({
    query: termino + (soloRemoto ? " remoto" : " en " + zona),
    date_posted: rango,
    country: "mx",
    num_pages: "1",
  });
  if (soloRemoto) p.set("work_from_home", "true");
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
      lugar: j.job_is_remote || soloRemoto ? "Remoto" : j.job_location || [j.job_city, j.job_state, j.job_country].filter(Boolean).join(", "),
      fecha: j.job_posted_at_datetime_utc || (ms ? new Date(ms).toISOString() : null),
      descripcion: quitarHtml(j.job_description),
      url: j.job_apply_link,
      fuente: j.job_publisher || "Google Empleos",
      termino,
    };
  });
}
