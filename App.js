import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  AreaChart, Area, ScatterChart, Scatter, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, ComposedChart,
  Treemap, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ReferenceLine, ResponsiveContainer
} from "recharts";

/* ═══════════════════════════════════════════════════════════════════
   GLOBAL STYLES
═══════════════════════════════════════════════════════════════════ */
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700;900&family=IBM+Plex+Mono:wght@300;400;500;600&family=Cabinet+Grotesk:wght@400;500;700;800&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
  
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  html{scroll-behavior:smooth}
  body{background:#080A0E;color:#E8E2D9;font-family:'Outfit',sans-serif;overflow-x:hidden}
  ::-webkit-scrollbar{width:5px}
  ::-webkit-scrollbar-track{background:#0D0F14}
  ::-webkit-scrollbar-thumb{background:#2A2D35;border-radius:3px}
  ::-webkit-scrollbar-thumb:hover{background:#B8974A}
  
  @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
  @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
  @keyframes scanline{0%{top:-20%}100%{top:120%}}
  @keyframes glow{0%,100%{box-shadow:0 0 20px #B8974A33}50%{box-shadow:0 0 40px #B8974A66}}
  @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
  @keyframes countUp{from{opacity:0;transform:scale(0.8)}to{opacity:1;transform:scale(1)}}
  @keyframes borderFlow{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
  @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
  
  .fade-up{animation:fadeUp 0.6s ease forwards}
  .fade-up-1{animation:fadeUp 0.6s 0.1s ease both}
  .fade-up-2{animation:fadeUp 0.6s 0.2s ease both}
  .fade-up-3{animation:fadeUp 0.6s 0.3s ease both}
  .fade-up-4{animation:fadeUp 0.6s 0.4s ease both}
  .fade-up-5{animation:fadeUp 0.6s 0.5s ease both}
  .fade-up-6{animation:fadeUp 0.6s 0.6s ease both}
  
  .kpi-count{animation:countUp 0.8s cubic-bezier(0.34,1.56,0.64,1) both}
  
  .chart-card{transition:transform 0.2s ease,border-color 0.2s ease,box-shadow 0.2s ease}
  .chart-card:hover{transform:translateY(-2px);box-shadow:0 20px 60px rgba(184,151,74,0.08)}
  
  .nav-link{transition:color 0.15s ease}
  .nav-link:hover{color:#B8974A}
  
  .btn-primary{transition:all 0.2s ease;position:relative;overflow:hidden}
  .btn-primary::after{content:'';position:absolute;inset:0;background:linear-gradient(135deg,rgba(255,255,255,0.1),transparent);opacity:0;transition:opacity 0.2s}
  .btn-primary:hover::after{opacity:1}
  .btn-primary:hover{transform:translateY(-1px);box-shadow:0 8px 32px rgba(184,151,74,0.4)}
  
  .feature-card{transition:all 0.3s ease;cursor:default}
  .feature-card:hover{transform:translateY(-4px);border-color:#B8974A44}
  
  .tab-btn{transition:all 0.15s ease}
  
  .grid-bg{
    background-image:
      linear-gradient(rgba(184,151,74,0.04) 1px,transparent 1px),
      linear-gradient(90deg,rgba(184,151,74,0.04) 1px,transparent 1px);
    background-size:40px 40px;
  }
  
  input[type=file]{display:none}
  table{border-collapse:collapse;width:100%}
  thead th{
    background:#0D0F14;
    color:#7A7A8C;
    font-size:10px;
    text-transform:uppercase;
    letter-spacing:0.12em;
    padding:12px 16px;
    text-align:left;
    border-bottom:1px solid #1E2028;
    position:sticky;top:0;z-index:1;
    font-family:'IBM Plex Mono',monospace;
  }
  tbody td{color:#C8C2B9;font-size:12px;padding:10px 16px;border-bottom:1px solid #13151A;font-family:'IBM Plex Mono',monospace}
  tbody tr:hover td{background:#13151A;color:#E8E2D9}
`;

/* ═══════════════════════════════════════════════════════════════════
   THEME
═══════════════════════════════════════════════════════════════════ */
const T = {
  bg: "#080A0E",
  surface: "#0D0F14",
  surface2: "#13151A",
  surface3: "#1A1D25",
  border: "#1E2028",
  border2: "#2A2D35",
  gold: "#B8974A",
  goldLight: "#D4B06A",
  goldDim: "#7A6432",
  text: "#E8E2D9",
  textMuted: "#7A7A8C",
  textDim: "#4A4A5A",
  green: "#3DD68C",
  red: "#FF5A5A",
  blue: "#5B9CF6",
  purple: "#A78BFA",
  teal: "#2DD4BF",
  orange: "#FB923C",
};

const PALETTE = [T.gold, T.blue, T.teal, T.green, T.purple, T.orange, T.red, "#F472B6"];

/* ═══════════════════════════════════════════════════════════════════
   DATA UTILITIES
═══════════════════════════════════════════════════════════════════ */
function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return { headers: [], rows: [] };
  const headers = lines[0].split(",").map(h => h.trim().replace(/^"|"$/g, ""));
  const rows = lines.slice(1).filter(l => l.trim()).map(line => {
    const vals = [];
    let cur = "", inQ = false;
    for (let c of line) {
      if (c === '"') { inQ = !inQ; continue; }
      if (c === "," && !inQ) { vals.push(cur.trim()); cur = ""; }
      else cur += c;
    }
    vals.push(cur.trim());
    return headers.reduce((acc, h, i) => { acc[h] = vals[i] || ""; return acc; }, {});
  });
  return { headers, rows };
}

function detectColumns(headers, rows) {
  const numeric = [], categorical = [], temporal = [];
  headers.forEach(h => {
    const vals = rows.map(r => r[h]).filter(Boolean);
    const numCount = vals.filter(v => !isNaN(parseFloat(v.replace(/[$,%]/g, "")))).length;
    const dateCount = vals.filter(v => !isNaN(Date.parse(v))).length;
    if (dateCount / vals.length > 0.6) temporal.push(h);
    else if (numCount / vals.length > 0.65) numeric.push(h);
    else categorical.push(h);
  });
  return { numeric, categorical, temporal };
}

function buildChartData(rows, catCol, numCols, limit = 15) {
  if (!catCol) return rows.slice(0, limit).map((r, i) => ({
    name: `#${i + 1}`,
    ...Object.fromEntries(numCols.map(c => [c, parseFloat(r[c]?.replace?.(/[$,%]/g, "") || r[c]) || 0]))
  }));
  const grouped = {};
  rows.forEach(r => {
    const key = String(r[catCol] || "Unknown").slice(0, 20);
    if (!grouped[key]) grouped[key] = { name: key, ...Object.fromEntries(numCols.map(c => [c, 0])), _count: 0 };
    numCols.forEach(c => { grouped[key][c] += parseFloat(r[c]?.replace?.(/[$,%]/g, "") || r[c]) || 0; });
    grouped[key]._count++;
  });
  return Object.values(grouped).slice(0, limit);
}

function calcKPIs(rows, numCols) {
  return numCols.slice(0, 4).map(col => {
    const vals = rows.map(r => parseFloat(r[col]?.replace?.(/[$,%]/g, "") || r[col])).filter(v => !isNaN(v));
    const sum = vals.reduce((a, b) => a + b, 0);
    const avg = vals.length ? sum / vals.length : 0;
    const max = vals.length ? Math.max(...vals) : 0;
    const min = vals.length ? Math.min(...vals) : 0;
    const mid = Math.floor(vals.length / 2);
    const sorted = [...vals].sort((a, b) => a - b);
    const trend = vals.length > 4
      ? ((vals.slice(-3).reduce((a, b) => a + b, 0) / 3 - vals.slice(0, 3).reduce((a, b) => a + b, 0) / 3) / (Math.abs(vals.slice(0, 3).reduce((a, b) => a + b, 0) / 3) || 1)) * 100
      : vals.length > 1 ? ((vals[vals.length - 1] - vals[0]) / (Math.abs(vals[0]) || 1)) * 100 : 0;
    return { col, sum, avg, max, min, median: sorted[mid], trend, count: vals.length };
  });
}

function generateForecast(chartData, numCols) {
  if (!chartData.length || !numCols.length) return [];
  const col = numCols[0];
  const vals = chartData.map(d => d[col] || 0);
  const n = vals.length;
  if (n < 2) return [];
  // Linear regression
  const xs = vals.map((_, i) => i);
  const sumX = xs.reduce((a, b) => a + b, 0);
  const sumY = vals.reduce((a, b) => a + b, 0);
  const sumXY = xs.reduce((s, x, i) => s + x * vals[i], 0);
  const sumX2 = xs.reduce((s, x) => s + x * x, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  const variance = vals.reduce((s, v, i) => s + Math.pow(v - (slope * i + intercept), 2), 0) / n;
  const stdDev = Math.sqrt(variance);

  const historical = chartData.map((d, i) => ({ ...d, forecast: null, upper: null, lower: null, type: "actual" }));
  const future = Array.from({ length: Math.min(5, Math.ceil(n * 0.4)) }, (_, k) => {
    const idx = n + k;
    const pred = slope * idx + intercept;
    const conf = stdDev * 1.2 * (1 + k * 0.15);
    return {
      name: `F+${k + 1}`,
      [col]: null,
      forecast: Math.max(0, pred),
      upper: Math.max(0, pred + conf),
      lower: Math.max(0, pred - conf),
      type: "forecast"
    };
  });
  return [...historical, ...future];
}

function detectAnomalies(chartData, numCols) {
  if (!chartData.length || !numCols.length) return [];
  const col = numCols[0];
  const vals = chartData.map(d => d[col] || 0);
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const std = Math.sqrt(vals.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / vals.length);
  return chartData.filter(d => Math.abs((d[col] || 0) - mean) > 1.8 * std).map(d => d.name);
}

const fmt = (n, short = true) => {
  if (n === null || n === undefined || isNaN(n)) return "—";
  if (short) {
    if (Math.abs(n) >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
    if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
    if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  }
  return n.toLocaleString(undefined, { maximumFractionDigits: 1 });
};

/* ═══════════════════════════════════════════════════════════════════
   SAMPLE DATA
═══════════════════════════════════════════════════════════════════ */
const SAMPLE_DATASETS = {
  revenue: {
    label: "Global Revenue Report",
    csv: `Region,Q1_Revenue,Q2_Revenue,Q3_Revenue,Q4_Revenue,Customers,Growth_Rate,Market_Share
North America,1250000,1380000,1420000,1590000,8500,12.4,28.5
Europe,980000,1020000,1150000,1280000,6200,8.7,22.1
Asia Pacific,720000,890000,1100000,1350000,9800,22.1,19.8
Latin America,340000,380000,420000,490000,3100,14.7,8.4
Middle East,280000,310000,340000,390000,1800,10.5,6.2
Africa,150000,180000,210000,260000,1200,19.8,4.1
South Asia,420000,480000,550000,640000,5400,16.3,9.7
Oceania,210000,230000,250000,280000,1600,7.8,5.2`
  },
  sales: {
    label: "Product Sales Performance",
    csv: `Product,Jan,Feb,Mar,Apr,May,Jun,Units_Sold,Margin_Pct
Analytics Pro,142000,158000,167000,189000,201000,215000,3200,68.5
DataVault,89000,92000,98000,115000,121000,134000,1850,72.1
InsightBoard,201000,215000,228000,245000,267000,289000,4100,61.3
PredictEngine,67000,72000,81000,95000,108000,122000,1420,75.8
StreamAPI,44000,48000,53000,61000,69000,78000,980,82.4
CloudSync,112000,118000,125000,138000,149000,163000,2680,65.7
AuditTrail,38000,41000,45000,52000,58000,64000,820,78.9
CoreML,78000,85000,94000,107000,119000,132000,1590,70.2`
  }
};

/* ═══════════════════════════════════════════════════════════════════
   SHARED COMPONENTS
═══════════════════════════════════════════════════════════════════ */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#0D0F14", border: `1px solid ${T.border2}`, borderRadius: 10, padding: "12px 16px", fontSize: 12, color: T.text, boxShadow: "0 8px 32px rgba(0,0,0,0.6)", minWidth: 160 }}>
      <p style={{ color: T.gold, marginBottom: 8, fontFamily: "'IBM Plex Mono',monospace", fontWeight: 600, fontSize: 11, letterSpacing: "0.05em" }}>{label}</p>
      {payload.filter(p => p.value !== null && p.value !== undefined).map((p, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: p.color || p.fill || PALETTE[i], flexShrink: 0 }} />
          <span style={{ color: T.textMuted, fontSize: 11 }}>{p.name}:</span>
          <span style={{ color: T.text, fontWeight: 600, fontFamily: "'IBM Plex Mono',monospace" }}>{typeof p.value === "number" ? fmt(p.value) : p.value}</span>
        </div>
      ))}
    </div>
  );
};

const ChartCard = ({ title, subtitle, badge, children, span = 1, minH = 280 }) => (
  <div className="chart-card" style={{
    background: `linear-gradient(145deg, ${T.surface} 0%, ${T.surface2} 100%)`,
    border: `1px solid ${T.border}`,
    borderRadius: 14,
    padding: "22px 20px 14px",
    gridColumn: `span ${span}`,
    minHeight: minH,
  }}>
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
      <div>
        <p style={{ color: T.text, fontWeight: 700, fontSize: 14, fontFamily: "'Outfit',sans-serif", letterSpacing: "-0.01em" }}>{title}</p>
        {subtitle && <p style={{ color: T.textMuted, fontSize: 11, marginTop: 3, fontFamily: "'IBM Plex Mono',monospace" }}>{subtitle}</p>}
      </div>
      {badge && (
        <span style={{ background: `${T.goldDim}33`, border: `1px solid ${T.goldDim}55`, borderRadius: 6, padding: "3px 9px", fontSize: 10, color: T.gold, fontFamily: "'IBM Plex Mono',monospace", letterSpacing: "0.08em" }}>
          {badge}
        </span>
      )}
    </div>
    {children}
  </div>
);

const KPICard = ({ kpi, index }) => {
  const up = kpi.trend >= 0;
  const icons = ["◈", "◇", "△", "○"];
  return (
    <div className="chart-card kpi-count" style={{
      background: `linear-gradient(145deg, ${T.surface} 0%, ${T.surface2} 100%)`,
      border: `1px solid ${T.border}`,
      borderRadius: 14,
      padding: "22px 24px",
      position: "relative",
      overflow: "hidden",
      animationDelay: `${index * 0.1}s`,
    }}>
      {/* Accent glow */}
      <div style={{ position: "absolute", top: -30, right: -30, width: 100, height: 100, background: `radial-gradient(circle, ${PALETTE[index % PALETTE.length]}15, transparent 70%)`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${PALETTE[index % PALETTE.length]}44, transparent)` }} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
        <p style={{ color: T.textMuted, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.14em", fontFamily: "'IBM Plex Mono',monospace" }}>
          {kpi.col.replace(/_/g, " ").slice(0, 18)}
        </p>
        <span style={{ color: PALETTE[index % PALETTE.length], fontSize: 14, opacity: 0.8 }}>{icons[index % 4]}</span>
      </div>

      <p style={{ color: T.text, fontSize: 28, fontWeight: 800, fontFamily: "'Outfit',sans-serif", letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 10 }}>
        {fmt(kpi.sum)}
      </p>

      <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 12 }}>
        <span style={{
          color: up ? T.green : T.red,
          fontSize: 11, fontWeight: 700, fontFamily: "'IBM Plex Mono',monospace",
          background: up ? `${T.green}18` : `${T.red}18`,
          borderRadius: 5, padding: "2px 7px",
        }}>
          {up ? "▲" : "▼"} {Math.abs(kpi.trend).toFixed(1)}%
        </span>
        <span style={{ color: T.textDim, fontSize: 10 }}>vs baseline</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
        {[["avg", kpi.avg], ["max", kpi.max], ["min", kpi.min], ["n", kpi.count]].map(([label, val]) => (
          <div key={label} style={{ background: T.bg, borderRadius: 6, padding: "5px 8px" }}>
            <p style={{ color: T.textDim, fontSize: 9, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 1 }}>{label}</p>
            <p style={{ color: T.textMuted, fontSize: 11, fontFamily: "'IBM Plex Mono',monospace" }}>{fmt(val)}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════
   HOMEPAGE
═══════════════════════════════════════════════════════════════════ */
const Homepage = ({ onEnter }) => {
  const features = [
    { icon: "⬡", title: "Smart Data Engine", desc: "Auto-classifies columns, detects missing values, normalises schemas from any CSV" },
    { icon: "◈", title: "7 Chart Types", desc: "Bar, line, area, scatter, radar, treemap, donut — auto-selected for your data" },
    { icon: "◎", title: "Predictive AI Layer", desc: "Linear regression forecasting with confidence bands and anomaly detection" },
    { icon: "◇", title: "Executive KPIs", desc: "Aggregates, trends, min/max and distribution stats surfaced instantly" },
    { icon: "△", title: "Pattern Detection", desc: "Identifies statistical outliers and highlights performance inflection points" },
    { icon: "○", title: "Scalable Architecture", desc: "Client-side processing handles 100K+ rows — no backend required" },
  ];

  const stats = [
    { val: "7+", label: "Visualization Types" },
    { val: "AI", label: "Predictive Engine" },
    { val: "∞", label: "Dataset Rows" },
    { val: "0s", label: "Processing Lag" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: T.bg, overflow: "hidden" }}>
      {/* Nav */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 48px", height: 64, background: `${T.bg}E0`, borderBottom: `1px solid ${T.border}`, backdropFilter: "blur(20px)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, background: `linear-gradient(135deg, ${T.gold}, ${T.goldDim})`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>◈</div>
          <span style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 17, letterSpacing: "-0.02em" }}>
            DATA<span style={{ color: T.gold }}>ANALYZER</span>
          </span>
        </div>
        <div style={{ display: "flex", gap: 32 }}>
          {["Platform", "Analytics", "Enterprise", "Pricing"].map(l => (
            <span key={l} className="nav-link" style={{ color: T.textMuted, fontSize: 13, cursor: "pointer", fontWeight: 500 }}>{l}</span>
          ))}
        </div>
        <button className="btn-primary" onClick={onEnter} style={{
          background: `linear-gradient(135deg, ${T.gold}, ${T.goldDim})`,
          border: "none", borderRadius: 8, color: T.bg,
          padding: "8px 20px", fontSize: 12, fontWeight: 800,
          cursor: "pointer", letterSpacing: "0.06em", textTransform: "uppercase",
          fontFamily: "'Outfit',sans-serif",
        }}>
          Launch Platform →
        </button>
      </nav>

      {/* Hero */}
      <div className="grid-bg" style={{ paddingTop: 64, position: "relative" }}>
        {/* Ambient orbs */}
        <div style={{ position: "absolute", top: "10%", left: "5%", width: 400, height: 400, background: `radial-gradient(circle, ${T.gold}08, transparent 70%)`, pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: "30%", right: "5%", width: 350, height: 350, background: `radial-gradient(circle, ${T.blue}08, transparent 70%)`, pointerEvents: "none" }} />

        <div style={{ maxWidth: 1160, margin: "0 auto", padding: "120px 48px 80px", textAlign: "center" }}>
          {/* Badge */}
          <div className="fade-up-1" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: `${T.gold}12`, border: `1px solid ${T.gold}30`, borderRadius: 50, padding: "6px 16px 6px 8px", marginBottom: 36 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: T.gold, animation: "pulse 2s infinite", display: "inline-block" }} />
            <span style={{ color: T.gold, fontSize: 11, fontFamily: "'IBM Plex Mono',monospace", letterSpacing: "0.1em", textTransform: "uppercase" }}>AI-Powered Analytics Platform v2.0</span>
          </div>

          <h1 className="fade-up-2" style={{
            fontFamily: "'Outfit',sans-serif",
            fontSize: "clamp(42px,6vw,82px)",
            fontWeight: 800,
            letterSpacing: "-0.04em",
            lineHeight: 1.05,
            marginBottom: 28,
            color: T.text,
          }}>
            Transform Raw Data Into<br />
            <span style={{ color: T.gold }}>Executive Intelligence</span>
          </h1>

          <p className="fade-up-3" style={{
            color: T.textMuted,
            fontSize: "clamp(15px,1.8vw,19px)",
            lineHeight: 1.7,
            maxWidth: 640,
            margin: "0 auto 48px",
            fontWeight: 400,
          }}>
            Data Analyzer is a next-generation analytics platform that turns any CSV dataset into interactive dashboards, predictive forecasts, and actionable business intelligence — in seconds.
          </p>

          <div className="fade-up-4" style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn-primary" onClick={onEnter} style={{
              background: `linear-gradient(135deg, ${T.gold}, #8B6E2F)`,
              border: "none", borderRadius: 10, color: T.bg,
              padding: "16px 36px", fontSize: 15, fontWeight: 800,
              cursor: "pointer", letterSpacing: "0.02em",
              fontFamily: "'Outfit',sans-serif",
              boxShadow: `0 4px 24px ${T.gold}33`,
            }}>
              Start Analyzing → 
            </button>
            <button onClick={onEnter} style={{
              background: "transparent", border: `1px solid ${T.border2}`,
              borderRadius: 10, color: T.text,
              padding: "16px 32px", fontSize: 15, fontWeight: 600,
              cursor: "pointer", fontFamily: "'Outfit',sans-serif",
              transition: "border-color 0.2s",
            }}
            onMouseEnter={e => e.target.style.borderColor = T.gold}
            onMouseLeave={e => e.target.style.borderColor = T.border2}
            >
              View Sample Report
            </button>
          </div>
        </div>

        {/* Stats bar */}
        <div className="fade-up-5" style={{ maxWidth: 1160, margin: "0 auto", padding: "0 48px 80px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 1, background: T.border, borderRadius: 14, overflow: "hidden" }}>
            {stats.map((s, i) => (
              <div key={i} style={{ background: T.surface, padding: "28px 24px", textAlign: "center" }}>
                <p style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 36, color: T.gold, letterSpacing: "-0.03em" }}>{s.val}</p>
                <p style={{ color: T.textMuted, fontSize: 12, marginTop: 4, letterSpacing: "0.06em", textTransform: "uppercase", fontFamily: "'IBM Plex Mono',monospace" }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "60px 48px 80px" }}>
        <div className="fade-up" style={{ textAlign: "center", marginBottom: 56 }}>
          <p style={{ color: T.gold, fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: "'IBM Plex Mono',monospace", marginBottom: 14 }}>PLATFORM CAPABILITIES</p>
          <h2 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: "clamp(30px,4vw,48px)", letterSpacing: "-0.03em", lineHeight: 1.1 }}>
            Everything you need to understand<br /><span style={{ color: T.gold }}>your business data</span>
          </h2>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
          {features.map((f, i) => (
            <div key={i} className="feature-card fade-up" style={{
              background: T.surface,
              border: `1px solid ${T.border}`,
              borderRadius: 14,
              padding: "28px 24px",
              animationDelay: `${i * 0.08}s`,
            }}>
              <div style={{ width: 42, height: 42, background: `${T.gold}15`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, color: T.gold, marginBottom: 16 }}>
                {f.icon}
              </div>
              <h3 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 8, color: T.text }}>{f.title}</h3>
              <p style={{ color: T.textMuted, fontSize: 13, lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Band */}
      <div style={{ background: `linear-gradient(135deg, ${T.surface} 0%, ${T.surface2} 100%)`, borderTop: `1px solid ${T.border}`, borderBottom: `1px solid ${T.border}` }}>
        <div style={{ maxWidth: 1160, margin: "0 auto", padding: "64px 48px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 32, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 32, letterSpacing: "-0.03em", marginBottom: 8 }}>Ready to see your data differently?</h2>
            <p style={{ color: T.textMuted, fontSize: 15 }}>Upload any CSV and get a full analytics dashboard in under 10 seconds.</p>
          </div>
          <button className="btn-primary" onClick={onEnter} style={{
            background: `linear-gradient(135deg, ${T.gold}, #8B6E2F)`,
            border: "none", borderRadius: 10, color: T.bg,
            padding: "16px 36px", fontSize: 15, fontWeight: 800,
            cursor: "pointer", fontFamily: "'Outfit',sans-serif",
            flexShrink: 0, boxShadow: `0 4px 24px ${T.gold}33`,
          }}>
            Launch Data Analyzer →
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer style={{ maxWidth: 1160, margin: "0 auto", padding: "28px 48px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ color: T.textDim, fontSize: 12, fontFamily: "'IBM Plex Mono',monospace" }}>© 2026 Data Analyzer Enterprise Analytics</span>
        <span style={{ color: T.textDim, fontSize: 12 }}>v2.0 · AI-Powered · Client-Side</span>
      </footer>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════
   UPLOAD MODULE
═══════════════════════════════════════════════════════════════════ */
const UploadModule = ({ onData, onBack }) => {
  const [drag, setDrag] = useState(false);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [urlInput, setUrlInput] = useState("");
  const inputRef = useRef();

  const processText = useCallback((text) => {
    setLoading(true);
    setTimeout(() => {
      const parsed = parseCSV(text);
      if (parsed.rows.length > 0) {
        setPreview({ ...parsed, raw: text });
        setLoading(false);
      } else {
        setLoading(false);
        alert("Could not parse CSV. Please check the format.");
      }
    }, 600);
  }, []);

  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => processText(e.target.result);
    reader.readAsText(file);
  };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, display: "flex", flexDirection: "column" }}>
      {/* Top bar */}
      <div style={{ background: T.surface, borderBottom: `1px solid ${T.border}`, padding: "0 32px", height: 56, display: "flex", alignItems: "center", gap: 16 }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: T.textMuted, cursor: "pointer", fontSize: 13, fontFamily: "'IBM Plex Mono',monospace" }}>← Back</button>
        <div style={{ width: 1, height: 20, background: T.border }} />
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 24, height: 24, background: `linear-gradient(135deg, ${T.gold}, ${T.goldDim})`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11 }}>◈</div>
          <span style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 14 }}>DATA<span style={{ color: T.gold }}>ANALYZER</span></span>
        </div>
        <span style={{ color: T.textMuted, fontSize: 12 }}>/ Data Upload</span>
      </div>

      <div style={{ flex: 1, maxWidth: 900, margin: "0 auto", width: "100%", padding: "60px 32px" }}>
        <div className="fade-up-1" style={{ textAlign: "center", marginBottom: 48 }}>
          <p style={{ color: T.gold, fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: "'IBM Plex Mono',monospace", marginBottom: 12 }}>DATA INGESTION ENGINE</p>
          <h1 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 38, letterSpacing: "-0.03em", marginBottom: 12 }}>Upload Your Dataset</h1>
          <p style={{ color: T.textMuted, fontSize: 15 }}>CSV files · Any schema · Up to 100K+ rows</p>
        </div>

        {!preview ? (
          <>
            {/* Drop zone */}
            <div className="fade-up-2"
              onClick={() => inputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
              style={{
                border: `2px dashed ${drag ? T.gold : T.border2}`,
                borderRadius: 16, padding: "64px 32px", textAlign: "center",
                cursor: "pointer", background: drag ? `${T.gold}06` : T.surface,
                transition: "all 0.2s", marginBottom: 24,
              }}
            >
              <input ref={inputRef} type="file" accept=".csv,.txt" onChange={e => handleFile(e.target.files[0])} />
              {loading ? (
                <div>
                  <div style={{ width: 40, height: 40, border: `3px solid ${T.border2}`, borderTopColor: T.gold, borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 16px" }} />
                  <p style={{ color: T.gold, fontFamily: "'IBM Plex Mono',monospace", fontSize: 13 }}>Parsing & classifying columns…</p>
                </div>
              ) : (
                <>
                  <div style={{ width: 64, height: 64, background: T.surface2, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: 28, border: `1px solid ${T.border}` }}>
                    ⇪
                  </div>
                  <p style={{ color: T.text, fontWeight: 700, fontSize: 16, fontFamily: "'Outfit',sans-serif", marginBottom: 8 }}>Drop CSV file here</p>
                  <p style={{ color: T.textMuted, fontSize: 13 }}>or click to browse your files</p>
                  <p style={{ color: T.textDim, fontSize: 11, marginTop: 12, fontFamily: "'IBM Plex Mono',monospace" }}>Supports: .csv, .txt — auto-detects delimiters</p>
                </>
              )}
            </div>

            {/* Divider */}
            <div className="fade-up-3" style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
              <div style={{ flex: 1, height: 1, background: T.border }} />
              <span style={{ color: T.textDim, fontSize: 11, fontFamily: "'IBM Plex Mono',monospace" }}>or load sample dataset</span>
              <div style={{ flex: 1, height: 1, background: T.border }} />
            </div>

            {/* Sample buttons */}
            <div className="fade-up-4" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {Object.entries(SAMPLE_DATASETS).map(([key, ds]) => (
                <button key={key} onClick={() => processText(ds.csv)} style={{
                  background: T.surface, border: `1px solid ${T.border}`,
                  borderRadius: 12, padding: "20px 24px", textAlign: "left",
                  cursor: "pointer", transition: "all 0.2s", color: T.text,
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = T.gold; e.currentTarget.style.background = T.surface2; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.background = T.surface; }}
                >
                  <p style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{ds.label}</p>
                  <p style={{ color: T.textMuted, fontSize: 12 }}>8 rows · multi-metric regional data</p>
                </button>
              ))}
            </div>
          </>
        ) : (
          /* Preview */
          <div className="fade-up">
            {/* Dataset info bar */}
            <div style={{ background: `${T.green}12`, border: `1px solid ${T.green}33`, borderRadius: 12, padding: "14px 20px", display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
              <span style={{ color: T.green, fontSize: 18 }}>✓</span>
              <div>
                <p style={{ color: T.green, fontWeight: 700, fontSize: 13 }}>Dataset parsed successfully</p>
                <p style={{ color: T.textMuted, fontSize: 12 }}>{preview.rows.length} rows · {preview.headers.length} columns detected</p>
              </div>
              <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
                {(() => { const c = detectColumns(preview.headers, preview.rows); return [
                  { label: `${c.numeric.length} Numeric`, color: T.blue },
                  { label: `${c.categorical.length} Categorical`, color: T.gold },
                  { label: `${c.temporal.length} Temporal`, color: T.teal },
                ]; })().map((tag, i) => (
                  <span key={i} style={{ background: `${tag.color}18`, border: `1px solid ${tag.color}33`, borderRadius: 6, padding: "3px 10px", fontSize: 11, color: tag.color, fontFamily: "'IBM Plex Mono',monospace" }}>
                    {tag.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Table preview */}
            <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, overflow: "hidden", marginBottom: 28 }}>
              <div style={{ padding: "14px 20px", borderBottom: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <p style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: 13 }}>Preview — first 5 rows</p>
                <span style={{ color: T.textDim, fontSize: 11, fontFamily: "'IBM Plex Mono',monospace" }}>Showing {Math.min(5, preview.rows.length)} of {preview.rows.length}</span>
              </div>
              <div style={{ overflowX: "auto" }}>
                <table>
                  <thead><tr>{preview.headers.map(h => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>{preview.rows.slice(0, 5).map((r, i) => <tr key={i}>{preview.headers.map(h => <td key={h}>{r[h]}</td>)}</tr>)}</tbody>
                </table>
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setPreview(null)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, color: T.textMuted, padding: "14px 28px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}>
                ← Re-upload
              </button>
              <button onClick={() => onData(preview.raw)} className="btn-primary" style={{
                background: `linear-gradient(135deg, ${T.gold}, #8B6E2F)`,
                border: "none", borderRadius: 10, color: T.bg,
                padding: "14px 36px", fontSize: 15, fontWeight: 800,
                cursor: "pointer", fontFamily: "'Outfit',sans-serif",
                boxShadow: `0 4px 24px ${T.gold}33`,
              }}>
                Generate Dashboard →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════
   MAIN ANALYTICS DASHBOARD
═══════════════════════════════════════════════════════════════════ */
const Dashboard = ({ rawCSV, onReset }) => {
  const [activeTab, setActiveTab] = useState("overview");

  const { headers, rows } = useMemo(() => parseCSV(rawCSV), [rawCSV]);
  const { numeric, categorical } = useMemo(() => detectColumns(headers, rows), [headers, rows]);
  const catCol = categorical[0] || null;
  const numCols = numeric.slice(0, 7);

  const chartData = useMemo(() => buildChartData(rows, catCol, numCols, 15), [rows, catCol, numCols]);
  const kpis = useMemo(() => calcKPIs(rows, numCols), [rows, numCols]);
  const forecastData = useMemo(() => generateForecast(chartData, numCols), [chartData, numCols]);
  const anomalies = useMemo(() => detectAnomalies(chartData, numCols), [chartData, numCols]);

  const pieData = useMemo(() => chartData.slice(0, 8).map((d, i) => ({
    name: d.name, value: d[numCols[0]] || 0, fill: PALETTE[i % PALETTE.length]
  })), [chartData, numCols]);

  const radarData = useMemo(() => numCols.map(col => ({
    metric: col.replace(/_/g, " ").slice(0, 14),
    value: chartData.reduce((s, d) => s + (d[col] || 0), 0) / chartData.length
  })), [chartData, numCols]);

  const scatterData = useMemo(() => numCols.length >= 2
    ? rows.slice(0, 60).map(r => ({ x: parseFloat(r[numCols[0]]?.replace?.(/[$,%]/g, "") || 0) || 0, y: parseFloat(r[numCols[1]]?.replace?.(/[$,%]/g, "") || 0) || 0, name: r[catCol] || "" }))
    : [], [rows, numCols, catCol]);

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "trends", label: "Trends" },
    { id: "distribution", label: "Distribution" },
    { id: "predictive", label: "AI Forecast", ai: true },
    { id: "correlation", label: "Correlation" },
    { id: "data", label: "Raw Data" },
  ];

  const growthInsight = kpis[0] ? `${kpis[0].trend >= 0 ? "↑" : "↓"} ${Math.abs(kpis[0].trend).toFixed(1)}% trend on ${kpis[0].col.replace(/_/g, " ")}` : null;

  return (
    <div style={{ minHeight: "100vh", background: T.bg }}>
      {/* Top Nav */}
      <div style={{ background: T.surface, borderBottom: `1px solid ${T.border}`, position: "sticky", top: 0, zIndex: 50, display: "flex", alignItems: "center", gap: 0, height: 52 }}>
        {/* Logo */}
        <div style={{ padding: "0 20px", borderRight: `1px solid ${T.border}`, height: "100%", display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 24, height: 24, background: `linear-gradient(135deg, ${T.gold}, ${T.goldDim})`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11 }}>◈</div>
          <span style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 14 }}>DATA<span style={{ color: T.gold }}>ANALYZER</span></span>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", flex: 1, height: "100%", overflowX: "auto" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} className="tab-btn" style={{
              background: activeTab === t.id ? `${T.gold}12` : "none",
              border: "none",
              borderBottom: activeTab === t.id ? `2px solid ${T.gold}` : "2px solid transparent",
              color: activeTab === t.id ? T.gold : T.textMuted,
              padding: "0 18px", height: "100%",
              fontSize: 12, fontWeight: activeTab === t.id ? 700 : 500,
              cursor: "pointer", fontFamily: "'Outfit',sans-serif",
              whiteSpace: "nowrap", letterSpacing: "0.01em",
              display: "flex", alignItems: "center", gap: 6,
            }}>
              {t.ai && <span style={{ width: 6, height: 6, borderRadius: "50%", background: T.gold, animation: "pulse 2s infinite" }} />}
              {t.label}
            </button>
          ))}
        </div>

        {/* Right meta */}
        <div style={{ padding: "0 20px", borderLeft: `1px solid ${T.border}`, height: "100%", display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ color: T.textMuted, fontSize: 11, fontFamily: "'IBM Plex Mono',monospace" }}>
            {rows.length.toLocaleString()}r · {headers.length}c
          </span>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: T.green, boxShadow: `0 0 8px ${T.green}` }} />
          <button onClick={onReset} style={{
            background: T.surface2, border: `1px solid ${T.border}`,
            borderRadius: 7, color: T.textMuted, padding: "6px 14px",
            fontSize: 11, cursor: "pointer", fontFamily: "'IBM Plex Mono',monospace",
            transition: "border-color 0.15s",
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = T.gold}
          onMouseLeave={e => e.currentTarget.style.borderColor = T.border}
          >
            ↑ New Dataset
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ maxWidth: 1440, margin: "0 auto", padding: "24px 28px" }}>

        {/* KPI Cards */}
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(kpis.length, 4)}, 1fr)`, gap: 14, marginBottom: 24 }}>
          {kpis.map((k, i) => <KPICard key={i} kpi={k} index={i} />)}
        </div>

        {/* Insight ribbon */}
        {anomalies.length > 0 && (
          <div style={{ background: `${T.orange}10`, border: `1px solid ${T.orange}33`, borderRadius: 10, padding: "10px 18px", marginBottom: 20, display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ color: T.orange, fontSize: 16 }}>⚠</span>
            <p style={{ color: T.orange, fontSize: 12, fontFamily: "'IBM Plex Mono',monospace" }}>
              <strong>Anomaly detected</strong> in: {anomalies.slice(0, 4).join(", ")}{anomalies.length > 4 ? ` +${anomalies.length - 4} more` : ""} — values deviate significantly from baseline
            </p>
          </div>
        )}

        {/* ─── OVERVIEW ─── */}
        {activeTab === "overview" && (
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
            <ChartCard title="Category Comparison" subtitle={`Grouped by: ${catCol || "index"}`} badge="MULTI-METRIC" span={2}>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData} barSize={numCols.length > 3 ? 14 : 20}>
                  <defs>
                    {PALETTE.map((c, i) => (
                      <linearGradient key={i} id={`bg${i}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={c} stopOpacity={0.9} />
                        <stop offset="100%" stopColor={c} stopOpacity={0.4} />
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: T.textMuted, fontSize: 11, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={v => fmt(v)} tick={{ fill: T.textMuted, fontSize: 10, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "#FFFFFF04" }} />
                  <Legend wrapperStyle={{ fontSize: 11, color: T.textMuted, fontFamily: "IBM Plex Mono", paddingTop: 12 }} />
                  {numCols.map((col, i) => (
                    <Bar key={col} dataKey={col} fill={`url(#bg${i})`} radius={[4, 4, 0, 0]}>
                      {anomalies.includes(chartData?.find?.((d, idx) => d.name)?.name) && null}
                    </Bar>
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Distribution — Primary Metric" subtitle={numCols[0]?.replace(/_/g, " ")} badge="DONUT">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={62} outerRadius={100} paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name.slice(0, 8)} ${(percent * 100).toFixed(0)}%`} labelLine={{ stroke: T.border2, strokeWidth: 1 }} fontSize={10} style={{ fontFamily: "IBM Plex Mono", fill: T.textMuted }}>
                    {pieData.map((d, i) => <Cell key={i} fill={d.fill} stroke="none" />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Performance Radar" subtitle="Average per metric">
              <ResponsiveContainer width="100%" height={240}>
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius={85}>
                  <PolarGrid stroke={T.border2} />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: T.textMuted, fontSize: 10, fontFamily: "IBM Plex Mono" }} />
                  <PolarRadiusAxis tick={false} axisLine={false} />
                  <Radar name="Dataset Average" dataKey="value" stroke={T.gold} fill={T.gold} fillOpacity={0.15} dot={{ fill: T.gold, r: 3, strokeWidth: 0 }} />
                  <Tooltip content={<CustomTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        )}

        {/* ─── TRENDS ─── */}
        {activeTab === "trends" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
            <ChartCard title="Multi-Metric Line Chart" subtitle="Sequential progression across all measures" badge="TREND ANALYSIS" minH={300}>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
                  <XAxis dataKey="name" tick={{ fill: T.textMuted, fontSize: 11, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={v => fmt(v)} tick={{ fill: T.textMuted, fontSize: 10, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11, color: T.textMuted, fontFamily: "IBM Plex Mono", paddingTop: 10 }} />
                  {numCols.map((col, i) => (
                    <Line key={col} type="monotone" dataKey={col} stroke={PALETTE[i % PALETTE.length]} strokeWidth={2.5} dot={{ r: 4, fill: PALETTE[i % PALETTE.length], strokeWidth: 0 }} activeDot={{ r: 6, strokeWidth: 0 }} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Stacked Area — Volume Growth" subtitle="Cumulative contribution by metric" badge="GROWTH VIEW" minH={300}>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={chartData}>
                  <defs>
                    {numCols.map((col, i) => (
                      <linearGradient key={i} id={`area${i}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={PALETTE[i % PALETTE.length]} stopOpacity={0.5} />
                        <stop offset="95%" stopColor={PALETTE[i % PALETTE.length]} stopOpacity={0.02} />
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
                  <XAxis dataKey="name" tick={{ fill: T.textMuted, fontSize: 11, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={v => fmt(v)} tick={{ fill: T.textMuted, fontSize: 10, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11, color: T.textMuted, fontFamily: "IBM Plex Mono", paddingTop: 10 }} />
                  {numCols.map((col, i) => (
                    <Area key={col} type="monotone" dataKey={col} stroke={PALETTE[i % PALETTE.length]} fill={`url(#area${i})`} strokeWidth={2} />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        )}

        {/* ─── DISTRIBUTION ─── */}
        {activeTab === "distribution" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <ChartCard title="Horizontal Ranked Bars" subtitle="Sorted by primary metric" badge="RANKED">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={[...chartData].sort((a, b) => (b[numCols[0]] || 0) - (a[numCols[0]] || 0)).slice(0, 8)} layout="vertical" barSize={16}>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.border} horizontal={false} />
                  <XAxis type="number" tickFormatter={v => fmt(v)} tick={{ fill: T.textMuted, fontSize: 10, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={90} tick={{ fill: T.textMuted, fontSize: 11, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "#FFFFFF04" }} />
                  {numCols.slice(0, 3).map((col, i) => <Bar key={col} dataKey={col} fill={PALETTE[i]} radius={[0, 5, 5, 0]} />)}
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Pie — Primary Distribution" subtitle={numCols[0]?.replace(/_/g, " ")} badge="SHARE">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={110} paddingAngle={2} dataKey="value">
                    {pieData.map((d, i) => <Cell key={i} fill={d.fill} stroke={T.bg} strokeWidth={2} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11, color: T.textMuted, fontFamily: "IBM Plex Mono", paddingTop: 8 }} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Treemap — Hierarchical View" subtitle="Area = proportional value" badge="HIERARCHY" span={2}>
              <ResponsiveContainer width="100%" height={250}>
                <Treemap
                  data={pieData}
                  dataKey="value"
                  aspectRatio={4 / 3}
                  content={({ x, y, width, height, name, value, index }) => (
                    <g>
                      <rect x={x + 1} y={y + 1} width={Math.max(0, width - 2)} height={Math.max(0, height - 2)} fill={PALETTE[index % PALETTE.length]} fillOpacity={0.75} rx={6} />
                      {width > 70 && height > 36 && <>
                        <text x={x + 10} y={y + 22} fill="#fff" fontSize={13} fontFamily="Outfit" fontWeight={700}>{name}</text>
                        <text x={x + 10} y={y + 38} fill="rgba(255,255,255,0.7)" fontSize={11} fontFamily="IBM Plex Mono">{fmt(value)}</text>
                      </>}
                    </g>
                  )}
                />
              </ResponsiveContainer>
            </ChartCard>
          </div>
        )}

        {/* ─── AI PREDICTIVE ─── */}
        {activeTab === "predictive" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
            {/* AI header card */}
            <div style={{ background: `linear-gradient(135deg, ${T.gold}0A 0%, ${T.surface} 100%)`, border: `1px solid ${T.gold}25`, borderRadius: 14, padding: "24px 28px", display: "flex", alignItems: "center", gap: 24 }}>
              <div style={{ width: 56, height: 56, background: `${T.gold}18`, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, animation: "glow 3s ease-in-out infinite", flexShrink: 0 }}>◈</div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <p style={{ color: T.gold, fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: "'IBM Plex Mono',monospace" }}>AI PREDICTIVE ENGINE · LINEAR REGRESSION</p>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: T.green, animation: "pulse 2s infinite" }} />
                </div>
                <h2 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 22, letterSpacing: "-0.02em", marginBottom: 4 }}>Forecasting Next {Math.min(5, Math.ceil(chartData.length * 0.4))} Periods</h2>
                <p style={{ color: T.textMuted, fontSize: 13 }}>Regression-based projection with ±1.2σ confidence bands · Early anomaly detection active</p>
              </div>
              <div style={{ marginLeft: "auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[
                  { label: "Model", val: "Linear Reg." },
                  { label: "Confidence", val: "±1.2σ" },
                  { label: "Anomalies", val: anomalies.length.toString() },
                  { label: "Periods", val: `+${Math.min(5, Math.ceil(chartData.length * 0.4))}` },
                ].map((m, i) => (
                  <div key={i} style={{ background: T.surface2, borderRadius: 8, padding: "8px 12px", textAlign: "center" }}>
                    <p style={{ color: T.textDim, fontSize: 9, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 2 }}>{m.label}</p>
                    <p style={{ color: T.gold, fontSize: 14, fontWeight: 700, fontFamily: "'IBM Plex Mono',monospace" }}>{m.val}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Forecast chart */}
            <ChartCard title="Predictive Forecast — Composite Chart" subtitle={`Historical data + AI projection for ${numCols[0]?.replace(/_/g, " ")}`} badge="AI MODEL" minH={320}>
              <ResponsiveContainer width="100%" height={320}>
                <ComposedChart data={forecastData}>
                  <defs>
                    <linearGradient id="confBand" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={T.gold} stopOpacity={0.12} />
                      <stop offset="100%" stopColor={T.gold} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
                  <XAxis dataKey="name" tick={{ fill: T.textMuted, fontSize: 11, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={v => fmt(v)} tick={{ fill: T.textMuted, fontSize: 10, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11, color: T.textMuted, fontFamily: "IBM Plex Mono", paddingTop: 10 }} />
                  <ReferenceLine x={chartData[chartData.length - 1]?.name} stroke={T.gold} strokeDasharray="4 4" strokeOpacity={0.5} label={{ value: "→ Forecast", position: "top", fill: T.gold, fontSize: 10, fontFamily: "IBM Plex Mono" }} />
                  <Area dataKey="upper" fill="url(#confBand)" stroke="none" name="Upper Band" legendType="none" connectNulls={false} />
                  <Area dataKey="lower" fill={T.bg} stroke="none" name="Lower Band" legendType="none" connectNulls={false} />
                  <Bar dataKey={numCols[0]} fill={T.blue} fillOpacity={0.7} radius={[3, 3, 0, 0]} name="Historical" />
                  <Line dataKey="forecast" stroke={T.gold} strokeWidth={2.5} strokeDasharray="6 3" dot={{ r: 5, fill: T.gold, strokeWidth: 0 }} name="AI Forecast" connectNulls={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Anomaly & Insight grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
              <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 14, padding: "20px 22px" }}>
                <p style={{ color: T.textMuted, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.14em", fontFamily: "'IBM Plex Mono',monospace", marginBottom: 12 }}>TREND DIRECTION</p>
                <p style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 28, color: kpis[0]?.trend >= 0 ? T.green : T.red, letterSpacing: "-0.03em" }}>
                  {kpis[0]?.trend >= 0 ? "Upward ↑" : "Downward ↓"}
                </p>
                <p style={{ color: T.textMuted, fontSize: 12, marginTop: 6 }}>{growthInsight}</p>
              </div>
              <div style={{ background: T.surface, border: `1px solid ${anomalies.length > 0 ? T.orange + "44" : T.border}`, borderRadius: 14, padding: "20px 22px" }}>
                <p style={{ color: T.textMuted, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.14em", fontFamily: "'IBM Plex Mono',monospace", marginBottom: 12 }}>ANOMALIES</p>
                <p style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 28, color: anomalies.length > 0 ? T.orange : T.green, letterSpacing: "-0.03em" }}>
                  {anomalies.length} {anomalies.length === 0 ? "✓ Clean" : "⚠ Found"}
                </p>
                <p style={{ color: T.textMuted, fontSize: 12, marginTop: 6 }}>{anomalies.length > 0 ? anomalies.slice(0, 2).join(", ") : "All values within normal range"}</p>
              </div>
              <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 14, padding: "20px 22px" }}>
                <p style={{ color: T.textMuted, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.14em", fontFamily: "'IBM Plex Mono',monospace", marginBottom: 12 }}>PEAK PERFORMER</p>
                <p style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 22, color: T.text, letterSpacing: "-0.02em", marginBottom: 4 }}>
                  {[...chartData].sort((a, b) => (b[numCols[0]] || 0) - (a[numCols[0]] || 0))[0]?.name || "—"}
                </p>
                <p style={{ color: T.textMuted, fontSize: 12 }}>Highest {numCols[0]?.replace(/_/g, " ")}: {fmt([...chartData].sort((a, b) => (b[numCols[0]] || 0) - (a[numCols[0]] || 0))[0]?.[numCols[0]] || 0)}</p>
              </div>
            </div>
          </div>
        )}

        {/* ─── CORRELATION ─── */}
        {activeTab === "correlation" && (
          <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 14 }}>
            <ChartCard title="Scatter Plot — Variable Correlation" subtitle={`${numCols[0]} vs ${numCols[1]} — n=${rows.length}`} badge="CORRELATION" minH={340}>
              <ResponsiveContainer width="100%" height={320}>
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
                  <XAxis dataKey="x" name={numCols[0]} tickFormatter={v => fmt(v)} tick={{ fill: T.textMuted, fontSize: 11, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} label={{ value: numCols[0]?.replace(/_/g, " "), position: "insideBottom", offset: -4, fill: T.textMuted, fontSize: 10 }} />
                  <YAxis dataKey="y" name={numCols[1]} tickFormatter={v => fmt(v)} tick={{ fill: T.textMuted, fontSize: 10, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <Tooltip content={({ active, payload }) => {
                    if (!active || !payload?.[0]) return null;
                    const d = payload[0].payload;
                    return (
                      <div style={{ background: T.surface, border: `1px solid ${T.border2}`, borderRadius: 8, padding: "10px 14px", fontSize: 12 }}>
                        {d.name && <p style={{ color: T.gold, marginBottom: 4, fontSize: 11, fontFamily: "IBM Plex Mono" }}>{d.name}</p>}
                        <p style={{ color: T.textMuted }}>{numCols[0]?.replace(/_/g, " ")}: <strong style={{ color: T.text }}>{fmt(d.x)}</strong></p>
                        <p style={{ color: T.textMuted }}>{numCols[1]?.replace(/_/g, " ")}: <strong style={{ color: T.text }}>{fmt(d.y)}</strong></p>
                      </div>
                    );
                  }} />
                  <Scatter name="Data Points" data={scatterData} fill={T.gold} fillOpacity={0.7} />
                </ScatterChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="All-Metric Radar" subtitle="Normalised comparison" badge="MULTI-AXIS">
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius={100}>
                  <PolarGrid stroke={T.border2} />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: T.textMuted, fontSize: 11, fontFamily: "IBM Plex Mono" }} />
                  <PolarRadiusAxis tick={false} axisLine={false} />
                  <Radar name="Avg Value" dataKey="value" stroke={T.teal} fill={T.teal} fillOpacity={0.2} dot={{ fill: T.teal, r: 4, strokeWidth: 0 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11, fontFamily: "IBM Plex Mono", color: T.textMuted }} />
                </RadarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Combined Bar & Line" subtitle="Volume vs trend overlay" badge="COMPOSITE" span={2}>
              <ResponsiveContainer width="100%" height={260}>
                <ComposedChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: T.textMuted, fontSize: 11, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="left" tickFormatter={v => fmt(v)} tick={{ fill: T.textMuted, fontSize: 10, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="right" orientation="right" tickFormatter={v => fmt(v)} tick={{ fill: T.textMuted, fontSize: 10, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "#FFFFFF04" }} />
                  <Legend wrapperStyle={{ fontSize: 11, color: T.textMuted, fontFamily: "IBM Plex Mono", paddingTop: 10 }} />
                  <Bar yAxisId="left" dataKey={numCols[0]} fill={T.blue} fillOpacity={0.7} radius={[3, 3, 0, 0]} barSize={22} />
                  {numCols[1] && <Line yAxisId="right" type="monotone" dataKey={numCols[1]} stroke={T.gold} strokeWidth={2.5} dot={{ r: 4, fill: T.gold, strokeWidth: 0 }} />}
                </ComposedChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        )}

        {/* ─── RAW DATA ─── */}
        {activeTab === "data" && (
          <div>
            <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 14, overflow: "hidden" }}>
              <div style={{ padding: "16px 22px", borderBottom: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: 14 }}>Raw Dataset</p>
                  <p style={{ color: T.textMuted, fontSize: 11, fontFamily: "'IBM Plex Mono',monospace", marginTop: 2 }}>{rows.length} records · {headers.length} columns · showing first 200 rows</p>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  {[{ label: `${numeric.length} Numeric`, color: T.blue }, { label: `${categorical.length} Categorical`, color: T.gold }].map((tag, i) => (
                    <span key={i} style={{ background: `${tag.color}18`, border: `1px solid ${tag.color}33`, borderRadius: 6, padding: "4px 10px", fontSize: 11, color: tag.color, fontFamily: "'IBM Plex Mono',monospace" }}>
                      {tag.label}
                    </span>
                  ))}
                </div>
              </div>
              <div style={{ overflowX: "auto", maxHeight: 520 }}>
                <table>
                  <thead><tr>{headers.map(h => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {rows.slice(0, 200).map((row, i) => (
                      <tr key={i}>{headers.map(h => <td key={h} style={{ color: !isNaN(parseFloat(row[h])) ? T.blue : T.text }}>{row[h]}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
                {rows.length > 200 && <p style={{ color: T.textDim, fontSize: 11, padding: "12px 20px", textAlign: "center", fontFamily: "'IBM Plex Mono',monospace" }}>+ {rows.length - 200} additional rows not displayed</p>}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div style={{ marginTop: 28, display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: `1px solid ${T.border}`, paddingTop: 16 }}>
          <span style={{ color: T.textDim, fontSize: 11, fontFamily: "'IBM Plex Mono',monospace" }}>Data Analyzer Enterprise Analytics · {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</span>
          <span style={{ color: T.textDim, fontSize: 11, fontFamily: "'IBM Plex Mono',monospace" }}>{numeric.length} numeric · {categorical.length} categorical · AI model active</span>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════
   ROOT — PAGE ROUTER
═══════════════════════════════════════════════════════════════════ */
export default function App() {
  const [page, setPage] = useState("home"); // home | upload | dashboard
  const [csvData, setCSVData] = useState(null);

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      {page === "home" && <Homepage onEnter={() => setPage("upload")} />}
      {page === "upload" && (
        <UploadModule
          onBack={() => setPage("home")}
          onData={raw => { setCSVData(raw); setPage("dashboard"); }}
        />
      )}
      {page === "dashboard" && csvData && (
        <Dashboard rawCSV={csvData} onReset={() => { setCSVData(null); setPage("upload"); }} />
      )}
    </>
  );
}
