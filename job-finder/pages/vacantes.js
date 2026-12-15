import { useState } from "react";

const GRUPOS = [
  { nombre: "Inmigración",
    es: ["paralegal de inmigración", "asistente legal de inmigración", "asistente paralegal de inmigración", "defensa de deportación", "asilo político", "trámites USCIS"],
    en: ["immigration paralegal", "immigration legal assistant", "removal defense paralegal", "asylum paralegal", "immigration case manager", "USCIS forms", "immigration intake"] },
  { nombre: "Propiedad intelectual",
    es: ["paralegal de propiedad intelectual", "asistente de patentes", "diseños industriales", "marcas y patentes"],
    en: ["intellectual property paralegal", "patent paralegal", "patent docketing", "trademark paralegal", "IP coordinator"] },
  { nombre: "Legal bilingüe",
    es: ["asistente legal bilingüe", "paralegal bilingüe", "asistente jurídica bilingüe", "secretaria jurídica"],
    en: ["bilingual paralegal", "bilingual legal assistant", "legal secretary", "bilingual case manager"] },
  { nombre: "Asistente bilingüe",
    es: ["asistente administrativa bilingüe", "asistente ejecutiva bilingüe", "asistente virtual bilingüe", "coordinadora administrativa"],
    en: ["bilingual administrative assistant", "bilingual executive assistant", "bilingual virtual assistant", "administrative coordinator"] },
  { nombre: "Atención a clientes",
    es: ["atención a clientes bilingüe", "ejecutiva bilingüe", "recepcionista bilingüe"],
    en: ["bilingual customer service", "client services coordinator", "bilingual intake specialist", "customer success bilingual"] },
  { nombre: "Intérprete y traductora",
    es: ["intérprete inglés español", "traductora legal", "traductora bilingüe"],
    en: ["Spanish English interpreter", "legal translator", "OPI VRI interpreter"] },
  { nombre: "Maestra de inglés",
    es: ["maestra de inglés", "tutora de inglés", "instructora de inglés"],
    en: ["English teacher", "ESL teacher", "online English tutor", "corporate English trainer"] },
  { nombre: "Capacitación y RR. HH.",
    es: ["coordinadora de capacitación", "asistente de recursos humanos", "diseño instruccional"],
    en: ["training coordinator", "instructional designer", "HR assistant bilingual"] },
];

const ZONAS = ["Iztapalapa", "Nezahualcóyotl", "Los Reyes La Paz", "Texcoco", "Chimalhuacán", "Ciudad de México"];
const MAXIMO = 4;

export default function Vacantes() {
  const [dias, setDias] = useState(3);
  const [modo, setModo] = useState("remoto");
  const [zona, setZona] = useState("Iztapalapa");
  const [idioma, setIdioma] = useState("both");
  const [grupos, setGrupos] = useState([0]);
  const [sel, setSel] = useState(["paralegal de inmigración", "immigration paralegal"]);
  const [texto, setTexto] = useState("");
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [falla, setFalla] = useState("");

  function alternarGrupo(i) {
    setGrupos((g) => (g.includes(i) ? g.filter((x) => x !== i) : [...g, i]));
  }
  function alternarTermino(t) {
    setSel((s) => (s.includes(t) ? s.filter((x) => x !== t) : s.length >= MAXIMO ? s : [...s, t]));
  }

  const disponibles = [];
  grupos.forEach((i) => {
    if (idioma !== "en") GRUPOS[i].es.forEach((t) => { if (!disponibles.includes(t)) disponibles.push(t); });
    if (idioma !== "es") GRUPOS[i].en.forEach((t) => { if (!disponibles.includes(t)) disponibles.push(t); });
  });
  const terminos = sel.filter((t) => disponibles.includes(t));

  async function buscar() {
    if (!terminos.length) return;
    setCargando(true);
    setFalla("");
    try {
      const p = new URLSearchParams({ days: String(dias), mode: modo, zone: zona, terms: terminos.join("|") });
      const r = await fetch("/api/vacantes?" + p.toString());
      const j = await r.json();
      setDatos(j);
    } catch (e) {
      setFalla("No se pudo consultar. Intenta de nuevo.");
    }
    setCargando(false);
  }

  const f = texto.trim().toLowerCase();
  const lista = (datos ? datos.vacantes : []).filter((v) =>
    !f || (v.titulo + " " + v.empresa + " " + v.descripcion).toLowerCase().includes(f)
  );

  const boton = (activo) => ({
    fontFamily: "inherit", fontSize: 13, fontWeight: 500, border: 0, borderRadius: 0, cursor: "pointer",
    padding: "8px 14px", background: activo ? "#6D28D9" : "#EBE4F7", color: activo ? "#fff" : "#4C1D95",
  });
  const etiqueta = { fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#645B7A", minWidth: 92 };
  const fila = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 };

  return (
    <div style={{ fontFamily: "'Poppins', system-ui, sans-serif", background: "#F5F2FA", color: "#1F1535", minHeight: "100vh", padding: "24px 16px 48px", colorScheme: "light" }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" />
      <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", flexDirection: "column", gap: 18 }}>
        <header>
          <h1 style={{ margin: 0, fontSize: 27, fontWeight: 700 }}>Vacantes de Rocío</h1>
          <p style={{ margin: "6px 0 0", color: "#645B7A", maxWidth: 620 }}>Elige filtros y hasta {MAXIMO} palabras, y toca Buscar. Salen vacantes reales con empresa, fecha y descripción.</p>
        </header>

        <section style={{ background: "#fff", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={fila}><span style={etiqueta}>Publicadas</span>
            {[[1, "24 horas"], [3, "3 días"], [7, "7 días"]].map(([d, t]) => (
              <button key={d} style={boton(dias === d)} onClick={() => setDias(d)}>{t}</button>
            ))}
          </div>
          <div style={fila}><span style={etiqueta}>Modalidad</span>
            <button style={boton(modo === "remoto")} onClick={() => setModo("remoto")}>Remoto / home office</button>
            <button style={boton(modo === "zona")} onClick={() => setModo("zona")}>Presencial zona oriente</button>
            {modo === "zona" && (
              <select value={zona} onChange={(e) => setZona(e.target.value)} style={{ ...boton(false), padding: "8px 12px" }}>
                {ZONAS.map((z) => <option key={z}>{z}</option>)}
              </select>
            )}
          </div>
          <div style={fila}><span style={etiqueta}>Idioma</span>
            {[["both", "Español e inglés"], ["es", "Español"], ["en", "Inglés"]].map(([k, t]) => (
              <button key={k} style={boton(idioma === k)} onClick={() => setIdioma(k)}>{t}</button>
            ))}
          </div>
          <div style={fila}><span style={etiqueta}>Puesto</span>
            {GRUPOS.map((g, i) => (
              <button key={g.nombre} style={boton(grupos.includes(i))} onClick={() => alternarGrupo(i)}>{g.nombre}</button>
            ))}
          </div>
          <div style={fila}><span style={etiqueta}>Palabras</span>
            {disponibles.length === 0 && <span style={{ fontSize: 13, color: "#645B7A" }}>Elige un puesto para ver sus palabras.</span>}
            {disponibles.map((t) => (
              <button key={t} style={boton(terminos.includes(t))} onClick={() => alternarTermino(t)}>{t}</button>
            ))}
          </div>
          <div style={fila}>
            <button style={{ ...boton(true), padding: "10px 22px", opacity: terminos.length && !cargando ? 1 : 0.5 }} disabled={!terminos.length || cargando} onClick={buscar}>
              {cargando ? "Buscando..." : "Buscar"}
            </button>
            <span style={{ fontSize: 12, color: "#645B7A" }}>{terminos.length} de {MAXIMO} palabras elegidas</span>
          </div>
        </section>

        <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={fila}>
            <p style={{ margin: 0, fontWeight: 600 }}>
              {cargando ? "Buscando vacantes..." : datos ? `${lista.length} ${lista.length === 1 ? "vacante" : "vacantes"}` : "Elige palabras y toca Buscar."}
            </p>
            {datos && (
              <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Filtrar dentro de los resultados"
                style={{ fontFamily: "inherit", fontSize: 13, border: 0, borderRadius: 0, padding: "8px 14px", background: "#fff", color: "#1F1535", flex: "1 1 220px", minWidth: 0 }} />
            )}
          </div>
          {falla && <p style={{ margin: 0, color: "#9F1239" }}>{falla}</p>}
          {datos && datos.errores && datos.errores.length > 0 && (
            <p style={{ margin: 0, fontSize: 12, color: "#645B7A" }}>Avisos de las fuentes: {datos.errores.join(" · ")}. HTTP 429 significa que Adzuna ya no deja más llamadas por ahora.</p>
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
