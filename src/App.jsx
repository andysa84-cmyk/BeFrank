// @ts-nocheck
import { useState, useEffect, useRef } from "react";

// ─── BeFrank brand tokens (from actual app screenshots) ───────────────────────
const B = {
  blue:       "#0099CC",
  blueL:      "#E8F6FC",
  blueMid:    "#0077AA",
  blueDark:   "#005580",
  navy:       "#1A3A5C",
  gray50:     "#F7F9FC",
  gray100:    "#EEF2F6",
  gray200:    "#DDE4ED",
  gray400:    "#9AAABB",
  gray600:    "#5A7080",
  green:      "#5BAD6F",
  greenL:     "#EBF7EE",
  amber:      "#F5A623",
  amberL:     "#FEF9EE",
  red:        "#E05A5A",
  redL:       "#FDEAEA",
  white:      "#FFFFFF",
  text:       "#1A3A5C",
  textSub:    "#5A7080",
  befrank:    "#0099CC",  // BeFrank signature blue
};

const S = {
  font: "'Helvetica Neue', Arial, sans-serif",
  radius: "8px",
  radiusSm: "4px",
  shadow: "0 1px 4px rgba(0,0,0,0.08)",
  shadowMd: "0 2px 12px rgba(0,0,0,0.10)",
};

const fmt    = n => Math.round(n).toLocaleString("nl-NL");
const fmtEur = n => "€ " + fmt(n) + ",-";
const fmtM   = n => fmtEur(n) + " bruto/maand";

// ─── Shared pension constants — single source of truth for all screens ────────
// Persona: Thomas de Vries, 32 jaar, Transavia piloot, 7 jaar in dienst
const P = {
  aow:          1113,   // AOW monthly gross (vanaf 67)
  transavia:    1103,   // Transavia employer pension monthly gross (7yr accrual)
  needed:       7500,   // 75% of €120k pilot salary
  salary:       120000, // annual gross pilot salary
  factorA:      1891,   // annual Factor A from UPO (1.875% * pensioengrondslag)
  aowFranchise: 19172,  // 2026 AOW franchise
  yearsToRetire: 35,    // age 32 -> 67
};
P.baseTotal  = P.aow + P.transavia;        // 2216
P.baseTekort = P.needed - P.baseTotal;      // 5284

// Pre-calculated Jaarruimte for P persona (used by screens outside ActivationFlow)
const JR_MONTHLY = Math.round(
  Math.max(0, Math.round(0.30 * Math.min(Math.max(0, P.salary - P.aowFranchise), 137800) - 6.27 * P.factorA)) / 12
); // = 1533 for 32yo pilot

// ─── Mobile detection hook ────────────────────────────────────────────────────
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 640);
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth <= 640);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return isMobile;
}

// ─── Financial calculation helpers ────────────────────────────────────────────
function fvCalc(monthly, annualPct, years) {
  if (years <= 0 || monthly <= 0) return 0;
  const r = annualPct / 100 / 12;
  if (r === 0) return monthly * 12 * years;
  return monthly * ((Math.pow(1 + r, years * 12) - 1) / r);
}
function pmtCalc(pot, annualPct, payoutYears) {
  if (pot <= 0 || payoutYears <= 0) return 0;
  const r = annualPct / 100 / 12;
  const n = payoutYears * 12;
  if (r === 0) return pot / n;
  return pot * r / (1 - Math.pow(1 + r, -n));
}

// ─── BeFrank Logo (matching actual app) ───────────────────────────────────────
function BFLogo({ size = 1 }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <div style={{ display: "flex", gap: 2 }}>
          <div style={{ width: 10 * size, height: 10 * size, background: B.blue }} />
          <div style={{ width: 10 * size, height: 10 * size, background: B.blue, opacity: 0.6 }} />
        </div>
        <div style={{ display: "flex", gap: 2 }}>
          <div style={{ width: 10 * size, height: 10 * size, background: B.blue, opacity: 0.6 }} />
          <div style={{ width: 10 * size, height: 10 * size, background: B.blue, opacity: 0.3 }} />
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
        <span style={{ fontSize: 11 * size, fontWeight: 700, color: B.blue, fontFamily: S.font, letterSpacing: "0.5px" }}>BE</span>
        <span style={{ fontSize: 11 * size, fontWeight: 700, color: B.blue, fontFamily: S.font, letterSpacing: "0.5px" }}>FRANK</span>
      </div>
    </div>
  );
}

function TopBar() {
  return (
    <div style={{ background: B.white, borderBottom: `1px solid ${B.gray200}`, padding: "0 16px", height: 48, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100, boxShadow: S.shadow }}>
      <BFLogo size={1.2} />
      <div style={{ display: "flex", flexDirection: "column", gap: 4, cursor: "pointer" }}>
        {[0,1,2].map(i => <div key={i} style={{ width: 22, height: 2.5, background: B.blue, borderRadius: 2 }} />)}
      </div>
    </div>
  );
}

function Card({ children, style = {}, onClick }) {
  return (
    <div onClick={onClick} style={{ background: B.white, borderRadius: S.radius, boxShadow: S.shadow, padding: "14px", marginBottom: 10, border: `1px solid ${B.gray200}`, cursor: onClick ? "pointer" : "default", ...style }}>
      {children}
    </div>
  );
}

function BlueBtn({ children, onClick, disabled, fullWidth }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      padding: "12px 24px", fontSize: 14, fontWeight: 600, border: "none",
      borderRadius: S.radiusSm, background: disabled ? B.gray200 : B.blue,
      color: disabled ? B.gray400 : B.white, cursor: disabled ? "default" : "pointer",
      fontFamily: S.font, width: fullWidth ? "100%" : "auto",
    }}>{children}</button>
  );
}

function GhostBtn({ children, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: "11px 20px", fontSize: 14, fontWeight: 500,
      border: `1.5px solid ${B.gray200}`, borderRadius: S.radiusSm,
      background: "transparent", color: B.textSub, cursor: "pointer", fontFamily: S.font,
    }}>{children}</button>
  );
}

function LinkBtn({ children, onClick }) {
  return (
    <button onClick={onClick} style={{
      background: "none", border: "none", color: B.blue, fontSize: 14,
      fontWeight: 600, cursor: "pointer", fontFamily: S.font, padding: 0,
      display: "flex", alignItems: "center", gap: 4,
    }}>{children} →</button>
  );
}

function SectionRow({ icon, label, sub, onClick, value }) {
  return (
    <div onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: `1px solid ${B.gray100}`, cursor: onClick ? "pointer" : "default" }}>
      <div style={{ width: 36, height: 36, borderRadius: "50%", background: B.blueL, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 18 }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <p style={{ margin: "0 0 1px", fontSize: 14, fontWeight: 600, color: B.blue, fontFamily: S.font }}>{label}</p>
        {sub && <p style={{ margin: 0, fontSize: 12, color: B.textSub, fontFamily: S.font, lineHeight: 1.4 }}>{sub}</p>}
      </div>
      {value && <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: B.text, fontFamily: S.font }}>{value}</p>}
      {onClick && <span style={{ color: B.blue, fontSize: 16 }}>›</span>}
    </div>
  );
}

function StepDot({ n, active, done }) {
  const bg = done ? B.green : active ? B.blue : B.gray200;
  const tc = done || active ? "#fff" : B.gray400;
  return (
    <div style={{ width: 26, height: 26, borderRadius: "50%", background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      {done ? <span style={{ color: "#fff", fontSize: 13 }}>✓</span> : <span style={{ color: tc, fontSize: 12, fontWeight: 600, fontFamily: S.font }}>{n}</span>}
    </div>
  );
}

function StepRow({ steps, current }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 0, marginBottom: 24 }}>
      {steps.map((s, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : "none" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <StepDot n={i + 1} active={current === i} done={current > i} />
            <span style={{ fontSize: 10, color: current === i ? B.blue : current > i ? B.green : B.gray400, fontFamily: S.font, fontWeight: 500, maxWidth: 55, overflow: "hidden", textOverflow: "ellipsis", textAlign: "center" }}>{s}</span>
          </div>
          {i < steps.length - 1 && <div style={{ flex: 1, height: 1, background: current > i ? B.green : B.gray200, margin: "0 4px", marginBottom: 18 }} />}
        </div>
      ))}
    </div>
  );
}

// ─── BeFrank-style stacked bar chart ──────────────────────────────────────────
// Matches actual BeFrank app: stacked bars per age, AOW at bottom, pension layers above,
// dashed expense line across. Optional box1 layer shown after product activation.
function PensionChart({ box1Monthly = 0 }) {
  // NEEDED is defined globally as P.needed
  const maxVal  = 9500;
  const chartH  = 120;
  const yPad    = 24;
  const leftPad = 38;

  // Each bar: pension income builds up as you approach and pass retirement age
  // box1 is 0 before activation, projected income after
  const bars = [
    { age: 63, aow: 0,    befrank: Math.round(P.transavia * 0.85), box1: box1Monthly > 0 ? Math.round(box1Monthly * 0.5) : 0 },
    { age: 65, aow: 700,  befrank: Math.round(P.transavia * 0.93), box1: box1Monthly > 0 ? Math.round(box1Monthly * 0.7) : 0 },
    { age: 67, aow: P.aow, befrank: P.transavia, box1: box1Monthly },
    { age: 68, aow: P.aow, befrank: P.transavia, box1: box1Monthly },
    { age: 70, aow: P.aow, befrank: P.transavia, box1: box1Monthly },
  ];

  const yLabels = [0, 2000, 4000, 6000, 8000];
  const totalH  = chartH + yPad;

  return (
    <div style={{ fontFamily: S.font }}>
      <p style={{ margin: "0 0 8px", fontSize: 11, color: B.textSub, textAlign: "center" }}>Bedragen zijn bruto per maand</p>

      <div style={{ position: "relative", height: totalH + 16 }}>
        {/* Y axis */}
        <div style={{ position: "absolute", left: leftPad, top: 0, bottom: yPad, width: 1, background: B.gray200 }} />

        {/* Y labels */}
        {yLabels.map(v => (
          <div key={v} style={{ position: "absolute", left: 0, bottom: yPad + (v / maxVal) * chartH - 6, width: leftPad - 4, textAlign: "right" }}>
            <span style={{ fontSize: 9, color: B.gray400 }}>{v === 0 ? "€ 0" : `€ ${v/1000}k`}</span>
          </div>
        ))}

        {/* Horizontal grid lines */}
        {yLabels.slice(1).map(v => (
          <div key={v} style={{ position: "absolute", left: leftPad, right: 0, bottom: yPad + (v / maxVal) * chartH, borderTop: `1px solid ${B.gray100}`, pointerEvents: "none" }} />
        ))}

        {/* Bars */}
        <div style={{ position: "absolute", left: leftPad + 4, right: 0, bottom: yPad, top: 0, display: "flex", alignItems: "flex-end", gap: 6 }}>
          {bars.map((b, i) => {
            const aowH  = (b.aow  / maxVal) * chartH;
            const bfH   = (b.befrank / maxVal) * chartH;
            const b1H   = (b.box1 / maxVal) * chartH;
            const totalBarH = aowH + bfH + b1H;
            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end" }}>
                <div style={{ width: "100%", display: "flex", flexDirection: "column" }}>
                  {/* Box 1 layer — only shown after activation */}
                  {b1H > 0 && (
                    <div style={{ height: b1H, background: "#FF8C42", borderRadius: b1H > 0 && bfH === 0 && aowH === 0 ? "3px 3px 0 0" : "0" }} />
                  )}
                  {/* BeFrank employer pension */}
                  <div style={{ height: bfH, background: B.green, borderRadius: b1H === 0 ? "3px 3px 0 0" : "0" }} />
                  {/* AOW */}
                  <div style={{ height: aowH, background: B.blue }} />
                </div>
                <span style={{ fontSize: 9, color: B.textSub, marginTop: 3 }}>{b.age}</span>
              </div>
            );
          })}
        </div>

        {/* Dashed expense line */}
        <div style={{
          position: "absolute", left: leftPad + 4, right: 0,
          bottom: yPad + (P.needed / maxVal) * chartH,
          borderTop: `1.5px dashed ${B.amber}`, pointerEvents: "none"
        }} />

        {/* Expense label */}
        <div style={{
          position: "absolute", right: 2,
          bottom: yPad + (P.needed / maxVal) * chartH + 3,
          fontSize: 9, color: B.amber, fontWeight: 600
        }}>€ 7,5k</div>

        {/* Leeftijd label */}
        <div style={{ position: "absolute", bottom: 0, left: leftPad, right: 0, textAlign: "center" }}>
          <span style={{ fontSize: 9, color: B.gray400 }}>Leeftijd</span>
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", paddingLeft: leftPad + 4, marginTop: 6 }}>
        {[
          ["AOW",           B.blue,    false],
          ["BeFrank",       B.green,   false],
          ...(box1Monthly > 0 ? [["Box 1 (nieuw)", "#FF8C42", false]] : []),
          ["Uitgaven",      B.amber,   true],
        ].map(([l, c, dashed]) => (
          <div key={l} style={{ display: "flex", alignItems: "center", gap: 4 }}>
            {dashed
              ? <div style={{ width: 14, height: 0, borderTop: `2px dashed ${c}` }} />
              : <div style={{ width: 10, height: 10, background: c, borderRadius: 2, flexShrink: 0 }} />
            }
            <span style={{ fontSize: 10, color: B.textSub }}>{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── INTRO SCREEN ─────────────────────────────────────────────────────────────
function IntroScreen({ onStart }) {
  return (
    <div style={{ minHeight: "100vh", background: B.navy, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: S.font, padding: "24px 16px" }}>
      <div style={{ maxWidth: 520, width: "100%" }}>

        {/* Logo */}
        <div style={{ marginBottom: 40, display: "flex", justifyContent: "center" }}>
          <BFLogo size={2} />
        </div>

        {/* Card */}
        <div style={{ background: B.white, borderRadius: S.radius, padding: "24px 20px", boxShadow: "0 8px 40px rgba(0,0,0,0.2)" }}>

          {/* From label */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: B.blueL, borderRadius: 20, padding: "5px 14px", marginBottom: 24 }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: B.navy, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#fff", fontSize: 12, fontWeight: 700 }}>AT</span>
            </div>
            <span style={{ fontSize: 12, fontWeight: 600, color: B.navy }}>Van Andrew Trythall</span>
          </div>

          <h1 style={{ margin: "0 0 12px", fontSize: 20, fontWeight: 700, color: B.text, lineHeight: 1.3, fontFamily: S.font }}>
            Een visie op het aanvullende pensioenproduct van BeFrank
          </h1>

          <p style={{ margin: "0 0 16px", fontSize: 14, color: B.textSub, lineHeight: 1.7 }}>
            Dit is een werkend prototype dat schetst hoe BeFrank deelnemers op een eenvoudige manier hun <strong style={{ color: B.text }}>pensioengat kunnen dichten</strong> — ontstaan door de Wet toekomst pensioenen.
          </p>

          <p style={{ margin: "0 0 24px", fontSize: 14, color: B.textSub, lineHeight: 1.7 }}>
            Het prototype is volledig functioneel: inclusief Jaarruimte-berekening, MijnPensioenoverzicht XML-integratie en verwacht pensioeninkomen per scenario. De persona is een Transavia-piloot — maar het concept is toepasbaar voor elke BeFrank-werkgever.
          </p>

          {/* Key points */}
          <div style={{ background: B.gray50, borderRadius: S.radiusSm, padding: "16px", marginBottom: 28 }}>
            {[
              "Werkgever betaalt de openingskosten — deelnemer hoeft alleen te activeren",
              "Fiscaal aantrekkelijk — geen Box 3, belasting pas bij uitkering",
              "Volledig binnen de bestaande BeFrank deelnemersomgeving",
              "Blijft van de deelnemer, ook na vertrek bij de werkgever",
            ].map((t, i) => (
              <div key={i} style={{ display: "flex", gap: 10, marginBottom: i < 3 ? 10 : 0, alignItems: "flex-start" }}>
                <div style={{ width: 18, height: 18, borderRadius: "50%", background: B.blue, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                  <span style={{ color: "#fff", fontSize: 10, fontWeight: 700 }}>✓</span>
                </div>
                <span style={{ fontSize: 13, color: B.text, lineHeight: 1.5 }}>{t}</span>
              </div>
            ))}
          </div>

          <button onClick={onStart} style={{
            width: "100%", padding: "14px", background: B.blue, color: "#fff",
            border: "none", borderRadius: S.radiusSm, fontSize: 15, fontWeight: 700,
            cursor: "pointer", fontFamily: S.font, letterSpacing: "-0.2px",
          }}>
            Bekijk het prototype →
          </button>

          <p style={{ margin: "14px 0 0", fontSize: 11, color: B.gray400, textAlign: "center" }}>
            Uitsluitend bedoeld als visie-prototype · Geen financieel advies · Andrew Trythall · 2026
          </p>
        </div>

        {/* Bottom links */}
        <div style={{ display: "flex", justifyContent: "center", gap: 24, marginTop: 20 }}>
          <a href="https://pensioen-tool.vercel.app" target="_blank" rel="noreferrer" style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", textDecoration: "none" }}>
            Pensioenadviseur tool →
          </a>
          <a href="https://www.linkedin.com/in/andrew-trythall" target="_blank" rel="noreferrer" style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", textDecoration: "none" }}>
            LinkedIn →
          </a>
        </div>

      </div>
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
// ─── XML parser — exact working version from pensioen tool ───────────────────
function parsePensionXML(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, "application/xml");
  if (doc.querySelector("parseerror")) throw new Error("Ongeldig XML bestand.");

  const byTag = (root, tag) => {
    const out = []; const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    let n = w.currentNode;
    while (n) { if ((n.localName || n.tagName?.split(":").pop() || "") === tag) out.push(n); n = w.nextNode(); }
    return out;
  };
  const first  = (root, tag) => byTag(root, tag)[0] || null;
  const txt    = (root, tag) => first(root, tag)?.textContent?.trim() || "";
  const num    = (root, tag) => { const v = parseFloat(txt(root, tag).replace(",", ".")); return isNaN(v) ? 0 : v; };

  const ouderdoms = byTag(doc, "OuderdomsPensioen");
  const lifetime  = ouderdoms.find(b => byTag(b, "Overlijden").length > 0) || ouderdoms.at(-1);
  if (!lifetime) throw new Error("Geen pensioengegevens gevonden. Is dit het juiste XML bestand van mijnpensioenoverzicht.nl?");

  const results = [];

  // AOW
  const aowOpbouw      = first(lifetime, "AOWDetailsOpbouw");
  const situatie       = txt(doc, "LevensSituatie");
  const samen          = situatie !== "Alleenstaand";
  const aowOpgebouwd   = aowOpbouw ? num(aowOpbouw, samen ? "OpgebouwdSamenwonend"  : "OpgebouwdAlleenstaand")  : 0;
  const aowTeBereiken  = aowOpbouw ? num(aowOpbouw, samen ? "TeBereikenSamenwonend" : "TeBereikenAlleenstaand") : 0;
  if (aowTeBereiken > 0 || aowOpgebouwd > 0) {
    results.push({ naam: "AOW (Sociale Verzekeringsbank)", soort: "AOW", brutoJaar: Math.round(aowOpgebouwd), brutoJaarTeBereiken: Math.round(aowTeBereiken), brutoMaand: Math.round(aowOpgebouwd / 12) });
  }

  // Employer pensions
  Array.from(lifetime.childNodes).forEach(node => {
    const tag = node.localName || node.tagName || "";
    if (tag !== "Pensioen" && tag !== "IndicatiefPensioen") return;
    const naam      = txt(node, "PensioenUitvoerder");
    const brutoJaar = num(node, "TeBereiken");
    if (!naam || brutoJaar <= 0) return;
    results.push({ naam, soort: tag === "IndicatiefPensioen" ? "Indicatief Pensioen (DC)" : "Pensioen (DB)", brutoJaar: Math.round(brutoJaar), brutoMaand: Math.round(brutoJaar / 12) });
  });

  if (results.length === 0) throw new Error("Geen pensioengegevens gevonden. Is dit het juiste XML bestand van mijnpensioenoverzicht.nl?");
  return results;
}

function DashboardScreen({ onActivate }) {
  const [xmlPots,    setXmlPots]    = useState(null);
  const [xmlError,   setXmlError]   = useState(null);
  const [xmlDragging,setXmlDragging]= useState(false);
  const xmlUploaded = xmlPots !== null;

  // Base pension (what BeFrank knows): AOW + Transavia employer pension
  const BASE_AOW       = P.aow;
  const BASE_TRANSAVIA = P.transavia;
  const NEEDED         = P.needed;

  // If XML loaded, use those totals; otherwise use base amounts
  const xmlTotal     = xmlPots ? xmlPots.reduce((s, p) => s + p.brutoMaand, 0) : 0;
  const pensionTotal = xmlUploaded ? xmlTotal : (BASE_AOW + BASE_TRANSAVIA);
  const tekort       = Math.max(0, NEEDED - pensionTotal);

  function handleXmlFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const pots = parsePensionXML(e.target.result);
        setXmlPots(pots);
        setXmlError(null);
      } catch (err) {
        setXmlError(err.message);
        setXmlPots(null);
      }
    };
    reader.readAsText(file);
  }
  return (
    <div style={{ minHeight: "100vh", background: B.gray50, fontFamily: S.font }}>
      <TopBar />

      {/* Welcome banner — matching app blue banner */}
      <div style={{ background: `linear-gradient(135deg, ${B.blue} 0%, ${B.blueDark} 100%)`, padding: "20px 16px 28px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -20, top: -20, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.08)" }} />
        <div style={{ position: "absolute", right: 20, top: 10, width: 70, height: 70, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
        <p style={{ margin: "0 0 4px", fontSize: 18, fontWeight: 700, color: "#fff" }}>Welkom terug, Thomas</p>
        <p style={{ margin: 0, fontSize: 13, color: "rgba(255,255,255,0.75)" }}>Transavia BV · Pensioen up to date</p>
      </div>

      <div style={{ maxWidth: 580, margin: "0 auto", width: "100%", padding: "0 8px 24px", marginTop: -8 }}>

        {/* Pension income card */}
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 18 }}>💼</span>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: B.blue }}>Mijn verwachte pensioenuitkering</p>
            <span style={{ marginLeft: "auto", color: B.blue, fontSize: 16, cursor: "pointer" }}>?</span>
          </div>

          <PensionChart box1Monthly={0} />

          <div style={{ borderTop: `1px solid ${B.gray200}`, marginTop: 8, paddingTop: 12 }}>
            <p style={{ margin: "0 0 8px", fontSize: 12, color: B.textSub }}>
              Uw pensioen vanaf leeftijd 68 jaar tot zolang u leeft:
              {xmlUploaded && <span style={{ marginLeft: 6, fontSize: 11, color: B.green, fontWeight: 600 }}>● Compleet overzicht</span>}
            </p>
            {(xmlUploaded ? xmlPots : [
              { naam: "Transavia pensioenfonds (7 jaar)", soort: "Werkgever", brutoMaand: BASE_TRANSAVIA },
              { naam: "AOW (SVB)", soort: "AOW", brutoMaand: BASE_AOW },
            ]).map((r, i, arr) => {
              const col = (r.soort === "AOW" || r.naam?.includes("AOW")) ? B.blue : B.green;
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <div style={{ width: 10, height: 10, background: col, borderRadius: "50%", flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: B.text, flex: 1 }}>{r.naam || r.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: B.text }}>{fmtEur(r.brutoMaand || r.amount)}</span>
                </div>
              );
            })}
            <div style={{ borderTop: `1px solid ${B.gray200}`, paddingTop: 8, marginTop: 4, display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: B.text }}>Totaal pensioeninkomen</span>
              <span style={{ fontSize: 14, fontWeight: 700, color: tekort > 0 ? B.red : B.green }}>{fmtEur(pensionTotal)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
              <div>
                <span style={{ fontSize: 13, color: B.red }}>Mijn verwachte uitgaven</span>
                <span style={{ display: "block", fontSize: 11, color: B.gray400 }}>75% van uw huidig salaris (€ 10.000,-/mnd bruto)</span>
              </div>
              <span style={{ fontSize: 13, color: B.red }}>€ -3.200,-</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: tekort > 0 ? B.red : B.green }}>
                {tekort > 0 ? "Tekort na uw uitgaven:" : "✓ Pensioen op orde:"}
              </span>
              <span style={{ fontSize: 13, fontWeight: 700, color: tekort > 0 ? B.red : B.green }}>
                {tekort > 0 ? `€ ${fmt(tekort)},-` : `+ € ${fmt(pensionTotal - NEEDED)},-`}
              </span>
            </div>
            {xmlUploaded && (
              <p style={{ margin: "8px 0 0", fontSize: 11, color: B.textSub }}>
                Gebaseerd op uw MijnPensioenoverzicht XML. Bedragen zijn bruto per maand.
              </p>
            )}
          </div>
          <div style={{ marginTop: 12 }}>
            <LinkBtn onClick={() => {}}>Bewerk mijn pensioenoverzicht</LinkBtn>
          </div>
        </Card>

        {/* ── XML UPLOAD CTA ── */}
        {!xmlUploaded ? (
          <div
            onDragOver={e => { e.preventDefault(); setXmlDragging(true); }}
            onDragLeave={() => setXmlDragging(false)}
            onDrop={e => { e.preventDefault(); setXmlDragging(false); handleXmlFile(e.dataTransfer.files[0]); }}
            style={{ background: xmlDragging ? B.blueL : B.white, border: `1.5px dashed ${xmlDragging ? B.blue : B.gray200}`, borderRadius: S.radius, padding: "16px", marginBottom: 12, transition: "all 0.15s" }}
          >
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ width: 40, height: 40, borderRadius: 8, background: B.blueL, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 22 }}>📄</div>
              <div style={{ flex: 1 }}>
                <p style={{ margin: "0 0 2px", fontSize: 14, fontWeight: 700, color: B.text }}>Krijg een compleet pensioenoverzicht</p>
                <p style={{ margin: 0, fontSize: 13, color: B.textSub, lineHeight: 1.5 }}>Upload uw XML van mijnpensioenoverzicht.nl om ook eerder opgebouwd pensioen te zien — inclusief vorige werkgevers.</p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 12, alignItems: "center" }}>
              <label htmlFor="dash-xml" style={{ padding: "9px 16px", background: B.blue, color: "#fff", borderRadius: S.radiusSm, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: S.font }}>
                XML uploaden
                <input id="dash-xml" type="file" accept=".xml" style={{ display: "none" }} onChange={e => { if (e.target.files[0]) handleXmlFile(e.target.files[0]); }} />
              </label>
              <div style={{ fontSize: 12, color: B.textSub, lineHeight: 1.4 }}>
                <span style={{ display: "block" }}>Log in op <strong>mijnpensioenoverzicht.nl</strong></span>
                <span>→ Download XML → upload hier</span>
              </div>
            </div>
            {xmlError && <p style={{ margin: "8px 0 0", fontSize: 12, color: B.red }}>{xmlError}</p>}
          </div>
        ) : (
          <div style={{ background: B.greenL, border: `1px solid ${B.green}`, borderRadius: S.radius, padding: "12px 14px", marginBottom: 12, display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 22, flexShrink: 0 }}>✅</span>
            <div style={{ flex: 1 }}>
              <p style={{ margin: "0 0 2px", fontSize: 14, fontWeight: 700, color: B.green }}>Pensioenoverzicht geladen</p>
              <p style={{ margin: 0, fontSize: 13, color: "#065F46" }}>Uw volledige pensioensituatie is zichtbaar — inclusief eerder opgebouwd pensioen.</p>
            </div>
            <button onClick={() => { setXmlPots(null); setXmlError(null); }} style={{ fontSize: 12, color: B.green, background: "none", border: "none", cursor: "pointer", fontFamily: S.font, textDecoration: "underline", flexShrink: 0 }}>Verwijder</button>
          </div>
        )}

        {/* ── CTA CARD ── */}
        <div style={{ background: `linear-gradient(135deg, ${B.blue} 0%, ${B.blueDark} 100%)`, borderRadius: S.radius, padding: "18px 16px", marginBottom: 12, boxShadow: S.shadowMd }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 14 }}>
            <div style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 20 }}>💡</div>
            <div>
              <p style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 700, color: "#fff" }}>Uw aanvullende pensioenproduct staat klaar — activeer het nu</p>
              <p style={{ margin: "0 0 10px", fontSize: 13, color: "rgba(255,255,255,0.75)", lineHeight: 1.4 }}>Transavia heeft de openingskosten al betaald. U hoeft het alleen nog maar te activeren.</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 5, marginBottom: 4 }}>
                {[
                  "✅ Geen openingskosten — Transavia betaalt dit voor u",
                  "💎 Goedkoper dan elders — collectief Transavia-contract",
                  "💰 Fiscaal aantrekkelijk — geen Box 3, belasting pas bij uitkering",
                  "🚀 Blijft van u, ook als u Transavia verlaat",
                ].map((t, i) => (
                  <span key={i} style={{ fontSize: 13, color: "rgba(255,255,255,0.85)", lineHeight: 1.4 }}>{t}</span>
                ))}
              </div>
            </div>
          </div>
          <button onClick={onActivate} style={{ width: "100%", padding: "12px", background: B.white, color: B.blue, fontWeight: 700, fontSize: 14, border: "none", borderRadius: S.radiusSm, cursor: "pointer", fontFamily: S.font }}>
            Activeer mijn product →
          </button>
        </div>

        {/* Pension data card */}
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 18 }}>📋</span>
            <LinkBtn onClick={() => {}}>Mijn pensioengegevens</LinkBtn>
          </div>
          <p style={{ margin: "0 0 4px", fontSize: 13, color: B.textSub }}>De pensioenpremie bedraagt per jaar</p>
          <p style={{ margin: "0 0 8px", fontSize: 14, fontWeight: 700, color: B.text }}>€ 2.009,31 bruto</p>
          <p style={{ margin: "0 0 4px", fontSize: 13, color: B.textSub }}>De extra pensioenpremie die u zelf per jaar bijdraagt is</p>
          <p style={{ margin: "0 0 8px", fontSize: 14, fontWeight: 700, color: B.text }}>€ 0,- bruto</p>
          <p style={{ margin: 0, fontSize: 13, color: B.textSub }}>Deze inleg beleggen we automatisch voor u.</p>
        </Card>

        {/* Quick links — matching app's bottom section links */}
        <Card style={{ padding: "8px 16px" }}>
          {[
            { icon: "♿", label: "Arbeidsongeschiktheid →", sub: "Bij arbeidsongeschiktheid wordt uw pensioenregeling voortgezet." },
            { icon: "🕊️", label: "Overlijden →", sub: "Heeft u een partner? Dan ontvangt hij/zij vanaf uw overlijden € 10.513,- bruto per jaar" },
            { icon: "🏖️", label: "Pensioneren →", sub: null },
            { icon: "👥", label: "Relaties / Kinderen →", sub: null },
          ].map((r, i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "12px 0", borderBottom: i < 3 ? `1px solid ${B.gray100}` : "none" }}>
              <span style={{ fontSize: 20, flexShrink: 0, marginTop: 2 }}>{r.icon}</span>
              <div>
                <p style={{ margin: "0 0 2px", fontSize: 14, fontWeight: 600, color: B.blue, fontFamily: S.font }}>{r.label}</p>
                {r.sub && <p style={{ margin: 0, fontSize: 12, color: B.textSub, lineHeight: 1.4 }}>{r.sub}</p>}
              </div>
            </div>
          ))}
        </Card>

        {/* Feedback tab (matching app) */}
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <div style={{ background: B.blue, padding: "6px 12px", borderRadius: "4px 4px 0 0", display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 14 }}>👍</span>
            <span style={{ fontSize: 11, color: "#fff", fontWeight: 600, fontFamily: S.font }}>UW MENING</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── PROPOSITION ──────────────────────────────────────────────────────────────
function PropositionScreen({ onStart }) {
  return (
    <div style={{ minHeight: "100vh", background: B.gray50, fontFamily: S.font }}>
      <TopBar />
      <div style={{ maxWidth: 580, margin: "0 auto", width: "100%", padding: "12px 8px 24px" }}>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <button onClick={() => {}} style={{ background: "none", border: "none", color: B.blue, fontSize: 14, cursor: "pointer", fontFamily: S.font, display: "flex", alignItems: "center", gap: 4 }}>
            ← Mijn pensioen
          </button>
        </div>

        <Card style={{ background: `linear-gradient(135deg, ${B.blue} 0%, ${B.blueDark} 100%)`, border: "none", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <span style={{ fontSize: 28 }}>✈️</span>
            <div>
              <p style={{ margin: "0 0 2px", fontSize: 16, fontWeight: 700, color: "#fff" }}>BeFrank & Transavia</p>
              <p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.75)" }}>Collectief Box 1 Pensioenproduct</p>
            </div>
          </div>
          <p style={{ margin: 0, fontSize: 14, color: "rgba(255,255,255,0.9)", lineHeight: 1.6 }}>
            Transavia heeft de openingskosten al betaald en uw aanvullende pensioenproduct klaarstaan. U hoeft het alleen nog maar te activeren. Dat is alles — uw pensioenopbouw start direct.
          </p>
        </Card>

        <Card>
          <p style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700, color: B.text }}>Voordelen</p>
          {[
            { icon: "💰", title: "Fiscaal aantrekkelijk", sub: "U betaalt geen Box 3 vermogensbelasting over de opbouw. Inkomstenbelasting pas bij uitkering — en dan vaak tegen een lager tarief" },
            { icon: "⚡", title: "Transavia betaalt de openingskosten", sub: "Uw werkgever heeft de openingskosten al voldaan. U stapt in zonder kosten en profiteert direct van de collectieve voorwaarden." },
            { icon: "🎯", title: "Sluit jouw pensioengat", sub: `Vul je tekort van ${fmtEur(P.baseTekort)} per maand aan op jouw eigen tempo` },
            { icon: "🔄", title: "Maandelijks aanpasbaar", sub: "Pas je inleg elke maand aan via de app" },
            { icon: "💎", title: "Voordeliger dan elders", sub: "Dankzij het collectieve contract van Transavia met BeFrank betaal je lagere kosten dan bij een individueel product — zonder instapkosten" },
            { icon: "📊", title: "Één overzicht voor al uw pensioen", sub: "AOW, werkgeverspensioen én uw extra opbouw in één app — altijd inzicht in uw complete pensioensituatie" },
            { icon: "🚀", title: "Blijft van u, ook na Transavia", sub: "Het product blijft actief als u van baan wisselt. U kunt gewoon blijven inleggen vanuit uw nieuwe salaris — uw pensioenopbouw stopt niet" },
          ].map((b, i) => (
            <div key={i} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: i < 3 ? `1px solid ${B.gray100}` : "none" }}>
              <span style={{ fontSize: 20, flexShrink: 0 }}>{b.icon}</span>
              <div>
                <p style={{ margin: "0 0 2px", fontSize: 14, fontWeight: 600, color: B.text }}>{b.title}</p>
                <p style={{ margin: 0, fontSize: 12, color: B.textSub, lineHeight: 1.4 }}>{b.sub}</p>
              </div>
            </div>
          ))}
        </Card>

        <Card style={{ background: B.blueL, border: `1px solid ${B.blue}` }}>
          <p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 700, color: B.blue, textTransform: "uppercase", letterSpacing: "0.05em" }}>Activeren in 4 stappen</p>
          <p style={{ margin: "0 0 12px", fontSize: 12, color: B.textSub }}>Uw aanvullende pensioenproduct staat klaar. Alles wat u nodig heeft om te starten:</p>
          {[
            { n: 1, label: "Kennis & ervaring", sub: "Korte zelfverklaring — 1 minuut" },
            { n: 2, label: "Inleg kiezen", sub: "Selecteer je maandbedrag" },
            { n: 3, label: "Bevestigen & akkoord", sub: "Overzicht en activeren" },
          ].map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: i < 2 ? `1px solid ${B.blue}22` : "none" }}>
              <div style={{ width: 26, height: 26, borderRadius: "50%", background: B.blue, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <span style={{ color: "#fff", fontWeight: 700, fontSize: 13, fontFamily: S.font }}>{s.n}</span>
              </div>
              <div>
                <p style={{ margin: "0 0 1px", fontSize: 14, fontWeight: 600, color: B.text }}>{s.label}</p>
                <p style={{ margin: 0, fontSize: 12, color: B.textSub }}>{s.sub}</p>
              </div>
            </div>
          ))}
        </Card>

        <BlueBtn fullWidth onClick={onStart}>Activeer mijn product →</BlueBtn>
        <p style={{ textAlign: "center", margin: "10px 0 0", fontSize: 11, color: B.textSub }}>Dit product is een fiscaal lijfrenteproduct (Box 1). Raadpleeg uw financieel adviseur voor persoonlijk advies.</p>
      </div>
    </div>
  );
}

// ─── ACTIVATION FLOW ──────────────────────────────────────────────────────────
// Steps: 0=Jaarruimte, 1=Inleg, 2=Kennis&Ervaring, 3=Bevestigen
function ActivationFlow({ onDone }) {
  const [step, setStep] = useState(0);

  // Step 0 — Jaarruimte
  // Transavia average salary €52,000, Factor A €1,800 → Jaarruimte ≈ €3,830/yr = €319/mnd
  const [workedAtTransavia, setWorkedAtTransavia] = useState(null); // "yes" | "no" | "confirmed"
  const [fullYear,          setFullYear]           = useState(null); // "yes" | "no"
  const [otherBox1,         setOtherBox1]          = useState(null); // "yes" | "no"
  const [otherBox1Amount,   setOtherBox1Amount]    = useState("");

  // Embedded Jaarruimte calculator (shown when workedAtTransavia === "no")
  const [calcIncome,   setCalcIncome]   = useState("");
  const [calcFactorA,  setCalcFactorA]  = useState("");
  const [calcOtherB1,  setCalcOtherB1]  = useState("");
  const calcGrondslag  = calcIncome ? Math.min(Math.max(0, parseFloat(calcIncome) - 19172), 137800) : 0;
  const calcJaarruimte = calcIncome && calcFactorA !== ""
    ? Math.max(0, Math.round(0.30 * calcGrondslag - 6.27 * (parseFloat(calcFactorA) || 0) - (parseFloat(calcOtherB1) || 0) * 12))
    : null;
  const calcJaarruimteMonthly = calcJaarruimte !== null ? Math.round(calcJaarruimte / 12) : null;
  const [onlyTransavia,     setOnlyTransavia]      = useState(null); // "yes" | "no"

  const SALARY        = P.salary;
  const FACTOR_A      = P.factorA;
  const AOW_FRANCHISE = P.aowFranchise;

  const rawJaarruimte     = Math.max(0, Math.round(0.30 * Math.min(Math.max(0, SALARY - AOW_FRANCHISE), 137800) - 6.27 * FACTOR_A));
  const partYearFactor    = fullYear === "no" ? 0.75 : 1; // rough 9/12 months if not full year
  const otherBox1Used     = otherBox1 === "yes" ? (parseFloat(otherBox1Amount) || 0) * 12 : 0;
  const jaarruimte        = Math.max(0, Math.round(rawJaarruimte * partYearFactor - otherBox1Used));
  const jaarruimteMonthly = Math.round(jaarruimte / 12);

  // Does the simple path apply? Full year + only Transavia + no other Box 1
  const isSimplePath = workedAtTransavia === "yes" && fullYear !== null && otherBox1 !== null && onlyTransavia !== null;
  const canAutoCalculate = isSimplePath;
  const hasComplexity = fullYear === "no" || otherBox1 === "yes" || onlyTransavia === "no";

  // Step 1 — Contribution
  const [contribution, setContribution] = useState(null);
  const [customAmount, setCustomAmount] = useState("");
  const contrib      = contribution === "custom" ? (parseFloat(customAmount) || 0) : (contribution ? parseInt(contribution) : 0);
  const taxSaving    = Math.round(contrib * 0.369);
  const netCost      = contrib - taxSaving;
  const withinJr     = workedAtTransavia === "yes" ? contrib <= jaarruimteMonthly : true;

  // Step 2 — K&E
  const [hadLijfrente,   setHadLijfrente]   = useState(null); // "yes" | "no"
  const [knowsRestrict,  setKnowsRestrict]  = useState(null); // "yes" | "no"
  const keCorrect  = hadLijfrente !== null && knowsRestrict === "yes";
  const keAnswered = hadLijfrente !== null && knowsRestrict !== null;

  // Step 3 — Confirm
  const [xmlLoaded, setXmlLoaded] = useState(false);
  const [agreed,    setAgreed]    = useState(false);

  const steps = ["Jaarruimte", "Inleg kiezen", "Kennis & ervaring", "Bevestigen"];

  function YesNoBtn({ label, selected, onClick }) {
    return (
      <div onClick={onClick} style={{ flex: 1, padding: "12px", border: `1.5px solid ${selected ? B.blue : B.gray200}`, borderRadius: S.radiusSm, cursor: "pointer", background: selected ? B.blueL : B.white, textAlign: "center" }}>
        <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: selected ? B.blue : B.text }}>{label}</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: B.gray50, fontFamily: S.font }}>
      <TopBar />
      <div style={{ maxWidth: 540, margin: "0 auto", width: "100%", padding: "12px 8px 24px" }}>
        <StepRow steps={steps} current={step} />

        {/* ── STEP 0: JAARRUIMTE ── */}
        {step === 0 && (
          <Card>
            <p style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 700, color: B.text }}>Controleer uw Jaarruimte</p>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: B.textSub, lineHeight: 1.5 }}>
              De Jaarruimte is uw jaarlijkse fiscale ruimte voor extra pensioenopbouw. We stellen u 3 korte vragen om te bepalen of we dit automatisch kunnen berekenen.
            </p>

            {/* Q1: Worked at Transavia? */}
            <div style={{ background: B.blueL, border: `1px solid ${B.blue}`, borderRadius: S.radiusSm, padding: "14px 16px", marginBottom: 12 }}>
              <p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 700, color: B.blue }}>1. Was Transavia vorig jaar uw werkgever?</p>
              <p style={{ margin: "0 0 10px", fontSize: 12, color: B.textSub }}>We gebruiken uw Transavia-salaris en Factor A om de berekening te maken.</p>
              <div style={{ display: "flex", gap: 10 }}>
                <YesNoBtn label="Ja" selected={workedAtTransavia === "yes"} onClick={() => setWorkedAtTransavia("yes")} />
                <YesNoBtn label="Nee / Niet meer" selected={workedAtTransavia === "no"} onClick={() => { setWorkedAtTransavia("no"); setFullYear(null); setOtherBox1(null); setOnlyTransavia(null); }} />
              </div>
            </div>

            {/* Q2: Full year? — only shown when Q1 = yes */}
            {workedAtTransavia === "yes" && (
              <div style={{ background: B.blueL, border: `1px solid ${B.blue}`, borderRadius: S.radiusSm, padding: "14px 16px", marginBottom: 12 }}>
                <p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 700, color: B.blue }}>2. Werkte u het hele jaar bij Transavia?</p>
                <p style={{ margin: "0 0 10px", fontSize: 12, color: B.textSub }}>Dit bepaalt of we een volledig of gedeeltelijk jaarsalaris moeten gebruiken.</p>
                <div style={{ display: "flex", gap: 10 }}>
                  <YesNoBtn label="Ja, heel jaar" selected={fullYear === "yes"} onClick={() => setFullYear("yes")} />
                  <YesNoBtn label="Nee, een deel van het jaar" selected={fullYear === "no"} onClick={() => setFullYear("no")} />
                </div>
                {fullYear === "no" && (
                  <p style={{ margin: "8px 0 0", fontSize: 12, color: B.amber }}>⚠ We passen de berekening aan op basis van een geschat gedeeltelijk jaar.</p>
                )}
              </div>
            )}

            {/* Q3: Only source of income? */}
            {workedAtTransavia === "yes" && fullYear !== null && (
              <div style={{ background: B.blueL, border: `1px solid ${B.blue}`, borderRadius: S.radiusSm, padding: "14px 16px", marginBottom: 12 }}>
                <p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 700, color: B.blue }}>3. Was Transavia uw enige inkomstenbron?</p>
                <p style={{ margin: "0 0 10px", fontSize: 12, color: B.textSub }}>Bijv. geen freelance-inkomsten, tweede werkgever of uitkering naast Transavia.</p>
                <div style={{ display: "flex", gap: 10 }}>
                  <YesNoBtn label="Ja, alleen Transavia" selected={onlyTransavia === "yes"} onClick={() => setOnlyTransavia("yes")} />
                  <YesNoBtn label="Nee, ook andere inkomsten" selected={onlyTransavia === "no"} onClick={() => setOnlyTransavia("no")} />
                </div>
                {onlyTransavia === "no" && (
                  <p style={{ margin: "8px 0 0", fontSize: 12, color: B.amber }}>⚠ Andere inkomsten kunnen uw Jaarruimte beïnvloeden. We berekenen een indicatie.</p>
                )}
              </div>
            )}

            {/* Q4: Other Box 1 deposits? */}
            {workedAtTransavia === "yes" && fullYear !== null && onlyTransavia !== null && (
              <div style={{ background: B.blueL, border: `1px solid ${B.blue}`, borderRadius: S.radiusSm, padding: "14px 16px", marginBottom: 16 }}>
                <p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 700, color: B.blue }}>4. Heeft u dit jaar al geld ingelegd in een ander Box 1 product?</p>
                <p style={{ margin: "0 0 10px", fontSize: 12, color: B.textSub }}>Bijv. bij Brand New Day, Centraal Beheer of een andere aanbieder. Dit verlaagt uw resterende Jaarruimte.</p>
                <div style={{ display: "flex", gap: 10, marginBottom: otherBox1 === "yes" ? 10 : 0 }}>
                  <YesNoBtn label="Nee" selected={otherBox1 === "no"} onClick={() => { setOtherBox1("no"); setOtherBox1Amount(""); }} />
                  <YesNoBtn label="Ja" selected={otherBox1 === "yes"} onClick={() => setOtherBox1("yes")} />
                </div>
                {otherBox1 === "yes" && (
                  <div>
                    <p style={{ margin: "8px 0 6px", fontSize: 12, color: B.textSub }}>Hoeveel legt u daar per maand in?</p>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, background: B.white, border: `1px solid ${B.gray200}`, borderRadius: 4, padding: "8px 10px", maxWidth: 200 }}>
                      <span style={{ fontSize: 14, color: B.textSub }}>€</span>
                      <input type="number" value={otherBox1Amount} onChange={e => setOtherBox1Amount(e.target.value)} placeholder="bijv. 150" style={{ border: "none", outline: "none", fontSize: 14, fontFamily: S.font, color: B.text, background: "transparent", width: "100%" }} />
                      <span style={{ fontSize: 13, color: B.textSub }}>/mnd</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Result: auto-calculated */}
            {canAutoCalculate && (
              <div style={{ marginBottom: 16 }}>
                {hasComplexity && (
                  <div style={{ background: B.amberL, border: `1px solid ${B.amber}`, borderRadius: S.radiusSm, padding: "10px 14px", marginBottom: 10 }}>
                    <p style={{ margin: 0, fontSize: 12, color: "#92400E", lineHeight: 1.5 }}>
                      ⚠ Uw situatie heeft afwijkingen van de standaard. De onderstaande berekening is een indicatie. Voor een exacte berekening, raadpleeg de Belastingdienst.
                    </p>
                  </div>
                )}
                <div style={{ background: B.greenL, border: `1px solid ${B.green}`, borderRadius: S.radiusSm, padding: "14px 16px" }}>
                  <p style={{ margin: "0 0 4px", fontSize: 12, color: "#065F46", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {hasComplexity ? "Indicatieve Jaarruimte 2025" : "Berekende Jaarruimte 2025"}
                  </p>
                  <p style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 700, color: B.green }}>
                    € {jaarruimte.toLocaleString("nl-NL")},-
                    <span style={{ fontSize: 14, fontWeight: 400, marginLeft: 6 }}>per jaar</span>
                  </p>
                  <p style={{ margin: "0 0 8px", fontSize: 13, color: "#065F46" }}>
                    = <strong>€ {jaarruimteMonthly},-/maand</strong> fiscaal aantrekkelijk in te leggen
                  </p>
                  <div style={{ borderTop: `1px solid ${B.green}22`, paddingTop: 8 }}>
                    {[
                      ["Bruto salaris Transavia", `€ ${SALARY.toLocaleString("nl-NL")},-`],
                      ...(fullYear === "no" ? [["Partieel jaar (schatting 9/12)", `× ${partYearFactor}`]] : []),
                      ["Factor A (UPO Transavia)", `€ ${FACTOR_A.toLocaleString("nl-NL")},-`],
                      ...(otherBox1 === "yes" && otherBox1Amount ? [["Al ingelegd elders", `− € ${(parseFloat(otherBox1Amount) * 12).toLocaleString("nl-NL")},-/jaar`]] : []),
                      ["Formule", `30% × premiegrondslag − 6,27 × Factor A`],
                    ].map(([l, v]) => (
                      <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "3px 0" }}>
                        <span style={{ fontSize: 12, color: "#065F46" }}>{l}</span>
                        <span style={{ fontSize: 12, fontWeight: 600, color: B.green }}>{v}</span>
                      </div>
                    ))}
                  </div>
                  {jaarruimteMonthly >= 100 && (
                    <p style={{ margin: "10px 0 0", fontSize: 13, color: "#065F46", background: "#C8EFE0", borderRadius: 4, padding: "8px 10px" }}>
                      ✓ U heeft ruim voldoende Jaarruimte voor de aanbevolen inleg van <strong>€ 100,-/mnd</strong>.
                    </p>
                  )}
                  {jaarruimteMonthly > 0 && jaarruimteMonthly < 100 && (
                    <p style={{ margin: "10px 0 0", fontSize: 13, color: B.amber, background: B.amberL, borderRadius: 4, padding: "8px 10px" }}>
                      ⚠ Uw resterende Jaarruimte is € {jaarruimteMonthly},-/mnd. De aanbevolen inleg wordt aangepast.
                    </p>
                  )}
                  {jaarruimteMonthly === 0 && (
                    <p style={{ margin: "10px 0 0", fontSize: 13, color: B.red, background: B.redL, borderRadius: 4, padding: "8px 10px" }}>
                      ⚠ Uw Jaarruimte is volledig benut. U kunt toch deelnemen buiten de Jaarruimte, maar zonder fiscaal voordeel.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Manual path — embedded Jaarruimte calculator */}
            {workedAtTransavia === "no" && (
              <div style={{ border: `1px solid ${B.gray200}`, borderRadius: S.radiusSm, overflow: "hidden", marginBottom: 16 }}>
                <div style={{ background: B.navy, padding: "12px 16px" }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#fff" }}>Bereken uw Jaarruimte 2026</p>
                  <p style={{ margin: "2px 0 0", fontSize: 12, color: "rgba(255,255,255,0.65)" }}>Vul uw gegevens in — de berekening gebeurt direct</p>
                </div>
                <div style={{ padding: "14px 16px", background: B.white, display: "grid", gap: 12 }}>

                  <div>
                    <p style={{ margin: "0 0 4px", fontSize: 12, fontWeight: 600, color: B.textSub, textTransform: "uppercase", letterSpacing: "0.04em" }}>Bruto jaarsalaris</p>
                    <p style={{ margin: "0 0 6px", fontSize: 12, color: B.textSub }}>Uw totale bruto salaris — te vinden op uw jaaropgave</p>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, border: `1px solid ${B.gray200}`, borderRadius: S.radiusSm, padding: "8px 12px" }}>
                      <span style={{ fontSize: 14, color: B.textSub }}>€</span>
                      <input type="number" value={calcIncome} onChange={e => setCalcIncome(e.target.value)} placeholder="bijv. 52.000" style={{ border: "none", outline: "none", fontSize: 14, fontFamily: S.font, color: B.text, background: "transparent", width: "100%" }} />
                    </div>
                    {calcIncome && <p style={{ margin: "4px 0 0", fontSize: 11, color: B.textSub }}>Premiegrondslag: € {calcGrondslag.toLocaleString("nl-NL")},-</p>}
                  </div>

                  <div>
                    <p style={{ margin: "0 0 4px", fontSize: 12, fontWeight: 600, color: B.textSub, textTransform: "uppercase", letterSpacing: "0.04em" }}>Factor A — pensioenaangroei per jaar</p>
                    <p style={{ margin: "0 0 6px", fontSize: 12, color: B.textSub }}>Staat op uw UPO (Uniform Pensioenoverzicht) van uw pensioenfonds. Geen werkgeverspensioen? Vul 0 in.</p>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, border: `1px solid ${B.gray200}`, borderRadius: S.radiusSm, padding: "8px 12px" }}>
                      <span style={{ fontSize: 14, color: B.textSub }}>€</span>
                      <input type="number" value={calcFactorA} onChange={e => setCalcFactorA(e.target.value)} placeholder="bijv. 800" style={{ border: "none", outline: "none", fontSize: 14, fontFamily: S.font, color: B.text, background: "transparent", width: "100%" }} />
                    </div>
                  </div>

                  <div>
                    <p style={{ margin: "0 0 4px", fontSize: 12, fontWeight: 600, color: B.textSub, textTransform: "uppercase", letterSpacing: "0.04em" }}>Al ingelegd in ander Box 1 product dit jaar?</p>
                    <p style={{ margin: "0 0 6px", fontSize: 12, color: B.textSub }}>Bijv. bij Brand New Day, Centraal Beheer. Laat leeg als dit niet van toepassing is.</p>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, border: `1px solid ${B.gray200}`, borderRadius: S.radiusSm, padding: "8px 12px" }}>
                      <span style={{ fontSize: 14, color: B.textSub }}>€</span>
                      <input type="number" value={calcOtherB1} onChange={e => setCalcOtherB1(e.target.value)} placeholder="0" style={{ border: "none", outline: "none", fontSize: 14, fontFamily: S.font, color: B.text, background: "transparent", width: "100%" }} />
                      <span style={{ fontSize: 13, color: B.textSub }}>/mnd</span>
                    </div>
                  </div>

                  {/* Result */}
                  {calcJaarruimte !== null && (
                    <div style={{ background: calcJaarruimte > 0 ? B.greenL : B.redL, border: `1px solid ${calcJaarruimte > 0 ? B.green : B.red}`, borderRadius: S.radiusSm, padding: "14px" }}>
                      <p style={{ margin: "0 0 2px", fontSize: 12, fontWeight: 600, color: calcJaarruimte > 0 ? "#065F46" : B.red, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                        Uw Jaarruimte 2026
                      </p>
                      <p style={{ margin: "0 0 4px", fontSize: 24, fontWeight: 700, color: calcJaarruimte > 0 ? B.green : B.red }}>
                        € {calcJaarruimte.toLocaleString("nl-NL")},-
                        <span style={{ fontSize: 13, fontWeight: 400, marginLeft: 6 }}>per jaar</span>
                      </p>
                      <p style={{ margin: "0 0 8px", fontSize: 13, color: calcJaarruimte > 0 ? "#065F46" : B.red }}>
                        = <strong>€ {calcJaarruimteMonthly},-/maand</strong>
                        {calcJaarruimte > 0 ? " fiscaal aantrekkelijk in te leggen" : " — Jaarruimte volledig benut"}
                      </p>
                      <div style={{ background: "rgba(255,255,255,0.6)", borderRadius: 4, padding: "8px 10px", fontSize: 12, color: calcJaarruimte > 0 ? "#065F46" : B.red }}>
                        30% × € {calcGrondslag.toLocaleString("nl-NL")} − 6,27 × € {(parseFloat(calcFactorA)||0).toLocaleString("nl-NL")}
                        {calcOtherB1 ? ` − € ${((parseFloat(calcOtherB1)||0)*12).toLocaleString("nl-NL")}` : ""} = € {calcJaarruimte.toLocaleString("nl-NL")},-
                      </div>
                      {calcJaarruimte > 0 && (
                        <button
                          onClick={() => setWorkedAtTransavia("confirmed")}
                          style={{ marginTop: 10, width: "100%", padding: "10px", background: B.green, color: "#fff", border: "none", borderRadius: S.radiusSm, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: S.font }}
                        >
                          Gebruik deze Jaarruimte (€ {calcJaarruimteMonthly},-/mnd) →
                        </button>
                      )}
                      {calcJaarruimte === 0 && (
                        <button
                          onClick={() => setWorkedAtTransavia("confirmed")}
                          style={{ marginTop: 10, width: "100%", padding: "10px", background: B.amber, color: "#fff", border: "none", borderRadius: S.radiusSm, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: S.font }}
                        >
                          Toch doorgaan (buiten Jaarruimte, geen fiscaal voordeel)
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {workedAtTransavia === "confirmed" && (
              <div style={{ background: B.greenL, border: `1px solid ${B.green}`, borderRadius: S.radiusSm, padding: "12px 14px", marginBottom: 16 }}>
                <p style={{ margin: "0 0 2px", fontSize: 13, fontWeight: 700, color: "#065F46" }}>✓ Jaarruimte bevestigd</p>
                <p style={{ margin: 0, fontSize: 13, color: "#065F46" }}>
                  {calcJaarruimteMonthly !== null
                    ? `Uw beschikbare Jaarruimte: € ${calcJaarruimteMonthly},-/maand fiscaal aantrekkelijk.`
                    : "U heeft bevestigd dat u voldoende Jaarruimte heeft."}
                </p>
              </div>
            )}

            <BlueBtn fullWidth onClick={() => setStep(1)} disabled={!canAutoCalculate && workedAtTransavia !== "confirmed"}>Volgende →</BlueBtn>
          </Card>
        )}

        {/* ── STEP 1: INLEG ── */}
        {step === 1 && (() => {
          const sliderMax           = jaarruimteMonthly > 0 ? jaarruimteMonthly : 500;
          const sliderVal           = contrib > 0 ? contrib : 0;
          const box1IncomeAtContrib = contrib > 0 ? Math.round(pmtCalc(fvCalc(contrib, 4.5, P.yearsToRetire), 3.1, 20)) : 0;
          const newTotal            = P.baseTotal + box1IncomeAtContrib;
          const remainingTekort     = Math.max(0, P.needed - newTotal);
          const gapClosed           = contrib > 0 ? Math.min(100, Math.round((box1IncomeAtContrib / P.baseTekort) * 100)) : 0;
          const barColor            = gapClosed >= 100 ? B.green : gapClosed >= 50 ? B.blue : B.amber;

          return (
          <Card>
            <p style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 700, color: B.text }}>Kies uw maandelijkse inleg</p>
            <p style={{ margin: "0 0 14px", fontSize: 13, color: B.textSub }}>
              Verschuif de slider om te zien hoeveel van uw pensioengat u kunt dichten. Fiscaal aftrekbaar tot uw Jaarruimte van <strong style={{ color: B.blue }}>€ {sliderMax},-/mnd</strong>.
            </p>

            {/* Big amount display */}
            <div style={{ textAlign: "center", marginBottom: 8 }}>
              <p style={{ margin: 0, fontSize: 44, fontWeight: 700, color: B.blue, lineHeight: 1, fontFamily: S.font }}>
                € {contrib > 0 ? contrib : 0}
              </p>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: B.textSub }}>per maand bruto</p>
              {contrib > 0 && (
                <p style={{ margin: "4px 0 0", fontSize: 13, color: B.green }}>
                  Netto kosten: <strong>€ {netCost},-/mnd</strong> na belastingteruggave
                </p>
              )}
            </div>

            {/* Slider */}
            <div style={{ padding: "8px 4px 20px" }}>
              <style>{`
                .jr-slider { -webkit-appearance: none; appearance: none; width: 100%; height: 6px; border-radius: 3px; outline: none; cursor: pointer; }
                .jr-slider::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 24px; height: 24px; border-radius: 50%; background: ${B.blue}; cursor: pointer; box-shadow: 0 2px 6px rgba(0,153,204,0.4); }
                .jr-slider::-moz-range-thumb { width: 24px; height: 24px; border-radius: 50%; background: ${B.blue}; cursor: pointer; border: none; }
              `}</style>
              <input
                type="range"
                className="jr-slider"
                min={10}
                max={sliderMax}
                step={10}
                value={sliderVal || 10}
                onChange={e => { setContribution("custom"); setCustomAmount(e.target.value); }}
                style={{ background: `linear-gradient(to right, ${B.blue} ${((sliderVal / sliderMax) * 100)}%, ${B.gray200} ${((sliderVal / sliderMax) * 100)}%)` }}
              />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                <span style={{ fontSize: 11, color: B.textSub }}>€ 10,-</span>
                <span style={{ fontSize: 11, color: B.blue, fontWeight: 600 }}>Max Jaarruimte · € {sliderMax},-</span>
              </div>
            </div>

            {/* Quick select chips */}
            <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
              {[50, 100, 150, 200, sliderMax].map(amt => (
                <div key={amt} onClick={() => { setContribution("custom"); setCustomAmount(String(amt)); }}
                  style={{ padding: "6px 14px", borderRadius: 20, border: `1.5px solid ${contrib === amt ? B.blue : B.gray200}`, background: contrib === amt ? B.blueL : B.white, cursor: "pointer", fontSize: 13, fontWeight: contrib === amt ? 700 : 400, color: contrib === amt ? B.blue : B.text }}>
                  € {amt}{amt === sliderMax ? " ★" : ""}
                </div>
              ))}
            </div>

            {/* Live gap impact */}
            {contrib > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ background: B.gray50, border: `1px solid ${B.gray200}`, borderRadius: S.radiusSm, padding: "14px", marginBottom: 10 }}>

                  {/* Progress bar */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: B.text }}>Pensioengat gedicht</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: barColor }}>{gapClosed}%</span>
                  </div>
                  <div style={{ height: 10, background: B.gray200, borderRadius: 5, overflow: "hidden", marginBottom: 10 }}>
                    <div style={{ height: "100%", width: `${gapClosed}%`, background: barColor, borderRadius: 5, transition: "width 0.2s ease" }} />
                  </div>

                  {/* Before / After */}
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <div style={{ background: B.white, borderRadius: S.radiusSm, padding: "10px", textAlign: "center", border: `1px solid ${B.gray200}` }}>
                      <p style={{ margin: "0 0 2px", fontSize: 10, color: B.textSub }}>Huidig pensioen</p>
                      <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: B.red }}>{fmtEur(P.baseTotal)}/mnd</p>
                    </div>
                    <span style={{ fontSize: 18, color: B.blue }}>→</span>
                    <div style={{ background: B.white, borderRadius: S.radiusSm, padding: "10px", textAlign: "center", border: `1px solid ${remainingTekort === 0 ? B.green : B.blue}` }}>
                      <p style={{ margin: "0 0 2px", fontSize: 10, color: B.textSub }}>Met Box 1 product</p>
                      <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: remainingTekort === 0 ? B.green : B.blue }}>{fmtEur(newTotal)}/mnd</p>
                    </div>
                  </div>

                  <p style={{ margin: "10px 0 0", fontSize: 12, textAlign: "center", color: remainingTekort > 0 ? B.red : B.green, fontWeight: 600 }}>
                    {remainingTekort > 0
                      ? `Resterend tekort: ${fmtEur(remainingTekort)}/mnd`
                      : "✓ Uw pensioengat is gedicht!"}
                  </p>
                </div>

                {/* Fiscal benefit strip */}
                <div style={{ background: B.greenL, border: `1px solid ${B.green}`, borderRadius: S.radiusSm, padding: "10px 14px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                    {[["Bruto inleg", `€ ${contrib},-`], ["Voordeel", `≈ € ${taxSaving},-`], ["Netto", `€ ${netCost},-`]].map(([l, v]) => (
                      <div key={l} style={{ textAlign: "center" }}>
                        <p style={{ margin: "0 0 2px", fontSize: 10, color: "#065F46" }}>{l}</p>
                        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: B.green }}>{v}</p>
                      </div>
                    ))}
                  </div>
                  {!withinJr && workedAtTransavia === "yes" && (
                    <p style={{ margin: "8px 0 0", fontSize: 11, color: B.red, textAlign: "center" }}>⚠ Boven Jaarruimte — het meerdere is niet fiscaal aftrekbaar</p>
                  )}
                </div>
              </div>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              <GhostBtn onClick={() => setStep(0)}>← Terug</GhostBtn>
              <div style={{ flex: 1 }}><BlueBtn fullWidth onClick={() => setStep(2)} disabled={!contrib || contrib <= 0}>Volgende →</BlueBtn></div>
            </div>
          </Card>
          );
        })()}

        {/* ── STEP 2: KENNIS & ERVARING ── */}
        {step === 2 && (
          <Card>
            <div style={{ background: B.blueL, border: `1px solid ${B.blue}`, borderRadius: S.radiusSm, padding: "14px 16px", marginBottom: 20 }}>
              <p style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 700, color: B.blue }}>Goed dat u dit wilt doen!</p>
              <p style={{ margin: 0, fontSize: 13, color: B.blueDark, lineHeight: 1.5 }}>Voordat u akkoord gaat, moeten we even controleren of u begrijpt waar u mee instemt. Dit is wettelijk verplicht.</p>
            </div>

            <p style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700, color: B.text }}>Kennis & ervaring</p>

            {/* Q1 */}
            <div style={{ marginBottom: 20 }}>
              <p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 600, color: B.text }}>Heeft u eerder een lijfrenteproduct geopend?</p>
              <p style={{ margin: "0 0 10px", fontSize: 12, color: B.textSub }}>Bijv. een bankspaarproduct of lijfrenteverzekering.</p>
              <div style={{ display: "flex", gap: 10 }}>
                <YesNoBtn label="Ja" selected={hadLijfrente === "yes"} onClick={() => setHadLijfrente("yes")} />
                <YesNoBtn label="Nee" selected={hadLijfrente === "no"} onClick={() => setHadLijfrente("no")} />
              </div>
              {hadLijfrente === "yes" && <p style={{ margin: "8px 0 0", fontSize: 12, color: B.green }}>✓ Goed — u heeft al ervaring met dit type product.</p>}
              {hadLijfrente === "no" && <p style={{ margin: "8px 0 0", fontSize: 12, color: B.blue }}>Geen probleem — dit is voor velen de eerste keer. Lees de productinformatie goed door.</p>}
            </div>

            {/* Q2 */}
            <div style={{ marginBottom: 20 }}>
              <p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 600, color: B.text }}>Zijn er beperkingen aan het opnemen van geld uit dit product?</p>
              <p style={{ margin: "0 0 10px", fontSize: 12, color: B.textSub }}>Denk aan wanneer u het geld kunt opnemen en eventuele belastinggevolgen.</p>
              <div style={{ display: "flex", gap: 10 }}>
                <YesNoBtn label="Ja" selected={knowsRestrict === "yes"} onClick={() => setKnowsRestrict("yes")} />
                <YesNoBtn label="Nee" selected={knowsRestrict === "no"} onClick={() => setKnowsRestrict("no")} />
              </div>
              {knowsRestrict === "yes" && <p style={{ margin: "8px 0 0", fontSize: 12, color: B.green }}>✓ Correct — het geld in een lijfrenteproduct is gebonden tot uw pensioendatum.</p>}
              {knowsRestrict === "no" && (
                <div style={{ margin: "8px 0 0", background: B.redL, border: `1px solid ${B.red}`, borderRadius: S.radiusSm, padding: "10px 12px" }}>
                  <p style={{ margin: "0 0 4px", fontSize: 12, fontWeight: 700, color: B.red }}>Let op</p>
                  <p style={{ margin: 0, fontSize: 12, color: B.red, lineHeight: 1.5 }}>Een lijfrenteproduct is <strong>niet vrij opneembaar</strong>. Het geld is bedoeld voor pensioen en is gebonden tot uw pensioendatum. Tussentijds opnemen heeft fiscale gevolgen.</p>
                </div>
              )}
            </div>

            {/* Result */}
            {keAnswered && (
              <div style={{ background: keCorrect ? B.greenL : B.amberL, border: `1px solid ${keCorrect ? B.green : B.amber}`, borderRadius: S.radiusSm, padding: "12px 14px", marginBottom: 16 }}>
                <p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 700, color: keCorrect ? B.green : "#92400E" }}>
                  {keCorrect ? "✓ Kennis & ervaring geslaagd" : "⚠ Aandachtspunten gevonden"}
                </p>
                <p style={{ margin: 0, fontSize: 13, color: keCorrect ? "#065F46" : "#92400E", lineHeight: 1.5 }}>
                  {keCorrect
                    ? "U begrijpt hoe dit product werkt. U kunt doorgaan met de activering."
                    : "U heeft één of meer vragen niet correct beantwoord. U kunt toch doorgaan, maar lees de productinformatie extra goed door."}
                </p>
              </div>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              <GhostBtn onClick={() => setStep(1)}>← Terug</GhostBtn>
              <div style={{ flex: 1 }}><BlueBtn fullWidth onClick={() => setStep(3)} disabled={!keAnswered}>Volgende →</BlueBtn></div>
            </div>
          </Card>
        )}

        {/* ── STEP 3: BEVESTIGEN ── */}
        {step === 3 && (
          <Card>
            <p style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 700, color: B.text }}>Bevestig en activeer</p>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: B.textSub }}>Controleer uw gegevens en activeer het product.</p>

            <div style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: B.text }}>Pensioenoverzicht na activering</p>
                {!xmlLoaded && <button onClick={() => setXmlLoaded(true)} style={{ fontSize: 12, color: B.blue, background: "none", border: "none", cursor: "pointer", fontFamily: S.font, fontWeight: 600 }}>+ Laad XML</button>}
              </div>
              {[
                { label: "AOW (SVB)", amount: P.aow, tag: "Opgebouwd" },
                { label: "Transavia pensioenfonds", amount: P.transavia, tag: "Via werkgever" },
                ...(xmlLoaded ? [{ label: "Elders opgebouwd", amount: 1152, tag: "Eerder opgebouwd" }] : []),
                { label: "Box 1 product (nieuw)", amount: Math.round(pmtCalc(fvCalc(contrib, 4.5, P.yearsToRetire), 3.1, 20)), tag: "Na activering (verwacht)", isNew: true },
              ].map((r, i, arr) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: i < arr.length - 1 ? `1px solid ${B.gray100}` : "none" }}>
                  <div>
                    <p style={{ margin: "0 0 1px", fontSize: 13, color: r.isNew ? B.blue : B.text, fontWeight: r.isNew ? 700 : 400 }}>{r.label}</p>
                    <span style={{ fontSize: 11, color: r.isNew ? B.blue : B.textSub }}>{r.tag}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: r.isNew ? B.blue : B.text }}>{r.isNew ? "+ " : ""}{fmtEur(r.amount)}/mnd</p>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 10, marginTop: 4, borderTop: `2px solid ${B.gray200}` }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: B.text }}>Totaal pensioeninkomen</p>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: B.green }}>{fmtEur(P.aow + P.transavia + (xmlLoaded ? 1152 : 0) + Math.round(pmtCalc(fvCalc(contrib, 4.5, P.yearsToRetire), 3.1, 20)))}/mnd</p>
              </div>
            </div>

            <div style={{ background: B.gray50, borderRadius: S.radiusSm, padding: "12px", marginBottom: 14, border: `1px solid ${B.gray200}` }}>
              {[
                ["Product", "Collectief Box 1 Lijfrente"],
                ["Werkgever", "Transavia BV"],
                ["Maandelijkse inleg", `€ ${contrib},- bruto`],
                ["Belastingvoordeel", `≈ € ${taxSaving},-/mnd`],
                ["Netto kosten", `€ ${netCost},-/mnd`],
                ["Kennis & ervaring", keCorrect ? "✓ Geslaagd" : "⚠ Met aandachtspunten"],
                ["Ingangsdatum", `1 ${new Date(Date.now() + 2678400000).toLocaleString("nl-NL", { month: "long", year: "numeric" })}`],
              ].map(([l, v]) => (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${B.gray200}` }}>
                  <span style={{ fontSize: 13, color: B.textSub }}>{l}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: l === "Kennis & ervaring" ? (keCorrect ? B.green : B.amber) : B.text }}>{v}</span>
                </div>
              ))}
            </div>

            <div onClick={() => setAgreed(!agreed)} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "12px", border: `1.5px solid ${agreed ? B.blue : B.gray200}`, borderRadius: S.radiusSm, cursor: "pointer", background: agreed ? B.blueL : B.white, marginBottom: 16 }}>
              <div style={{ width: 18, height: 18, borderRadius: 3, border: `2px solid ${agreed ? B.blue : B.gray400}`, background: agreed ? B.blue : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                {agreed && <span style={{ color: "#fff", fontSize: 11 }}>✓</span>}
              </div>
              <p style={{ margin: 0, fontSize: 13, color: B.text, lineHeight: 1.5 }}>Ik ga akkoord met de <span style={{ color: B.blue }}>algemene voorwaarden</span> en het <span style={{ color: B.blue }}>productinformatiedocument (PID)</span>.</p>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <GhostBtn onClick={() => setStep(2)}>← Terug</GhostBtn>
              <div style={{ flex: 1 }}><BlueBtn fullWidth onClick={() => onDone(contrib)} disabled={!agreed}>Activeer product →</BlueBtn></div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

// ─── CONFIRMATION ─────────────────────────────────────────────────────────────
function ConfirmationScreen({ onDashboard }) {
  return (
    <div style={{ minHeight: "100vh", background: B.gray50, fontFamily: S.font }}>
      <TopBar />
      <div style={{ maxWidth: 540, margin: "0 auto", width: "100%", padding: "20px 8px", textAlign: "center" }}>
        <div style={{ width: 72, height: 72, borderRadius: "50%", background: B.green, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
          <span style={{ color: "#fff", fontSize: 34 }}>✓</span>
        </div>
        <p style={{ margin: "0 0 6px", fontSize: 24, fontWeight: 700, color: B.text }}>Geactiveerd, Thomas!</p>
        <p style={{ margin: "0 0 8px", fontSize: 15, color: B.textSub, lineHeight: 1.6 }}>Uw aanvullende pensioenproduct is actief. Transavia verwerkt uw eerste inleg volgende maand.</p>
        <p style={{ margin: "0 0 28px", fontSize: 14, color: B.textSub }}>Bekijk hieronder uw volledige pensioenoverzicht — inclusief wat u verwacht te ontvangen uit uw nieuwe product.</p>

        <Card style={{ textAlign: "left", marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: B.text }}>Collectief Box 1 Lijfrente</p>
            <span style={{ fontSize: 11, fontWeight: 600, color: B.amber, background: B.amberL, padding: "3px 10px", borderRadius: 20 }}>Wacht op eerste storting</span>
          </div>
          {[["Rekening", "NL91 BFRK 0417 1643 00"], ["Inleg", `€ ${JR_MONTHLY},- bruto/mnd`], ["Eerste storting", `1 ${new Date(Date.now() + 2678400000).toLocaleString("nl-NL", { month: "long", year: "numeric" })}`], ["Beleggingsprofiel", "Lifecyclefonds — Neutraal"]].map(([l, v]) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: `1px solid ${B.gray100}` }}>
              <span style={{ fontSize: 13, color: B.textSub }}>{l}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: B.text }}>{v}</span>
            </div>
          ))}
        </Card>

        <Card style={{ background: B.greenL, border: `1px solid ${B.green}`, textAlign: "left", marginBottom: 24 }}>
          <p style={{ margin: "0 0 8px", fontSize: 13, fontWeight: 700, color: B.green }}>Wat er nu gebeurt</p>
          {["Je ontvangt een bevestigingsmail met alle productdocumenten", "Transavia verwerkt je inleg in de salarisadministratie", "Volgende maand zie je de eerste storting in je overzicht", "Je kunt de inleg elke maand aanpassen via de app"].map((t, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: i < 3 ? 6 : 0 }}>
              <span style={{ color: B.green, fontWeight: 700, flexShrink: 0, fontSize: 13 }}>{i + 1}.</span>
              <span style={{ fontSize: 13, color: "#065F46", lineHeight: 1.4 }}>{t}</span>
            </div>
          ))}
        </Card>

        <BlueBtn fullWidth size="lg" onClick={onDashboard}>Bekijk mijn volledige pensioenoverzicht →</BlueBtn>
        <p style={{ margin: "10px 0 0", fontSize: 11, color: B.textSub }}>Vragen? Bel 020 562 1100 of mail klantenservice@befrank.nl</p>
      </div>
    </div>
  );
}




// ─── PRODUCT OVERVIEW SCREEN ──────────────────────────────────────────────────
function ProductOverviewScreen({ onViewProduct, onDashboard, activatedContrib = 200 }) {
  // Calculate expected monthly income from Box 1 product
  const BOX1_YEARS   = 27;
  const BOX1_PAYOUT  = 20;
  const BOX1_RATE    = 3.1;
  const box1Pot    = fvCalc(activatedContrib || 200, 4.5, P.yearsToRetire);
  const box1Income = Math.round(pmtCalc(box1Pot, BOX1_RATE, BOX1_PAYOUT));

  const products = [
    { id: "transavia", label: "Transavia Pensioenfonds", sub: "Via werkgever · 7 jaar opgebouwd", icon: "✈️", color: "#004B8D", amount: P.transavia, tag: "Opgebouwd", status: "Actief" },
    { id: "aow",       label: "AOW",                     sub: "Sociale Verzekeringsbank",    icon: "🏛️", color: B.navy,    amount: P.aow, tag: "Opgebouwd", status: "Actief" },
    { id: "box1",      label: "Collectief Box 1 Lijfrente", sub: "BeFrank & Transavia · Geactiveerd", icon: "⭐", color: B.blue, amount: box1Income, tag: "Verwacht bij pensioen", status: "Actief", isNew: true },
  ];

  const total = products.reduce((s, p) => s + p.amount, 0);

  return (
    <div style={{ minHeight: "100vh", background: B.gray50, fontFamily: S.font }}>
      <TopBar />
      <div style={{ maxWidth: 580, margin: "0 auto", width: "100%", padding: "12px 8px 24px" }}>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <button onClick={onDashboard} style={{ background: "none", border: "none", color: B.blue, fontSize: 14, cursor: "pointer", fontFamily: S.font, display: "flex", alignItems: "center", gap: 4, padding: 0 }}>← Mijn pensioen</button>
        </div>

        <p style={{ margin: "0 0 4px", fontSize: 18, fontWeight: 700, color: B.text }}>Mijn pensioenproducten</p>
        <p style={{ margin: "0 0 20px", fontSize: 13, color: B.textSub }}>Alle opgebouwde en actieve pensioenregelingen op één plek.</p>

        {/* Total summary */}
        <div style={{ background: `linear-gradient(135deg, ${B.blue} 0%, ${B.blueDark} 100%)`, borderRadius: S.radius, padding: "18px 16px", marginBottom: 16 }}>
          <p style={{ margin: "0 0 4px", fontSize: 12, color: "rgba(255,255,255,0.7)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Totaal verwacht pensioeninkomen</p>
          <p style={{ margin: "0 0 4px", fontSize: 28, fontWeight: 700, color: "#fff" }}>€ {fmt(total)},-<span style={{ fontSize: 14, fontWeight: 400, marginLeft: 6 }}>bruto/mnd</span></p>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.65)" }}>Incl. aanvullend pensioenproduct (verwacht)</p>
            <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 10px", borderRadius: 10, background: "rgba(255,255,255,0.15)", color: "#fff" }}>
              Tekort: {fmtEur(Math.max(0, P.needed - total))}
            </span>
          </div>
        </div>

        {/* Updated chart showing Box 1 layer */}
        <div style={{ background: B.white, borderRadius: S.radius, border: `1px solid ${B.gray200}`, padding: "14px 16px", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 16 }}>💼</span>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: B.blue }}>Uw verwachte pensioenuitkering</p>
          </div>
          <PensionChart box1Monthly={box1Income} />
          <div style={{ marginTop: 10, padding: "10px 12px", background: B.greenL, borderRadius: S.radiusSm, border: `1px solid ${B.green}` }}>
            <p style={{ margin: 0, fontSize: 13, color: "#065F46", lineHeight: 1.5 }}>
              ✓ Met uw aanvullende pensioenproduct stijgt uw verwacht pensioen naar <strong>{fmtEur(P.baseTotal + box1Income)},-/mnd</strong>. Tekort: <strong>{fmtEur(Math.max(0, P.needed - P.baseTotal - box1Income))},-/mnd</strong>.
            </p>
          </div>
        </div>

        {/* Product cards */}
        {products.map((p, i) => (
          <div key={p.id} onClick={() => p.isNew && onViewProduct(p.id)} style={{
            background: B.white, borderRadius: S.radius, border: p.isNew ? `1.5px solid ${B.blue}` : `1px solid ${B.gray200}`,
            padding: "14px 16px", marginBottom: 10, cursor: p.isNew ? "pointer" : "default",
            boxShadow: p.isNew ? `0 2px 12px ${B.blue}22` : S.shadow,
          }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 8, background: p.color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{p.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <p style={{ margin: "0 0 2px", fontSize: 14, fontWeight: 700, color: p.isNew ? B.blue : B.text }}>{p.label}</p>
                    <p style={{ margin: "0 0 6px", fontSize: 12, color: B.textSub }}>{p.sub}</p>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 10,
                    background: B.greenL, color: B.green, flexShrink: 0, marginLeft: 8 }}>{p.status}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <p style={{ margin: "0 0 1px", fontSize: 18, fontWeight: 700, color: p.isNew ? B.amber : B.text }}>
                      {p.isNew ? "Opbouw start binnenkort" : `€ ${fmt(p.amount)},-`}
                    </p>
                    {!p.isNew && <p style={{ margin: 0, fontSize: 12, color: B.textSub }}>bruto/mnd · {p.tag}</p>}
                  </div>
                  {p.isNew && <span style={{ color: B.blue, fontSize: 18 }}>›</span>}
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Overdrachtsservice CTA */}
        <div style={{ background: B.navy, borderRadius: S.radius, padding: "18px 16px", marginTop: 8 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 14 }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 18 }}>🔄</div>
            <div>
              <p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 700, color: "#fff" }}>Breng al uw Box 1 pensioen samen</p>
              <p style={{ margin: 0, fontSize: 13, color: "rgba(255,255,255,0.7)", lineHeight: 1.5 }}>
                Heeft u eerder Box 1 pensioen opgebouwd bij een andere aanbieder? Gebruik onze overdrachtsservice om alles samen te brengen bij BeFrank — één overzicht, lagere kosten.
              </p>
            </div>
          </div>
          <button onClick={() => onViewProduct("transfer")} style={{ width: "100%", padding: "11px", background: B.white, color: B.blue, fontWeight: 700, fontSize: 14, border: "none", borderRadius: S.radiusSm, cursor: "pointer", fontFamily: S.font }}>
            Start overdrachtsservice →
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── PRODUCT DETAIL SCREEN ────────────────────────────────────────────────────
function ProductDetailScreen({ productId, activatedContrib = JR_MONTHLY, onBack, onTransfer }) {
  const MONTHLY    = activatedContrib || JR_MONTHLY;
  const YEARS      = P.yearsToRetire; // age 40 → 67
  const PAYOUT_YRS = 20;
  const ANNUITY    = 3.1; // Rabobank 20yr rate

  const scenarios = [
    { label: "Pessimistisch", pct: 1.5,  color: B.red   },
    { label: "Verwacht",      pct: 4.5,  color: B.green },
    { label: "Optimistisch",  pct: 7.5,  color: B.blue  },
  ];

  const isOverdracht = productId === "overdracht";

  if (isOverdracht) {
    return (
      <div style={{ minHeight: "100vh", background: B.gray50, fontFamily: S.font }}>
        <TopBar />
        <div style={{ maxWidth: 540, margin: "0 auto", width: "100%", padding: "12px 8px 24px" }}>
          <button onClick={onBack} style={{ background: "none", border: "none", color: B.blue, fontSize: 14, cursor: "pointer", fontFamily: S.font, marginBottom: 16, padding: 0 }}>← Mijn producten</button>
          <Card>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ width: 56, height: 56, borderRadius: "50%", background: B.blueL, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", fontSize: 28 }}>🔄</div>
              <p style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 700, color: B.text }}>Overdrachtsservice</p>
              <p style={{ margin: 0, fontSize: 13, color: B.textSub, lineHeight: 1.6 }}>Breng al uw bestaande Box 1 pensioentegoeden samen bij BeFrank. Eén overzicht, lagere kosten, geen gedoe.</p>
            </div>
            <div style={{ background: B.blueL, border: `1px solid ${B.blue}`, borderRadius: S.radiusSm, padding: "14px", marginBottom: 16 }}>
              <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 700, color: B.blue }}>Hoe werkt het?</p>
              {["U geeft BeFrank een machtiging om namens u de overdracht aan te vragen", "BeFrank neemt contact op met uw huidige aanbieder", "Het tegoed wordt overgemaakt — fiscaal neutraal, geen belastinggevolgen", "U ziet alles terug in één overzicht in de BeFrank app"].map((t, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: i < 3 ? 8 : 0 }}>
                  <div style={{ width: 20, height: 20, borderRadius: "50%", background: B.blue, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <span style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>{i+1}</span>
                  </div>
                  <span style={{ fontSize: 13, color: B.textSub, lineHeight: 1.5 }}>{t}</span>
                </div>
              ))}
            </div>
            <div style={{ background: B.greenL, border: `1px solid ${B.green}`, borderRadius: S.radiusSm, padding: "12px 14px", marginBottom: 20 }}>
              <p style={{ margin: 0, fontSize: 13, color: "#065F46", lineHeight: 1.5 }}>
                💰 Gemiddelde kostenbesparing bij overdracht naar BeFrank: <strong>€ 180,- tot € 420,- per jaar</strong> afhankelijk van uw tegoed en huidige aanbieder.
              </p>
            </div>
            <BlueBtn fullWidth onClick={() => alert("Overdrachtsservice gestart — in productie zou hier een formulier komen.")}>
              Machtiging geven & overdracht starten →
            </BlueBtn>
            <p style={{ textAlign: "center", margin: "10px 0 0", fontSize: 11, color: B.textSub }}>Gemiddelde doorlooptijd: 4–6 weken</p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: B.gray50, fontFamily: S.font }}>
      <TopBar />
      <div style={{ maxWidth: 580, margin: "0 auto", width: "100%", padding: "12px 8px 24px" }}>

        <button onClick={onBack} style={{ background: "none", border: "none", color: B.blue, fontSize: 14, cursor: "pointer", fontFamily: S.font, marginBottom: 16, padding: 0 }}>← Mijn producten</button>

        {/* Product header */}
        <div style={{ background: `linear-gradient(135deg, ${B.blue} 0%, ${B.blueDark} 100%)`, borderRadius: S.radius, padding: "18px 16px", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <span style={{ fontSize: 24 }}>⭐</span>
            <div>
              <p style={{ margin: "0 0 2px", fontSize: 16, fontWeight: 700, color: "#fff" }}>Collectief Box 1 Lijfrente</p>
              <p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.7)" }}>BeFrank & Transavia · Geactiveerd</p>
            </div>
            <span style={{ marginLeft: "auto", fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20, background: B.amberL, color: B.amber }}>Wacht op eerste storting</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            {[["Maandelijkse inleg", `€ ${MONTHLY},-`], ["Ingangsdatum", `1 jun 2026`], ["Beleggingsprofiel", "Lifecyclefonds"]].map(([l, v]) => (
              <div key={l} style={{ background: "rgba(255,255,255,0.1)", borderRadius: 6, padding: "10px" }}>
                <p style={{ margin: "0 0 2px", fontSize: 11, color: "rgba(255,255,255,0.6)" }}>{l}</p>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#fff" }}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Scenarios — pot built up */}
        <Card style={{ marginBottom: 12 }}>
          <p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 700, color: B.text }}>Verwacht opgebouwd vermogen</p>
          <p style={{ margin: "0 0 14px", fontSize: 12, color: B.textSub }}>Bij pensionering (leeftijd 67) · inleg € 100,-/mnd · looptijd {YEARS} jaar</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 14 }}>
            {scenarios.map(sc => {
              const pot = fvCalc(MONTHLY, sc.pct, YEARS);
              return (
                <div key={sc.label} style={{ background: B.gray50, borderRadius: S.radiusSm, padding: "12px", textAlign: "center", border: `1px solid ${B.gray200}` }}>
                  <p style={{ margin: "0 0 4px", fontSize: 11, color: B.textSub }}>{sc.label}</p>
                  <p style={{ margin: "0 0 2px", fontSize: 17, fontWeight: 700, color: sc.color }}>€ {fmt(pot)},-</p>
                  <p style={{ margin: 0, fontSize: 10, color: B.gray400 }}>{sc.pct}%/jaar</p>
                </div>
              );
            })}
          </div>
          {/* Visual bar */}
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 60, marginBottom: 6 }}>
            {scenarios.map((sc, i) => {
              const pot = fvCalc(MONTHLY, sc.pct, YEARS);
              const maxPot = fvCalc(MONTHLY, 7.5, YEARS);
              const h = Math.round((pot / maxPot) * 60);
              return (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end" }}>
                  <div style={{ width: "100%", height: h, background: sc.color, borderRadius: "3px 3px 0 0", opacity: 0.8 }} />
                </div>
              );
            })}
          </div>
          <div style={{ height: 1, background: B.gray200, marginBottom: 4 }} />
          <p style={{ margin: 0, fontSize: 11, color: B.textSub }}>Rendement is niet gegarandeerd. Bedragen zijn bruto.</p>
        </Card>

        {/* Scenarios — monthly income */}
        <Card style={{ marginBottom: 12 }}>
          <p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 700, color: B.text }}>Verwacht bruto maandinkomen uit lijfrente</p>
          <p style={{ margin: "0 0 14px", fontSize: 12, color: B.textSub }}>Bancaire lijfrente over {PAYOUT_YRS} jaar · Rabobank tarief {ANNUITY}% (feb 2026)</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 10 }}>
            {scenarios.map(sc => {
              const pot = fvCalc(MONTHLY, sc.pct, YEARS);
              const income = pmtCalc(pot, ANNUITY, PAYOUT_YRS);
              return (
                <div key={sc.label} style={{ background: sc.label === "Verwacht" ? B.greenL : B.gray50, borderRadius: S.radiusSm, padding: "12px", textAlign: "center", border: `1px solid ${sc.label === "Verwacht" ? B.green : B.gray200}` }}>
                  <p style={{ margin: "0 0 4px", fontSize: 11, color: B.textSub }}>{sc.label}</p>
                  <p style={{ margin: "0 0 2px", fontSize: 17, fontWeight: 700, color: sc.color }}>€ {fmt(income)},-</p>
                  <p style={{ margin: 0, fontSize: 10, color: B.gray400 }}>/maand</p>
                </div>
              );
            })}
          </div>
          <div style={{ background: B.blueL, borderRadius: S.radiusSm, padding: "10px 12px" }}>
            <p style={{ margin: 0, fontSize: 12, color: B.blueDark, lineHeight: 1.5 }}>
              Bij het <strong>verwachte scenario</strong> ontvangt u <strong>€ {fmt(pmtCalc(fvCalc(MONTHLY, 4.5, YEARS), ANNUITY, PAYOUT_YRS))},-/mnd</strong> extra bovenop uw AOW en werkgeverspensioen. Over dit bedrag betaalt u inkomstenbelasting bij uitkering.
            </p>
          </div>
        </Card>

        {/* Overdrachtsservice CTA */}
        <div style={{ background: B.navy, borderRadius: S.radius, padding: "16px", marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 12 }}>
            <span style={{ fontSize: 24, flexShrink: 0 }}>🔄</span>
            <div>
              <p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 700, color: "#fff" }}>Heeft u nog Box 1 pensioen elders staan?</p>
              <p style={{ margin: 0, fontSize: 13, color: "rgba(255,255,255,0.7)", lineHeight: 1.5 }}>
                Breng uw bestaande tegoeden over naar BeFrank. Geen belastinggevolgen, lagere kosten, alles in één overzicht.
              </p>
            </div>
          </div>
          <button onClick={onTransfer} style={{ width: "100%", padding: "11px", background: B.white, color: B.blue, fontWeight: 700, fontSize: 14, border: "none", borderRadius: S.radiusSm, cursor: "pointer", fontFamily: S.font }}>
            Start overdrachtsservice →
          </button>
        </div>

        {/* Product details */}
        <Card>
          <p style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700, color: B.text }}>Productdetails</p>
          {[
            ["Rekeningnummer", "NL91 BFRK 0417 1643 00"],
            ["Aanbieder", "BeFrank B.V."],
            ["Producttype", "Bancaire lijfrente (Box 1)"],
            ["Werkgever", "Transavia BV"],
            ["Inleg", `€ ${JR_MONTHLY},- bruto/mnd`],
            ["Jaarruimte gebruikt", "€ 3.914,-/jaar"],
            ["Beleggingsprofiel", "Lifecyclefonds — Neutraal"],
            ["Openingskosten", "€ 0,- (betaald door Transavia)"],
            ["Beheerkosten", "0,35% per jaar (all-in)"],
            ["Bij vertrek Transavia", "Product blijft actief — inleg door te zetten"],
          ].map(([l, v]) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: `1px solid ${B.gray100}` }}>
              <span style={{ fontSize: 13, color: B.textSub }}>{l}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: B.text }}>{v}</span>
            </div>
          ))}
        </Card>

      </div>
    </div>
  );
}


// ═══════════════════════════════════════════════════════════════════════════════
// MOBILE FLOW — Swipe-style condensed screens
// ═══════════════════════════════════════════════════════════════════════════════

function MobileCard({ children, style = {} }) {
  return (
    <div style={{ background: B.white, borderRadius: 16, padding: "20px 16px", marginBottom: 12, boxShadow: "0 2px 12px rgba(0,0,0,0.08)", ...style }}>
      {children}
    </div>
  );
}

function MobileDashboard({ onActivate }) {
  const [xmlUploaded, setXmlUploaded] = useState(false);
  const tekort = P.baseTekort;
  const pct = Math.round((P.baseTotal / P.needed) * 100);

  return (
    <div style={{ minHeight: "100vh", background: B.gray50, fontFamily: S.font }}>
      <TopBar />
      <div style={{ padding: "12px 12px 100px" }}>

        {/* Welcome */}
        <div style={{ background: `linear-gradient(135deg, ${B.blue} 0%, ${B.blueDark} 100%)`, borderRadius: 16, padding: "18px 16px", marginBottom: 12 }}>
          <p style={{ margin: "0 0 2px", fontSize: 17, fontWeight: 700, color: "#fff" }}>Welkom, Thomas (32)</p>
          <p style={{ margin: 0, fontSize: 13, color: "rgba(255,255,255,0.75)" }}>Transavia · 7 jaar in dienst</p>
        </div>

        {/* Big gap callout */}
        <MobileCard style={{ textAlign: "center" }}>
          <p style={{ margin: "0 0 6px", fontSize: 12, fontWeight: 600, color: B.textSub, textTransform: "uppercase", letterSpacing: "0.05em" }}>Uw pensioengat</p>
          <p style={{ margin: "0 0 4px", fontSize: 40, fontWeight: 700, color: B.red, lineHeight: 1 }}>{fmtEur(tekort)}</p>
          <p style={{ margin: "0 0 14px", fontSize: 13, color: B.textSub }}>per maand · vanaf uw 67e</p>
          {/* Simple gauge */}
          <div style={{ height: 10, background: B.gray200, borderRadius: 5, marginBottom: 6, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${pct}%`, background: B.red, borderRadius: 5 }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 11, color: B.textSub }}>Verwacht: {fmtEur(P.baseTotal)}/mnd</span>
            <span style={{ fontSize: 11, color: B.textSub }}>Nodig: {fmtEur(P.needed)}/mnd</span>
          </div>
        </MobileCard>

        {/* What you have */}
        <MobileCard>
          <p style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700, color: B.text }}>Uw huidige pensioen</p>
          {[
            { label: "AOW (SVB)", amount: P.aow, color: B.blue },
            { label: "Transavia (7jr)", amount: P.transavia, color: B.green },
          ].map((r, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: i === 0 ? `1px solid ${B.gray100}` : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: r.color }} />
                <span style={{ fontSize: 14, color: B.text }}>{r.label}</span>
              </div>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{fmtEur(r.amount)}/mnd</span>
            </div>
          ))}
          {/* XML upload */}
          {!xmlUploaded ? (
            <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, padding: "10px 12px", background: B.blueL, borderRadius: 8, cursor: "pointer" }}>
              <span style={{ fontSize: 16 }}>📄</span>
              <span style={{ fontSize: 13, color: B.blue, fontWeight: 600 }}>Laad MijnPensioenoverzicht XML</span>
              <input type="file" accept=".xml" style={{ display: "none" }} onChange={() => setXmlUploaded(true)} />
            </label>
          ) : (
            <div style={{ marginTop: 10, padding: "8px 12px", background: B.greenL, borderRadius: 8 }}>
              <span style={{ fontSize: 13, color: B.green, fontWeight: 600 }}>✓ Pensioenoverzicht geladen</span>
            </div>
          )}
        </MobileCard>

        {/* CTA */}
        <MobileCard style={{ background: B.navy, textAlign: "center" }}>
          <p style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 700, color: "#fff" }}>Uw aanvullende pensioenproduct staat klaar</p>
          <p style={{ margin: "0 0 14px", fontSize: 13, color: "rgba(255,255,255,0.75)", lineHeight: 1.5 }}>Transavia heeft de openingskosten betaald. Activeer in 4 stappen.</p>
          <button onClick={onActivate} style={{ width: "100%", padding: "14px", background: B.white, color: B.blue, fontWeight: 700, fontSize: 15, border: "none", borderRadius: 10, cursor: "pointer" }}>
            Activeer nu →
          </button>
        </MobileCard>

      </div>
    </div>
  );
}

function MobileActivationFlow({ onDone }) {
  const [card, setCard]           = useState(0); // 0=jaarruimte 1=inleg 2=ke 3=confirm
  const [sliderVal, setSliderVal] = useState(JR_MONTHLY);
  const [agreed, setAgreed]       = useState(false);
  const [declared, setDeclared]   = useState(false);
  const [hadLijfrente, setHadLijfrente] = useState(null);
  const [knowsRestrict, setKnowsRestrict] = useState(null);
  const containerRef = useRef(null);

  const jrMax  = JR_MONTHLY;
  const contrib = sliderVal;
  const taxSav  = Math.round(contrib * 0.369);
  const netCost = contrib - taxSav;
  const box1Inc = Math.round(pmtCalc(fvCalc(contrib, 4.5, P.yearsToRetire), 3.1, 20));
  const newTot  = P.baseTotal + box1Inc;
  const remTek  = Math.max(0, P.needed - newTot);
  const gapPct  = Math.min(100, Math.round((box1Inc / P.baseTekort) * 100));
  const keOk    = hadLijfrente !== null && knowsRestrict === "yes";
  const keAnswered = hadLijfrente !== null && knowsRestrict !== null;

  const cards = [
    { title: "Jaarruimte check", icon: "📋" },
    { title: "Inleg kiezen", icon: "💰" },
    { title: "Kennis & ervaring", icon: "✅" },
    { title: "Bevestigen", icon: "🚀" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: B.gray50, fontFamily: S.font }}>
      <TopBar />
      <div style={{ padding: "12px 12px 100px" }} ref={containerRef}>

        {/* Step indicator */}
        <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
          {cards.map((c, i) => (
            <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= card ? B.blue : B.gray200, transition: "background 0.3s" }} />
          ))}
        </div>
        <p style={{ margin: "0 0 14px", fontSize: 12, color: B.textSub, textAlign: "center" }}>
          {cards[card].icon}  Stap {card + 1} van 4 — {cards[card].title}
        </p>

        {/* Card 0 — Jaarruimte */}
        {card === 0 && (
          <MobileCard>
            <p style={{ margin: "0 0 12px", fontSize: 16, fontWeight: 700, color: B.text }}>Uw Jaarruimte</p>
            <div style={{ background: B.greenL, border: `1px solid ${B.green}`, borderRadius: 10, padding: "16px", textAlign: "center", marginBottom: 16 }}>
              <p style={{ margin: "0 0 2px", fontSize: 12, color: B.green, fontWeight: 600 }}>Beschikbare Jaarruimte 2026</p>
              <p style={{ margin: "0 0 4px", fontSize: 36, fontWeight: 700, color: B.green }}>€ {jrMax},-</p>
              <p style={{ margin: 0, fontSize: 12, color: "#065F46" }}>per maand fiscaal aantrekkelijk</p>
            </div>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: B.textSub, lineHeight: 1.6 }}>
              Op basis van uw Transavia-salaris (€ {P.salary.toLocaleString("nl-NL")}) en Factor A heeft u ruim voldoende Jaarruimte om uw pensioengat te dichten.
            </p>
            <button onClick={() => setCard(1)} style={{ width: "100%", padding: "14px", background: B.blue, color: "#fff", fontWeight: 700, fontSize: 15, border: "none", borderRadius: 10, cursor: "pointer" }}>
              Verder →
            </button>
          </MobileCard>
        )}

        {/* Card 1 — Inleg slider */}
        {card === 1 && (
          <MobileCard>
            <p style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 700, color: B.text }}>Hoeveel wilt u inleggen?</p>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: B.textSub }}>Schuif om te zien hoeveel van uw pensioengat u dicht.</p>

            <div style={{ textAlign: "center", marginBottom: 8 }}>
              <p style={{ margin: 0, fontSize: 48, fontWeight: 700, color: B.blue, lineHeight: 1 }}>€ {contrib}</p>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: B.green }}>Netto: € {netCost},-/mnd na belastingteruggave</p>
            </div>

            <input type="range" min={10} max={jrMax} step={10} value={sliderVal}
              onChange={e => setSliderVal(parseInt(e.target.value))}
              style={{ width: "100%", marginBottom: 6, accentColor: B.blue, height: 6 }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, fontSize: 11, color: B.textSub }}>
              <span>€ 10,-</span><span style={{ color: B.blue, fontWeight: 600 }}>Max € {jrMax},-</span>
            </div>

            {/* Gap progress */}
            <div style={{ background: B.gray100, borderRadius: 10, padding: "14px", marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: B.text }}>Pensioengat gedicht</span>
                <span style={{ fontSize: 14, fontWeight: 700, color: gapPct >= 100 ? B.green : B.blue }}>{gapPct}%</span>
              </div>
              <div style={{ height: 12, background: B.gray200, borderRadius: 6, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${gapPct}%`, background: gapPct >= 100 ? B.green : B.blue, borderRadius: 6, transition: "width 0.15s" }} />
              </div>
              <p style={{ margin: "8px 0 0", fontSize: 12, textAlign: "center", color: remTek > 0 ? B.red : B.green, fontWeight: 600 }}>
                {remTek > 0 ? `Resterend tekort: ${fmtEur(remTek)}/mnd` : "✓ Pensioengat gedicht!"}
              </p>
            </div>

            <button onClick={() => setCard(2)} style={{ width: "100%", padding: "14px", background: B.blue, color: "#fff", fontWeight: 700, fontSize: 15, border: "none", borderRadius: 10, cursor: "pointer" }}>
              Verder →
            </button>
            <button onClick={() => setCard(0)} style={{ width: "100%", padding: "12px", background: "transparent", color: B.textSub, fontWeight: 500, fontSize: 14, border: "none", cursor: "pointer", marginTop: 8 }}>← Terug</button>
          </MobileCard>
        )}

        {/* Card 2 — K&E */}
        {card === 2 && (
          <MobileCard>
            <div style={{ background: B.blueL, borderRadius: 10, padding: "14px", marginBottom: 16, textAlign: "center" }}>
              <p style={{ margin: "0 0 2px", fontSize: 15, fontWeight: 700, color: B.blue }}>Goed dat u dit wilt doen!</p>
              <p style={{ margin: 0, fontSize: 13, color: B.blueDark }}>Twee snelle vragen om te bevestigen dat u begrijpt hoe dit product werkt.</p>
            </div>

            <div style={{ marginBottom: 16 }}>
              <p style={{ margin: "0 0 10px", fontSize: 14, fontWeight: 600, color: B.text }}>Heeft u eerder een lijfrenteproduct geopend?</p>
              <div style={{ display: "flex", gap: 10 }}>
                {["Ja", "Nee"].map(opt => (
                  <button key={opt} onClick={() => setHadLijfrente(opt === "Ja" ? "yes" : "no")}
                    style={{ flex: 1, padding: "12px", border: `2px solid ${hadLijfrente === (opt === "Ja" ? "yes" : "no") ? B.blue : B.gray200}`, borderRadius: 10, background: hadLijfrente === (opt === "Ja" ? "yes" : "no") ? B.blueL : B.white, fontWeight: 600, fontSize: 15, cursor: "pointer", color: B.text }}>
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <p style={{ margin: "0 0 6px", fontSize: 14, fontWeight: 600, color: B.text }}>Zijn er beperkingen aan het opnemen van geld?</p>
              <p style={{ margin: "0 0 10px", fontSize: 12, color: B.textSub }}>Het geld is gebonden tot uw pensioendatum</p>
              <div style={{ display: "flex", gap: 10 }}>
                {["Ja", "Nee"].map(opt => (
                  <button key={opt} onClick={() => setKnowsRestrict(opt === "Ja" ? "yes" : "no")}
                    style={{ flex: 1, padding: "12px", border: `2px solid ${knowsRestrict === (opt === "Ja" ? "yes" : "no") ? B.blue : B.gray200}`, borderRadius: 10, background: knowsRestrict === (opt === "Ja" ? "yes" : "no") ? B.blueL : B.white, fontWeight: 600, fontSize: 15, cursor: "pointer", color: B.text }}>
                    {opt}
                  </button>
                ))}
              </div>
              {knowsRestrict === "no" && (
                <p style={{ margin: "8px 0 0", fontSize: 12, color: B.red, background: B.redL, padding: "8px 10px", borderRadius: 8 }}>
                  ⚠ Let op: geld is niet vrij opneembaar vóór uw pensioendatum.
                </p>
              )}
            </div>

            {keAnswered && (
              <div style={{ background: keOk ? B.greenL : B.amberL, borderRadius: 10, padding: "10px 14px", marginBottom: 16, textAlign: "center" }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: keOk ? B.green : B.amber }}>
                  {keOk ? "✓ Geslaagd — u begrijpt het product" : "⚠ Let op — lees de productinformatie extra goed"}
                </p>
              </div>
            )}

            <button onClick={() => setCard(3)} disabled={!keAnswered}
              style={{ width: "100%", padding: "14px", background: keAnswered ? B.blue : B.gray200, color: keAnswered ? "#fff" : B.gray400, fontWeight: 700, fontSize: 15, border: "none", borderRadius: 10, cursor: keAnswered ? "pointer" : "default" }}>
              Verder →
            </button>
            <button onClick={() => setCard(1)} style={{ width: "100%", padding: "12px", background: "transparent", color: B.textSub, fontWeight: 500, fontSize: 14, border: "none", cursor: "pointer", marginTop: 8 }}>← Terug</button>
          </MobileCard>
        )}

        {/* Card 3 — Confirm */}
        {card === 3 && (
          <MobileCard>
            <p style={{ margin: "0 0 14px", fontSize: 16, fontWeight: 700, color: B.text }}>Bevestig en activeer</p>

            {/* Summary */}
            {[
              ["Product", "Collectief Box 1 Lijfrente"],
              ["Werkgever", "Transavia BV"],
              ["Maandelijkse inleg", `€ ${contrib},- bruto`],
              ["Netto kosten", `€ ${netCost},-/mnd`],
              ["Verwacht pensioeninkomen", `+ ${fmtEur(box1Inc)}/mnd`],
            ].map(([l, v], i, arr) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: i < arr.length - 1 ? `1px solid ${B.gray100}` : "none" }}>
                <span style={{ fontSize: 13, color: B.textSub }}>{l}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: l === "Verwacht pensioeninkomen" ? B.green : B.text }}>{v}</span>
              </div>
            ))}

            {/* Agree */}
            <div onClick={() => setAgreed(!agreed)}
              style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "14px", border: `2px solid ${agreed ? B.blue : B.gray200}`, borderRadius: 10, cursor: "pointer", background: agreed ? B.blueL : B.white, margin: "16px 0" }}>
              <div style={{ width: 22, height: 22, borderRadius: 6, border: `2px solid ${agreed ? B.blue : B.gray400}`, background: agreed ? B.blue : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {agreed && <span style={{ color: "#fff", fontSize: 14 }}>✓</span>}
              </div>
              <p style={{ margin: 0, fontSize: 13, color: B.text, lineHeight: 1.5 }}>
                Ik ga akkoord met de <span style={{ color: B.blue }}>algemene voorwaarden</span> en het <span style={{ color: B.blue }}>PID</span>.
              </p>
            </div>

            <button onClick={() => onDone(contrib)} disabled={!agreed}
              style={{ width: "100%", padding: "16px", background: agreed ? B.blue : B.gray200, color: agreed ? "#fff" : B.gray400, fontWeight: 700, fontSize: 16, border: "none", borderRadius: 10, cursor: agreed ? "pointer" : "default" }}>
              Activeer product →
            </button>
            <button onClick={() => setCard(2)} style={{ width: "100%", padding: "12px", background: "transparent", color: B.textSub, fontWeight: 500, fontSize: 14, border: "none", cursor: "pointer", marginTop: 8 }}>← Terug</button>
          </MobileCard>
        )}
      </div>
    </div>
  );
}

function MobileConfirmation({ onDashboard }) {
  return (
    <div style={{ minHeight: "100vh", background: B.gray50, fontFamily: S.font, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 16px" }}>
      <div style={{ width: "100%", maxWidth: 400, textAlign: "center" }}>
        <div style={{ width: 80, height: 80, borderRadius: "50%", background: B.green, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: 36 }}>✓</div>
        <h1 style={{ margin: "0 0 8px", fontSize: 24, fontWeight: 700, color: B.text }}>Geactiveerd!</h1>
        <p style={{ margin: "0 0 24px", fontSize: 15, color: B.textSub, lineHeight: 1.6 }}>
          Uw aanvullende pensioenproduct is actief. Transavia verwerkt uw eerste inleg volgende maand.
        </p>
        <MobileCard>
          {[["Rekening", "NL91 BFRK 0417 1643 00"], ["Status", "Wacht op eerste storting"], ["Profiel", "Lifecyclefonds — Neutraal"]].map(([l, v]) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${B.gray100}` }}>
              <span style={{ fontSize: 13, color: B.textSub }}>{l}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: B.text }}>{v}</span>
            </div>
          ))}
        </MobileCard>
        <button onClick={onDashboard} style={{ width: "100%", padding: "16px", background: B.blue, color: "#fff", fontWeight: 700, fontSize: 15, border: "none", borderRadius: 12, cursor: "pointer" }}>
          Bekijk mijn pensioenoverzicht →
        </button>
      </div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [screen,          setScreen]          = useState("intro");
  const [productId,       setProductId]       = useState(null);
  const [activatedContrib,setActivatedContrib] = useState(JR_MONTHLY);
  const isMobile = useIsMobile();

  const go = (s) => setScreen(s);

  return (
    <div>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; font-family: 'Helvetica Neue', Arial, sans-serif; -webkit-text-size-adjust: 100%; }
        input, button, select { font-family: 'Helvetica Neue', Arial, sans-serif; }
        input[type=range] { -webkit-appearance: none; appearance: none; height: 6px; border-radius: 3px; outline: none; cursor: pointer; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 26px; height: 26px; border-radius: 50%; background: #0099CC; cursor: pointer; box-shadow: 0 2px 6px rgba(0,153,204,0.35); }
        input[type=range]::-moz-range-thumb { width: 26px; height: 26px; border-radius: 50%; background: #0099CC; cursor: pointer; border: none; }
      `}</style>

      {/* INTRO — same for both */}
      {screen === "intro" && <IntroScreen onStart={() => go("dashboard")} />}

      {/* MOBILE FLOW */}
      {isMobile && screen === "dashboard"    && <MobileDashboard      onActivate={() => go("proposition")} />}
      {isMobile && screen === "proposition"  && <PropositionScreen    onStart={() => go("activation")} />}
      {isMobile && screen === "activation"   && <MobileActivationFlow onDone={(c) => { setActivatedContrib(c || JR_MONTHLY); go("confirmation"); }} />}
      {isMobile && screen === "confirmation" && <MobileConfirmation   onDashboard={() => go("product_overview")} />}
      {isMobile && screen === "product_overview" && <ProductOverviewScreen activatedContrib={activatedContrib} onViewProduct={(id) => { setProductId(id); go("product_detail"); }} onDashboard={() => go("dashboard")} />}
      {isMobile && screen === "product_detail"   && <ProductDetailScreen   productId={productId} activatedContrib={activatedContrib} onBack={() => go("product_overview")} onTransfer={() => { setProductId("overdracht"); go("product_detail"); }} />}

      {/* DESKTOP FLOW */}
      {!isMobile && screen === "dashboard"    && <DashboardScreen      onActivate={() => go("proposition")} />}
      {!isMobile && screen === "proposition"  && <PropositionScreen    onStart={() => go("activation")} />}
      {!isMobile && screen === "activation"   && <ActivationFlow       onDone={(c) => { setActivatedContrib(c || JR_MONTHLY); go("confirmation"); }} />}
      {!isMobile && screen === "confirmation" && <ConfirmationScreen   onDashboard={() => go("product_overview")} />}
      {!isMobile && screen === "product_overview" && <ProductOverviewScreen activatedContrib={activatedContrib} onViewProduct={(id) => { setProductId(id); go("product_detail"); }} onDashboard={() => go("dashboard")} />}
      {!isMobile && screen === "product_detail"   && <ProductDetailScreen   productId={productId} activatedContrib={activatedContrib} onBack={() => go("product_overview")} onTransfer={() => { setProductId("overdracht"); go("product_detail"); }} />}
    </div>
  );
}
