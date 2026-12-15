import { useState } from "react";

const GRUPOS = [
  { nombre: "Inmigración",
    palabras: ["paralegal de inmigración", "asistente legal de inmigración", "asistente paralegal de inmigración", "defensa de deportación", "asilo político", "trámites USCIS", "immigration paralegal", "immigration legal assistant", "removal defense paralegal", "asylum paralegal", "immigration case manager", "USCIS forms", "immigration intake"] },
  { nombre: "Propiedad intelectual",
    palabras: ["paralegal de propiedad intelectual", "asistente de patentes", "diseños industriales", "marcas y patentes", "intellectual property paralegal", "patent paralegal", "patent docketing", "trademark paralegal", "IP coordinator"] },
  { nombre: "Legal bilingüe",
    palabras: ["asistente legal bilingüe", "paralegal bilingüe", "asistente jurídica bilingüe", "secretaria jurídica", "bilingual paralegal", "bilingual legal assistant", "legal secretary", "bilingual case manager"] },
  { nombre: "Asistente bilingüe",
    palabras: ["asistente administrativa bilingüe", "asistente ejecutiva bilingüe", "asistente virtual bilingüe", "coordinadora administrativa", "bilingual administrative assistant", "bilingual executive assistant", "bilingual virtual assistant", "administrative coordinator"] },
  { nombre: "Atención a clientes",
    palabras: ["atención a clientes bilingüe", "ejecutiva bilingüe", "recepcionista bilingüe", "bilingual customer service", "client services coordinator", "bilingual intake specialist", "customer success bilingual"] },
  { nombre: "Intérprete y traductora",
    palabras: ["intérprete inglés español", "traductora legal", "traductora bilingüe", "Spanish English interpreter", "legal translator", "OPI VRI interpreter"] },
  { nombre: "Maestra de inglés",
    palabras: ["maestra de inglés", "tutora de inglés", "instructora de inglés", "English teacher", "ESL teacher", "online English tutor", "corporate English trainer"] },
  { nombre: "Capacitación y RR. HH.",
    palabras: ["coordinadora de capacitación", "asistente de recursos humanos", "diseño instruccional", "training coordinator", "instructional designer", "HR assistant bilingual"] },
];

const MAXIMO = 4;

function enlaces(t, dias, modo) {
  const q = encodeURIComponent(t);
  const tpr = dias <= 1 ? "r86400" : dias <= 3 ? "r259200" : "r604800";
  const lugar = modo === "cdmx" ? "Ciudad de México" : "México";
  const remoto = modo === "remoto";
  const slug = t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return [
    ["LinkedIn", "https://www.linkedin.com/jobs/search/?keywords=" + q + "&location=" + encodeURIComponent(lugar) + "&f_TPR=" + tpr + "&sortBy=DD" + (remoto ? "&f_WT=2" : "")],
    ["Indeed", "https://mx.indeed.com/jobs?q=" + q + (remoto ? "%20remoto" : "") + "&l=" + encodeURIComponent(modo === "cdmx" ? "Ciudad de México" : "") + "&fromage=" + (dias <= 1 ? 1 : dias <= 3 ? 3 : 7) + "&sort=date"],
    ["Google Empleos", "https://www.google.com/search?udm=8&q=" + q + (remoto ? "%20remoto" : modo === "cdmx" ? "%20Ciudad%20de%20M%C3%A9xico" : "")],
    ["OCC", "https://www.occ.com.mx/empleos/de-" + slug + "/" + (remoto ? "tipo-home-office-remoto/" : "") + "?tm=d"],
    ["Computrabajo", "https://mx.computrabajo.com/trabajo-de-" + slug + "?pubdate=" + (dias <= 1 ? 1 : dias <= 3 ? 3 : 7)],
  ];
}

export default function Vacantes() {
  const [dias, setDias] = useState(7);
  const [modo, setModo] = useState("");
  const [buscado, setBuscado] = useState({});
  const [texto, setTexto] = useState("");
  const [filtro, setFiltro] = useState("");
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [falla, setFalla] = useState("");

  const terminos = texto.split(",").map((t) => t.trim()).filter(Boolean).slice(0, MAXIMO);

  function agregar(valor) {
    if (!valor) return;
    const actuales = texto.split(",").map((t) => t.trim()).filter(Boolean);
    if (actuales.includes(valor) || actuales.length >= MAXIMO) return;
    setTexto(actuales.concat(valor).join(", "));
  }

  async function buscar() {
    if (!terminos.length) return;
    setCargando(true);
    setFalla("");
    try {
      const p = new URLSearchParams({ days: String(dias), mode: modo, terms: terminos.join("|") });
      const r = await fetch("/api/vacantes?" + p.toString());
      const j = await r.json();
      setDatos(j);
      setBuscado({ terminos, dias, modo });
    } catch (e) {
      setFalla("No se pudo consultar. Intenta de nuevo.");
    }
    setCargando(false);
  }

  const f = filtro.trim().toLowerCase();
  const lista = (datos ? datos.vacantes : []).filter((v) =>
    !f || (v.titulo + " " + v.empresa + " " + v.descripcion).toLowerCase().includes(f)
  );

  const boton = (activo) => ({
    fontFamily: "inherit", fontSize: 13, fontWeight: 500, border: 0, borderRadius: 0, cursor: "pointer",
    padding: "8px 14px", background: activo ? "#6D28D9" : "#EBE4F7", color: activo ? "#fff" : "#4C1D95",
  });
  const etiqueta = { fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#645B7A", minWidth: 92 };
  const fila = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 };
  const caja = { fontFamily: "inherit", fontSize: 14, border: 0, borderRadius: 0, padding: "10px 14px", background: "#F5F2FA", color: "#1F1535", minWidth: 0 };

  return (
    <div style={{ fontFamily: "'Poppins', system-ui, sans-serif", background: "#F5F2FA", color: "#1F1535", minHeight: "100vh", padding: "24px 16px 48px", colorScheme: "light" }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" />
      <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", flexDirection: "column", gap: 18 }}>
        <header>
          <h1 style={{ margin: 0, fontSize: 27, fontWeight: 700 }}>Vacantes de Rocío</h1>
          <p style={{ margin: "6px 0 0", color: "#645B7A", maxWidth: 620 }}>Escribe lo que buscas, separado por comas, y toca Buscar. Salen vacantes reales con empresa, fecha y descripción.</p>
        </header>

        <section style={{ background: "#fff", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={fila}>
            <input value={texto} onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") buscar(); }}
              placeholder="Ejemplo: asistente legal bilingüe, immigration paralegal"
              style={{ ...caja, flex: "1 1 320px" }} />
            <button style={{ ...boton(true), padding: "11px 24px", opacity: terminos.length && !cargando ? 1 : 0.5 }} disabled={!terminos.length || cargando} onClick={buscar}>
              {cargando ? "Buscando..." : "Buscar"}
            </button>
            {texto && <button style={boton(false)} onClick={() => setTexto("")}>Limpiar</button>}
          </div>
          <div style={fila}>
            <span style={etiqueta}>Sugerencias</span>
            <select value="" onChange={(e) => agregar(e.target.value)} style={{ ...boton(false), padding: "8px 12px", maxWidth: "100%" }}>
              <option value="">Elegir una palabra del CV...</option>
              {GRUPOS.map((g) => (
                <optgroup key={g.nombre} label={g.nombre}>
                  {g.palabras.map((t) => <option key={t} value={t}>{t}</option>)}
                </optgroup>
              ))}
            </select>
            <span style={{ fontSize: 12, color: "#645B7A" }}>{terminos.length} de {MAXIMO} búsquedas</span>
          </div>
          <div style={fila}><span style={etiqueta}>Publicadas</span>
            {[[1, "24 horas"], [3, "3 días"], [7, "7 días"]].map(([d, t]) => (
              <button key={d} style={boton(dias === d)} onClick={() => setDias(d)}>{t}</button>
            ))}
          </div>
          <div style={fila}><span style={etiqueta}>Modalidad</span>
            <button style={boton(modo === "remoto")} onClick={() => setModo(modo === "remoto" ? "" : "remoto")}>Remoto / home office</button>
            <button style={boton(modo === "cdmx")} onClick={() => setModo(modo === "cdmx" ? "" : "cdmx")}>Presencial en CDMX</button>
            <span style={{ fontSize: 12, color: "#645B7A" }}>{modo ? "Toca de nuevo para quitarlo" : "Sin elegir: busca solo la palabra"}</span>
          </div>
        </section>

        <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={fila}>
            <p style={{ margin: 0, fontWeight: 600 }}>
              {cargando ? "Buscando vacantes..." : datos ? `${lista.length} ${lista.length === 1 ? "vacante" : "vacantes"}` : "Escribe una búsqueda y toca Buscar."}
            </p>
            {datos && (
              <input value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Filtrar dentro de los resultados"
                style={{ ...caja, background: "#fff", fontSize: 13, flex: "1 1 220px" }} />
            )}
          </div>

          <div style={{ background: "#fff", padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
            <p style={{ margin: 0, fontSize: 12, color: "#645B7A", lineHeight: 1.6 }}>
              <strong>Dónde busca:</strong> en Google Empleos, que junta avisos de LinkedIn, Indeed, Glassdoor, Computrabajo, OCC y páginas de empresas. Cada vacante dice de qué sitio viene. Como la fuente es una sola, puede que falten algunas: abre los mismos criterios directo en cada página con estos enlaces.
            </p>
            {(buscado.terminos || []).map((t) => (
              <div key={t} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 600, minWidth: 0 }}>{t}</span>
                {enlaces(t, buscado.dias, buscado.modo).map(([n, u]) => (
                  <a key={n} href={u} target="_blank" rel="noopener noreferrer" style={{ ...boton(false), textDecoration: "none", padding: "5px 10px", fontSize: 12 }}>{n}</a>
                ))}
              </div>
            ))}
          </div>
          {falla && <p style={{ margin: 0, color: "#9F1239" }}>{falla}</p>}
          {datos && datos.errores && datos.errores.length > 0 && (
            <p style={{ margin: 0, fontSize: 12, color: "#645B7A" }}>Avisos de la fuente: {datos.errores.join(" · ")}</p>
          )}
          {!cargando && datos && lista.length === 0 && (
            <p style={{ margin: 0, color: "#645B7A" }}>No salió ninguna con estos filtros. Prueba 7 días, otras palabras o quitar el filtro de texto.</p>
          )}
          {lista.map((v) => (
            <article key={v.id} style={{ background: "#fff", padding: 18, display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8 }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, minWidth: 0, overflowWrap: "anywhere" }}>{v.titulo}</h2>
                <span style={{ fontSize: 12, fontWeight: 600, color: "#4C1D95", background: "#EBE4F7", padding: "3px 10px" }}>
                  {v.haceDias === null ? "Sin fecha" : v.haceDias === 0 ? "Hoy" : `Hace ${v.haceDias} ${v.haceDias === 1 ? "día" : "días"}`}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: "#645B7A" }}>{[v.empresa, v.lugar].filter(Boolean).join(" · ")}</p>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>{v.descripcion}{v.descripcion.length >= 450 ? "…" : ""}</p>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
                <a href={v.url} target="_blank" rel="noopener noreferrer"
                  style={{ ...boton(true), textDecoration: "none", display: "inline-block" }}>Ver vacante</a>
                <span style={{ fontSize: 11, color: "#645B7A" }}>{v.fuente} · búsqueda: {v.termino}</span>
              </div>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}
