import { useEffect, useMemo, useRef, useState } from "react";
import attacks from "../data/attacks.json";
import "../styles/Overview.css";

const PERIODS = [
  { id: "24h", label: "24 h", hours: 24 },
  { id: "7d", label: "7 j", hours: 24 * 7 },
  { id: "30d", label: "30 j", hours: 24 * 30 },
];

const SEVERITY_WEIGHT = { low: 1, medium: 2, high: 3, critical: 4 };

function withinPeriod(event, start, end) {
  const timestamp = new Date(event.timestamp).getTime();
  return Number.isFinite(timestamp) && timestamp >= start && timestamp <= end;
}

function percentageChange(current, previous) {
  if (!previous) return current ? "+100%" : "0%";
  const change = Math.round(((current - previous) / previous) * 100);
  return `${change > 0 ? "+" : ""}${change}%`;
}

function MetricCard({ icon, label, value, change, tone }) {
  return (
    <article className="so-overview-metric">
      <span className={`so-overview-metric__icon ${tone}`} aria-hidden="true">{icon}</span>
      <div className="so-overview-metric__body">
        <span className="so-overview-metric__label">{label}</span>
        <div className="so-overview-metric__value-row">
          <strong>{value}</strong>
          <span className="so-overview-metric__change">{change}</span>
        </div>
        <span className="so-overview-metric__caption">vs période précédente</span>
      </div>
    </article>
  );
}

function ChartCanvas({ type, data, options, label, className = "" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let chart;

    import("chart.js").then((chartJs) => {
      if (cancelled || !canvasRef.current) return;
      chartJs.Chart.register(
        chartJs.BarController,
        chartJs.BarElement,
        chartJs.CategoryScale,
        chartJs.DoughnutController,
        chartJs.LinearScale,
        chartJs.LineController,
        chartJs.LineElement,
        chartJs.PointElement,
        chartJs.Tooltip,
      );
      chart = new chartJs.Chart(canvasRef.current, { type, data, options });
    });

    return () => {
      cancelled = true;
      chart?.destroy();
    };
  }, [data, label, options, type]);

  return (
    <div className={`so-chart-canvas ${className}`}>
      <canvas ref={canvasRef} role="img" aria-label={label} />
    </div>
  );
}

function TrafficChart({ events, hours, now }) {
  const pointCount = hours === 24 ? 9 : 8;
  const duration = hours * 60 * 60 * 1000;
  const bucketSize = duration / pointCount;
  const bins = Array.from({ length: pointCount }, (_, index) => {
    const start = now - duration + index * bucketSize;
    const end = start + bucketSize;
    return events.filter((event) => {
      const time = new Date(event.timestamp).getTime();
      return Number.isFinite(time) && time >= start && (index === pointCount - 1 ? time <= end : time < end);
    }).length;
  });
  const labels = Array.from({ length: pointCount }, (_, index) => {
    const time = new Date(now - duration + index * bucketSize);
    return hours === 24
      ? time.toLocaleTimeString("fr-FR", { hour: "2-digit" })
      : time.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" });
  });
  const data = {
    labels,
    datasets: [{
      label: "Événements",
      data: bins,
      borderColor: "#b36bff",
      backgroundColor: "rgba(157, 113, 232, .2)",
      pointBackgroundColor: "#d1b8ff",
      pointBorderColor: "#8b42e6",
      pointRadius: 3,
      fill: true,
      tension: 0.35,
    }],
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { enabled: true } },
    scales: {
      x: { ticks: { color: "#a99abf", maxTicksLimit: 5 }, grid: { display: false } },
      y: { beginAtZero: true, ticks: { color: "#a99abf", precision: 0 }, grid: { color: "rgba(255,255,255,.08)" } },
    },
  };

  return (
    <div className="so-traffic-chart">
      <ChartCanvas type="line" data={data} options={options} label="Évolution du trafic d’événements de sécurité" />
      <div className="so-chart-summary"><span>Événements observés</span><strong>{events.length}</strong></div>
    </div>
  );
}

function AttackTypes({ events }) {
  const totals = events.reduce((result, event) => {
    const type = event.type || "Autre";
    result[type] = (result[type] || 0) + 1;
    return result;
  }, {});
  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const colors = ["#9d71e8", "#6a2fc8", "#d1b8ff", "#b36bff", "#7846bd"];
  const sum = entries.reduce((total, [, count]) => total + count, 0);
  const chartData = {
    labels: entries.map(([type]) => type),
    datasets: [{
      data: entries.map(([, count]) => count),
      backgroundColor: entries.map((_, index) => colors[index]),
      borderColor: "#171032",
      borderWidth: 4,
      hoverOffset: 5,
    }],
  };
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "68%",
    plugins: { legend: { display: false } },
  };

  if (!entries.length) return <p className="so-overview-empty">Aucune catégorie sur cette période.</p>;

  return (
    <div className="so-attack-types">
      <ChartCanvas type="doughnut" data={chartData} options={chartOptions} label="Répartition des types d’attaques" className="so-attack-types__donut" />
      <ul>
        {entries.map(([type, count], index) => (
          <li key={type}>
            <span className="so-attack-types__name"><i style={{ backgroundColor: colors[index] }} />{type}</span>
            <strong>{Math.round((count / sum) * 100)}%</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SeverityChart({ events }) {
  const severities = ["critical", "high", "medium", "low"];
  const totals = severities.map((severity) => events.filter((event) => event.severity === severity).length);
  const data = {
    labels: severities.map((severity) => ({ critical: "Critique", high: "Élevée", medium: "Moyenne", low: "Faible" })[severity]),
    datasets: [{
      label: "Alertes",
      data: totals,
      backgroundColor: ["#ff456a", "#ff9f43", "#9d71e8", "#20d6a0"],
      borderRadius: 6,
      maxBarThickness: 34,
    }],
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: "#c8b8df" }, grid: { display: false } },
      y: { beginAtZero: true, ticks: { color: "#a99abf", precision: 0 }, grid: { color: "rgba(255,255,255,.08)" } },
    },
  };

  return <ChartCanvas type="bar" data={data} options={options} label="Nombre d’alertes par niveau de sévérité" className="so-severity-chart" />;
}

function RiskGauge({ risk, score }) {
  const level = risk < 30 ? "Low" : risk < 65 ? "Medium" : "High";
  return (
    <div className="so-risk-gauge">
      <div className="so-risk-gauge__arc" style={{ "--risk-arc": `${risk / 2}%` }}>
        <div className="so-risk-gauge__value"><strong>{risk}%</strong><span>{level}</span></div>
      </div>
      <div className="so-risk-gauge__score"><span>Security Score</span><strong>{score}%</strong></div>
    </div>
  );
}

export default function Overview({ alerts, loading, error }) {
  const [periodId, setPeriodId] = useState("24h");
  const period = PERIODS.find((item) => item.id === periodId) || PERIODS[0];
  const now = alerts.reduce((latest, event) => {
    const time = new Date(event.timestamp).getTime();
    return Number.isFinite(time) ? Math.max(latest, time) : latest;
  }, 0);
  const start = now - period.hours * 60 * 60 * 1000;
  const previousStart = start - period.hours * 60 * 60 * 1000;

  const metrics = useMemo(() => {
    const current = alerts.filter((event) => withinPeriod(event, start, now));
    const previous = alerts.filter((event) => withinPeriod(event, previousStart, start));
    const currentAttacks = attacks.filter((event) => withinPeriod(event, start, now));
    const open = current.filter((event) => event.status === "open").length;
    const weightedRisk = current.length
      ? Math.round((current.reduce((sum, event) => sum + (SEVERITY_WEIGHT[event.severity] || 1), 0) / (current.length * 4)) * 100)
      : 0;
    const previousRisk = previous.length
      ? Math.round((previous.reduce((sum, event) => sum + (SEVERITY_WEIGHT[event.severity] || 1), 0) / (previous.length * 4)) * 100)
      : 0;
    return {
      current,
      previous,
      currentAttacks,
      open,
      previousOpen: previous.filter((event) => event.status === "open").length,
      blocked: currentAttacks.filter((event) => event.status === "blocked").length,
      previousBlocked: attacks.filter((event) => withinPeriod(event, previousStart, start) && event.status === "blocked").length,
      risk: weightedRisk,
      score: Math.max(0, 100 - weightedRisk),
      previousScore: Math.max(0, 100 - previousRisk),
    };
  }, [alerts, start, now, previousStart]);

  const change = (current, previous) => percentageChange(current, previous);

  return (
    <section className="so-overview" aria-label="Vue générale de la sécurité">
      <div className="so-overview-heading">
        <div><h2>Security Overview</h2><p>État de sécurité et activité réseau</p></div>
        <div className="so-period-filter" role="group" aria-label="Période des indicateurs">
          {PERIODS.map((item) => (
            <button key={item.id} type="button" aria-pressed={periodId === item.id} className={periodId === item.id ? "active" : ""} onClick={() => setPeriodId(item.id)}>{item.label}</button>
          ))}
        </div>
      </div>

      {error && <p className="so-overview-message so-overview-message--error" role="alert">{error} Les événements déjà disponibles restent affichés.</p>}
      {loading ? <p className="so-overview-message" role="status">Chargement des indicateurs…</p> : null}
      {!loading && !error && alerts.length === 0 && <p className="so-overview-message" role="status">Aucun événement disponible. Les indicateurs apparaîtront dès réception des données.</p>}

      <div className="so-overview-metrics">
        <MetricCard icon="✦" label="Threats" value={metrics.current.length} change={change(metrics.current.length, metrics.previous.length)} tone="violet" />
        <MetricCard icon="♟" label="Open Alerts" value={metrics.open} change={change(metrics.open, metrics.previousOpen)} tone="pink" />
        <MetricCard icon="✓" label="Blocked Attacks" value={metrics.blocked} change={change(metrics.blocked, metrics.previousBlocked)} tone="blue" />
        <MetricCard icon="★" label="Security Score" value={`${metrics.score}%`} change={change(metrics.score, metrics.previousScore)} tone="gold" />
      </div>

      <div className="so-overview-panels">
        <article className="so-overview-panel so-overview-panel--traffic">
          <div className="so-overview-panel__heading"><div><h3>Network Traffic</h3><p>Événements de sécurité dans le temps</p></div><span className="so-live-pill"><i />Live</span></div>
          {metrics.current.length ? <TrafficChart events={metrics.current} hours={period.hours} now={now} /> : <p className="so-overview-empty">Aucune donnée de trafic pour cette période.</p>}
        </article>
        <article className="so-overview-panel">
          <div className="so-overview-panel__heading"><div><h3>Risk Level</h3><p>Calculé selon la sévérité des événements</p></div></div>
          <RiskGauge risk={metrics.risk} score={metrics.score} />
        </article>
        <article className="so-overview-panel">
          <div className="so-overview-panel__heading"><div><h3>Attack Types</h3><p>Répartition des alertes observées</p></div></div>
          <AttackTypes events={metrics.current} />
        </article>
        <article className="so-overview-panel">
          <div className="so-overview-panel__heading"><div><h3>Severity</h3><p>Alertes par niveau de sévérité</p></div></div>
          {metrics.current.length ? <SeverityChart events={metrics.current} /> : <p className="so-overview-empty">Aucune sévérité à afficher pour cette période.</p>}
        </article>
      </div>
    </section>
  );
}
