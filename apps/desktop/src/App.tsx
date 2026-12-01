import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { changeApplicationLocale } from "./localization/i18n";
import { invoke } from "@tauri-apps/api/core";
import { ActionAudit } from "./components/ActionAudit";
import { AlertEventHistory } from "./components/AlertEventHistory";
import { HealthActionWorkspace } from "./components/HealthActionWorkspace";
import { PerformanceAnomalies } from "./components/PerformanceAnomalies";
import { SystemHealth } from "./components/SystemHealth";

type OperatingSystem = { id: string | null; name: string | null; version: string | null };
type SystemStatus = { operating_system: OperatingSystem; kernel_version: string; architecture: string; hostname: string; cpu_model: string | null; cpu_logical_cores: number; memory_total_bytes: number; memory_available_bytes: number; swap_total_bytes: number; swap_free_bytes: number; uptime_seconds: number };
type FilesystemStatus = { mount_point: string; total_bytes: number; available_bytes: number; used_bytes: number; usage_percent: number };
type ProcessInfo = { pid: number; name: string; state: string; memory_bytes: number };
type NetworkInterface = { name: string; is_up: boolean; rx_bytes: number; tx_bytes: number };
type MonitorSnapshot = { timestamp_ms: number; cpu_percent: number; memory_percent: number; swap_percent: number; network: { name: string; rx_bytes_per_second: number; tx_bytes_per_second: number }[] };
type Section = "dashboard" | "systemHealth" | "healthWorkspace" | "alertHistory" | "monitoring" | "storage" | "processes" | "network" | "actionAudit";

const formatBytes = (bytes: number) => { const units = ["B", "KB", "MB", "GB", "TB"]; let value = bytes; let index = 0; while (value >= 1024 && index < units.length - 1) { value /= 1024; index += 1; } return `${value.toFixed(index === 0 ? 0 : 1)} ${units[index]}`; };
const formatRate = (bytes: number) => `${formatBytes(bytes)}/s`;
const formatUptime = (seconds: number) => `${Math.floor(seconds / 86400)}d ${Math.floor((seconds % 86400) / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;

function Sparkline({ values }: { values: number[] }) { if (values.length < 2) return <div className="spark-empty">Collecting samples…</div>; const width = 420; const height = 100; const max = Math.max(...values, 1); const min = Math.min(...values, 0); const range = Math.max(max - min, 1); const points = values.map((value, index) => `${(index / (values.length - 1)) * width},${height - ((value - min) / range) * height}`).join(" "); return <svg className="sparkline" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none"><polyline points={points} fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" /></svg>; }

export default function App() {
  const { t, i18n } = useTranslation("app");
  const [section, setSection] = useState<Section>("dashboard");
  const [system, setSystem] = useState<SystemStatus | null>(null);
  const [storage, setStorage] = useState<FilesystemStatus[]>([]);
  const [processes, setProcesses] = useState<ProcessInfo[]>([]);
  const [network, setNetwork] = useState<NetworkInterface[]>([]);
  const [history, setHistory] = useState<MonitorSnapshot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refresh() { setLoading(true); setError(null); try { const [nextSystem, nextStorage, nextProcesses, nextNetwork] = await Promise.all([invoke<SystemStatus>("system_status"), invoke<FilesystemStatus[]>("storage_status"), invoke<ProcessInfo[]>("process_status"), invoke<NetworkInterface[]>("network_status")]); setSystem(nextSystem); setStorage(nextStorage); setProcesses(nextProcesses); setNetwork(nextNetwork); } catch (err) { setError(String(err)); } finally { setLoading(false); } }
  async function sampleMonitoring() { try { const snapshot = await invoke<MonitorSnapshot>("monitor_snapshot"); setHistory((current) => [...current.slice(-119), snapshot]); } catch (err) { setError(String(err)); } }
  useEffect(() => { void refresh(); void sampleMonitoring(); }, []);
  useEffect(() => { const timer = window.setInterval(() => { void sampleMonitoring(); }, 1000); return () => window.clearInterval(timer); }, []);
  const latest = history[history.length - 1];
  const averageCpu = useMemo(() => history.length ? history.reduce((sum, item) => sum + item.cpu_percent, 0) / history.length : 0, [history]);
  const peakCpu = useMemo(() => history.length ? Math.max(...history.map((item) => item.cpu_percent)) : 0, [history]);

  return <main className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">LP</div><div><strong>{t("name")}</strong><span>{t("tagline")}</span></div></div>
      <nav>
        {(["dashboard", "systemHealth", "healthWorkspace", "alertHistory", "monitoring", "storage", "processes", "network", "actionAudit"] as Section[]).map((item) => <button key={item} className={`nav-item ${section === item ? "active" : ""}`} onClick={() => setSection(item)}>{t(`navigation.${item}`)}</button>)}
        <button className="nav-item" disabled>{t("navigation.services")}</button><button className="nav-item" disabled>{t("navigation.security")}</button><button className="nav-item" disabled>{t("navigation.aiAssistant")}</button>
      </nav>
    </aside>
    <section className="content">
      <header className="header"><div><p className="eyebrow">{t(`navigation.${section}`).toUpperCase()}</p><h1>{t(`sections.${section}.title`)}</h1><p className="subtitle">{t(`sections.${section}.description`)}</p></div><div className="header__actions"><label className="language-selector"><span className="sr-only">{t("language.label")}</span><select aria-label={t("language.label")} value={i18n.resolvedLanguage ?? "en"} onChange={(event) => void changeApplicationLocale(event.currentTarget.value)}><option value="en">English</option><option value="kn">ಕನ್ನಡ</option></select></label><button className="primary" onClick={() => void refresh()} disabled={loading}>{loading ? t("actions.refreshing") : t("actions.refresh")}</button></div></header>
      {error && <div className="error">{t("errors.readSystemData", { error })}</div>}
      {section === "systemHealth" && <SystemHealth />}
      {section === "healthWorkspace" && <HealthActionWorkspace />}
      {section === "alertHistory" && <AlertEventHistory />}
      {section === "actionAudit" && <ActionAudit />}
      {section === "monitoring" && <section className="monitoring"><div className="monitor-grid"><article className="monitor-card"><div className="monitor-heading"><span className="label">CPU</span><strong>{latest ? `${latest.cpu_percent.toFixed(1)}%` : "—"}</strong></div><Sparkline values={history.map((item) => item.cpu_percent)} /><span className="muted">Average {averageCpu.toFixed(1)}% · Peak {peakCpu.toFixed(1)}%</span></article><article className="monitor-card"><div className="monitor-heading"><span className="label">MEMORY</span><strong>{latest ? `${latest.memory_percent.toFixed(1)}%` : "—"}</strong></div><Sparkline values={history.map((item) => item.memory_percent)} /><span className="muted">Current memory utilization</span></article><article className="monitor-card"><div className="monitor-heading"><span className="label">SWAP</span><strong>{latest ? `${latest.swap_percent.toFixed(1)}%` : "—"}</strong></div><Sparkline values={history.map((item) => item.swap_percent)} /><span className="muted">Current swap utilization</span></article></div><article className="card"><span className="label">NETWORK THROUGHPUT</span>{latest?.network.map((item) => <div className="rate-row" key={item.name}><strong>{item.name}</strong><span>↓ {formatRate(item.rx_bytes_per_second)} · ↑ {formatRate(item.tx_bytes_per_second)}</span></div>)}</article><PerformanceAnomalies /><p className="monitor-note">Live history keeps the latest 120 samples in memory and is discarded when Linux Powerhouse exits.</p></section>}
      {section === "dashboard" && system && <section className="grid"><article className="card wide"><span className="label">{t("dashboard:operatingSystem")}</span><strong>{system.operating_system.name ?? "Linux"}</strong><span>{system.operating_system.version ?? t("dashboard:versionUnavailable")} · {system.architecture}</span></article><article className="card"><span className="label">{t("dashboard:kernel")}</span><strong>{system.kernel_version}</strong><span>{system.hostname}</span></article><article className="card"><span className="label">{t("dashboard:memory")}</span><strong>{formatBytes(system.memory_available_bytes)}</strong><span>{t("dashboard:availableOf", { total: formatBytes(system.memory_total_bytes) })}</span></article><article className="card"><span className="label">{t("dashboard:uptime")}</span><strong>{formatUptime(system.uptime_seconds)}</strong><span>{t("dashboard:logicalCpuCores", { count: system.cpu_logical_cores })}</span></article><article className="card wide"><span className="label">{t("dashboard:storage")}</span><strong>{t("dashboard:filesystems", { count: storage.length })}</strong><span>{t("dashboard:criticallyFull", { count: storage.filter((item) => item.usage_percent >= 90).length })} · {t("dashboard:aboveThreshold", { count: storage.filter((item) => item.usage_percent >= 75).length })}</span></article><article className="card"><span className="label">{t("dashboard:network")}</span><strong>{t("dashboard:active", { count: network.filter((item) => item.is_up).length })}</strong><span>{t("dashboard:interfacesDetected", { count: network.length })}</span></article><article className="card wide"><span className="label">{t("dashboard:processes")}</span><strong>{t("dashboard:topProcesses", { count: processes.length })}</strong><span>{t("dashboard:processesDescription")}</span></article></section>}
      {section === "storage" && <section className="list">{storage.map((item) => <article className="row" key={item.mount_point}><div><strong>{item.mount_point}</strong><span>{formatBytes(item.available_bytes)} available of {formatBytes(item.total_bytes)}</span></div><b>{item.usage_percent}%</b></article>)}</section>}
      {section === "processes" && <section className="list">{processes.map((item) => <article className="row" key={item.pid}><div><strong>{item.name}</strong><span>PID {item.pid} · {item.state}</span></div><b>{formatBytes(item.memory_bytes)}</b></article>)}</section>}
      {section === "network" && <section className="list">{network.map((item) => <article className="row" key={item.name}><div><strong>{item.name}</strong><span>{item.is_up ? "Link up" : "Link down"}</span></div><b>↓ {formatBytes(item.rx_bytes)} · ↑ {formatBytes(item.tx_bytes)}</b></article>)}</section>}
    </section>
  </main>;
}
