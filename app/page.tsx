"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line,
  LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import {
  Activity, AlertTriangle, Boxes, CalendarDays, CheckCircle2, ChevronDown,
  CircleHelp, Download, LayoutDashboard, Menu, Package, Search, ShieldCheck,
  Sparkles, TrendingDown, TrendingUp, X
} from "lucide-react";

type Row = [number, number, number, number, string, number[], number[]];
type Dashboard = {
  dibuat: string; horizon: number; periode_uji: string; model_terbaik: string;
  metrik: { model: string; RMSE: number; MAE: number; MAPE: number; WAPE: number }[];
  tgl_hist: string[]; tgl_pred: string[];
  rows: Row[];
  val: { tgl: string[]; a: number[]; p: number[] };
  stok_simulasi: boolean;
};
type Recommendation = {
  store: number; item: number; prediksi_permintaan: number; sigma: number;
  stok_pengaman: number; rekomendasi_stok: number; stok_saat_ini_simulasi: number;
  status_stok: string; pred_d1: number; pred_d2: number; pred_d3: number;
  pred_d4: number; pred_d5: number; pred_d6: number; pred_d7: number;
};

const fmt = (n: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(n);
const fmt2 = (n: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n);
const dateLabel = (s: string) => new Date(s + "T00:00:00").toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
const COLORS = ["#2563eb", "#0d9488", "#f59e0b", "#94a3b8"];

export default function Home() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Semua");
  const [active, setActive] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/data/dashboard_data.json").then(r => { if (!r.ok) throw new Error("dashboard_data.json tidak ditemukan"); return r.json(); }),
      fetch("/data/rekomendasi_7hari.csv").then(r => { if (!r.ok) throw new Error("rekomendasi_7hari.csv tidak ditemukan"); return r.text(); })
    ]).then(([d, csv]) => {
      setData(d);
      const lines = csv.trim().split(/\r?\n/);
      const headers = lines[0].split(",");
      const parsed = lines.slice(1).map(line => {
        const vals = line.split(",");
        const obj: Record<string, string | number> = {};
        headers.forEach((h, i) => { const v = vals[i] ?? ""; obj[h] = v !== "" && !Number.isNaN(Number(v)) ? Number(v) : v; });
        return obj as unknown as Recommendation;
      });
      setRecommendations(parsed);
    }).catch(err => console.error(err)).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => recommendations.filter(r => {
    const matches = `${r.store} ${r.item}`.toLowerCase().includes(query.toLowerCase());
    return matches && (status === "Semua" || r.status_stok === status);
  }), [recommendations, query, status]);

  const summary = useMemo(() => {
    const counts = { Menipis: 0, Aman: 0, Berlebih: 0 };
    recommendations.forEach(r => { if (r.status_stok in counts) counts[r.status_stok as keyof typeof counts]++; });
    return counts;
  }, [recommendations]);

  const chartData = useMemo(() => data?.val.tgl.map((tgl, i) => ({
    tanggal: dateLabel(tgl), aktual: data.val.a[i], prediksi: data.val.p[i]
  })) ?? [], [data]);

  const forecastData = useMemo(() => data?.tgl_pred.map((tgl, i) => {
    const totals = data.rows.reduce((sum, row) => sum + (row[6]?.[i] ?? 0), 0);
    return { tanggal: dateLabel(tgl), permintaan: Math.round(totals) };
  }) ?? [], [data]);

  const pieData = [
    { name: "Menipis", value: summary.Menipis },
    { name: "Aman", value: summary.Aman },
    { name: "Berlebih", value: summary.Berlebih }
  ].filter(x => x.value > 0);

  const downloadCSV = () => {
    const headers = ["store", "item", "prediksi_permintaan", "sigma", "stok_pengaman", "rekomendasi_stok", "stok_saat_ini_simulasi", "status_stok", "pred_d1", "pred_d2", "pred_d3", "pred_d4", "pred_d5", "pred_d6", "pred_d7"];
    const csv = [headers.join(","), ...filtered.map(r => headers.map(h => String((r as unknown as Record<string, unknown>)[h] ?? "")).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a"); a.href = url; a.download = "rekomendasi-stok.csv"; a.click(); URL.revokeObjectURL(url);
  };

  const nav = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Rekomendasi Stok", icon: Package },
    { name: "Prediksi 7 Hari", icon: CalendarDays },
    { name: "Perbandingan Model", icon: Activity }
  ];
  const changePage = (name: string) => { setActive(name); setMobileOpen(false); };

  if (loading) return <main className="loading"><div className="loader" /><p>Memuat data Stok Pintar AI...</p></main>;
  if (!data) return <main className="loading"><CircleHelp size={36} /><h2>Data dashboard belum bisa dimuat</h2><p>Pastikan folder public/data berisi dashboard_data.json dan rekomendasi_7hari.csv.</p></main>;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Boxes size={22} /></div><div><b>Stok Pintar AI</b><small>Inventory Intelligence</small></div><button className="close-mobile" onClick={() => setMobileOpen(false)}><X /></button></div>
      <div className="nav-label">MENU UTAMA</div>
      <nav>{nav.map(n => { const Icon = n.icon; return <button key={n.name} onClick={() => changePage(n.name)} className={`nav-item ${active === n.name ? "active" : ""}`}><Icon size={18} /><span>{n.name}</span></button>; })}</nav>
    </aside>
    {mobileOpen && <div className="scrim" onClick={() => setMobileOpen(false)} />}
    <main className="main-area">
      <header className="topbar"><button className="menu-button" onClick={() => setMobileOpen(true)}><Menu /></button><div className="crumb">Workspace <span>/</span> <b>{active}</b></div><div className="top-right"><span className="live-pill"><i /> DATA SIAP</span><div className="avatar">SP</div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">INVENTORY ANALYTICS PLATFORM</div><h1>{active === "Dashboard" ? "Dashboard" : active}</h1><p>{active === "Dashboard" ? "Pantau kondisi persediaan dan hasil analisis prediksi dalam satu tampilan." : active === "Rekomendasi Stok" ? "Daftar rekomendasi kebutuhan stok berdasarkan hasil prediksi model." : active === "Prediksi 7 Hari" ? "Ringkasan estimasi permintaan untuk tujuh hari ke depan." : "Evaluasi performa model berdasarkan metrik pengujian."}</p></div><div className="date-chip"><CalendarDays size={16} /> Data dibuat {data.dibuat}</div></div>

        {active === "Dashboard" && <>
          <section className="metric-grid">
            <Metric icon={<Boxes />} label="Total kombinasi toko-item" value={fmt(recommendations.length)} sub="Data rekomendasi tersedia" tone="blue" />
            <Metric icon={<AlertTriangle />} label="Stok menipis" value={fmt(summary.Menipis)} sub="Perlu perhatian" tone="orange" />
            <Metric icon={<CheckCircle2 />} label="Stok aman" value={fmt(summary.Aman)} sub="Sesuai kebutuhan" tone="green" />
            <Metric icon={<TrendingDown />} label="Stok berlebih" value={fmt(summary.Berlebih)} sub="Evaluasi persediaan" tone="purple" />
          </section>
          <section className="chart-grid">
            <div className="panel large-panel"><PanelTitle title="Aktual vs Prediksi" subtitle="Periode pengujian model" tag="MODEL EVALUATION" /><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf1f6" /><XAxis dataKey="tanggal" tick={{ fontSize: 11, fill: "#8491a5" }} interval={12} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "#8491a5" }} axisLine={false} tickLine={false} /><Tooltip /><Legend /><Line type="monotone" dataKey="aktual" name="Aktual" stroke="#2563eb" strokeWidth={2.2} dot={false} /><Line type="monotone" dataKey="prediksi" name="Prediksi" stroke="#14b8a6" strokeWidth={2.2} dot={false} /></LineChart></ResponsiveContainer></div><div className="chart-foot"><span><i className="legend-blue" /> Nilai aktual</span><span><i className="legend-teal" /> Hasil prediksi</span><span className="foot-note">Rentang: {data.periode_uji}</span></div></div>
            <div className="panel"><PanelTitle title="Komposisi status stok" subtitle="Berdasarkan 500 rekomendasi" /><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pieData} dataKey="value" nameKey="name" innerRadius={65} outerRadius={91} paddingAngle={3} stroke="none">{pieData.map((e, i) => <Cell key={e.name} fill={e.name === "Menipis" ? "#f59e0b" : e.name === "Aman" ? "#10b981" : "#8b5cf6"} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="donut-center"><b>{fmt(recommendations.length)}</b><span>Item</span></div></div><div className="status-legend"><div><i className="dot orange" />Menipis <b>{summary.Menipis}</b></div><div><i className="dot green" />Aman <b>{summary.Aman}</b></div><div><i className="dot purple" />Berlebih <b>{summary.Berlebih}</b></div></div></div>
          </section>
          <section className="panel model-highlight"><div className="highlight-icon"><ShieldCheck size={23} /></div><div className="highlight-text"><span>MODEL TERBAIK BERDASARKAN HASIL PENGUJIAN</span><h3>{data.model_terbaik}</h3><p>RMSE {fmt2(data.metrik[0]?.RMSE ?? 0)} · MAE {fmt2(data.metrik[0]?.MAE ?? 0)} · MAPE {fmt2(data.metrik[0]?.MAPE ?? 0)}%</p></div><button className="text-button" onClick={() => changePage("Perbandingan Model")}>Lihat evaluasi <TrendingUp size={16} /></button></section>
          <section className="panel table-panel"><PanelTitle title="Rekomendasi stok terbaru" subtitle="Cuplikan 8 data rekomendasi" action={<button className="text-button" onClick={() => changePage("Rekomendasi Stok")}>Lihat semua <TrendingUp size={15} /></button>} /><RecommendationTable rows={recommendations.slice(0, 8)} /></section>
        </>}

        {active === "Rekomendasi Stok" && <section className="panel table-panel"><div className="table-toolbar"><PanelTitle title="Daftar rekomendasi stok" subtitle={`${filtered.length} dari ${recommendations.length} data`} /><button className="export-button" onClick={downloadCSV}><Download size={16} /> Unduh CSV</button></div><div className="filters"><div className="search-box"><Search size={17} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Cari store atau item..." /></div><div className="select-wrap"><select value={status} onChange={e => setStatus(e.target.value)}><option>Semua</option><option>Menipis</option><option>Aman</option><option>Berlebih</option></select><ChevronDown size={15} /></div></div><RecommendationTable rows={filtered} /></section>}

        {active === "Prediksi 7 Hari" && <><section className="metric-grid three"><Metric icon={<CalendarDays />} label="Horizon prediksi" value={`${data.horizon} Hari`} sub="Periode proyeksi" tone="blue" /><Metric icon={<Sparkles />} label="Tanggal mulai" value={dateLabel(data.tgl_pred[0])} sub={data.tgl_pred[0]} tone="green" /><Metric icon={<Activity />} label="Tanggal akhir" value={dateLabel(data.tgl_pred[data.tgl_pred.length - 1])} sub={data.tgl_pred[data.tgl_pred.length - 1]} tone="purple" /></section><section className="panel"><PanelTitle title="Estimasi total permintaan" subtitle="Akumulasi prediksi dari seluruh kombinasi toko dan item" /><div className="forecast-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={forecastData} margin={{ top: 10, right: 15, left: 0, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf1f6" /><XAxis dataKey="tanggal" tick={{ fontSize: 12, fill: "#8491a5" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "#8491a5" }} axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="permintaan" name="Prediksi permintaan" fill="#2563eb" radius={[7, 7, 0, 0]} /></BarChart></ResponsiveContainer></div></section><section className="panel table-panel"><PanelTitle title="Tanggal prediksi" subtitle="Nilai estimasi per hari" /><div className="forecast-list">{forecastData.map((f, i) => <div className="forecast-row" key={f.tanggal}><span className="forecast-day">Hari {i + 1}</span><b>{f.tanggal}</b><div className="mini-bar"><i style={{ width: `${Math.max(4, (f.permintaan / Math.max(...forecastData.map(x => x.permintaan))) * 100)}%` }} /></div><strong>{fmt(f.permintaan)}</strong></div>)}</div></section></>}

        {active === "Perbandingan Model" && <><section className="metric-grid"><Metric icon={<ShieldCheck />} label="Model terbaik" value={data.model_terbaik} sub="Berdasarkan RMSE terendah" tone="green" /><Metric icon={<Activity />} label="Jumlah model diuji" value={String(data.metrik.length)} sub="Algoritma dibandingkan" tone="blue" /><Metric icon={<TrendingDown />} label="RMSE terbaik" value={fmt2(Math.min(...data.metrik.map(m => m.RMSE)))} sub="Semakin kecil semakin baik" tone="purple" /><Metric icon={<Sparkles />} label="MAPE terbaik" value={`${fmt2(Math.min(...data.metrik.map(m => m.MAPE)))}%`} sub="Persentase error" tone="orange" /></section><section className="panel"><PanelTitle title="Perbandingan metrik model" subtitle="Semakin rendah nilai error, semakin baik performa model" /><div className="model-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.metrik} margin={{ top: 15, right: 12, left: 0, bottom: 8 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf1f6" /><XAxis dataKey="model" tick={{ fontSize: 10, fill: "#64748b" }} interval={0} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "#8491a5" }} axisLine={false} tickLine={false} /><Tooltip /><Legend /><Bar dataKey="RMSE" fill="#2563eb" radius={[5, 5, 0, 0]} /><Bar dataKey="MAE" fill="#14b8a6" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></section><section className="panel table-panel"><PanelTitle title="Detail hasil evaluasi" subtitle={`Periode uji: ${data.periode_uji}`} /><div className="table-scroll"><table><thead><tr><th>Model</th><th>RMSE</th><th>MAE</th><th>MAPE</th><th>WAPE</th></tr></thead><tbody>{data.metrik.map((m, i) => <tr key={m.model}><td><b>{m.model}</b>{i === 0 && <span className="best-badge">Terbaik</span>}</td><td>{fmt2(m.RMSE)}</td><td>{fmt2(m.MAE)}</td><td>{fmt2(m.MAPE)}%</td><td>{fmt2(m.WAPE)}%</td></tr>)}</tbody></table></div></section></>}
        <footer className="footer"><span>© 2026 Stok Pintar AI</span><span>Data bersumber dari hasil pengolahan model · Spark & TensorFlow</span></footer>
      </div>
    </main>
  </div>;
}

function Metric({ icon, label, value, sub, tone }: { icon: React.ReactNode; label: string; value: string; sub: string; tone: string }) {
  return <div className="metric-card"><div className={`metric-icon ${tone}`}>{icon}</div><div className="metric-label">{label}</div><div className="metric-value">{value}</div><div className="metric-sub">{sub}</div></div>;
}
function PanelTitle({ title, subtitle, tag, action }: { title: string; subtitle: string; tag?: string; action?: React.ReactNode }) {
  return <div className="panel-title"><div>{tag && <div className="panel-tag">{tag}</div>}<h2>{title}</h2><p>{subtitle}</p></div>{action}</div>;
}
function RecommendationTable({ rows }: { rows: Recommendation[] }) {
  return <div className="table-scroll"><table><thead><tr><th>Store</th><th>Item</th><th>Prediksi kebutuhan</th><th>Stok saat ini*</th><th>Rekomendasi stok</th><th>Status</th></tr></thead><tbody>{rows.map(r => <tr key={`${r.store}-${r.item}`}><td>Store {r.store}</td><td><b>Item {r.item}</b></td><td>{fmt2(r.prediksi_permintaan)}</td><td>{fmt(r.stok_saat_ini_simulasi)}</td><td><b>{fmt(r.rekomendasi_stok)}</b></td><td><span className={`status-badge ${r.status_stok.toLowerCase()}`}>{r.status_stok}</span></td></tr>)}</tbody></table>{rows.length === 0 && <div className="empty">Tidak ada data yang cocok dengan pencarian.</div>}<div className="table-note">* Stok saat ini merupakan nilai simulasi sesuai dataset sumber.</div></div>;
}
