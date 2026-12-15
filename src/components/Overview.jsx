import { useMemo, useState } from "react";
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

function TrafficChart({ events, hours, now }) {
  const pointCount = hours === 24 ? 9 : 8;
  const bins = Array.from({ length: pointCount }, (_, index) => {
    const end = now - ((pointCount - 1 - index) * hours * 60 * 60 * 1000) / pointCount;
    const start = now - ((pointCount - index) * hours * 60 * 60 * 1000) / pointCount;
    return events.filter((event) => {
      const time = new Date(event.timestamp).getTime();
      return Number.isFinite(time) && time >= start && (index === pointCount - 1 ? time <= end : time < end);
    }).length;
  });
  const maximum = Math.max(1, ...bins);
  const points = bins.map((value, index) => `${24 + index * 44},${112 - (value / maximum) * 82}`).join(" ");
  const area = `24,112 ${points} ${24 + (pointCount - 1) * 44},112`;

  return (
    <div className="so-traffic-chart">
      <svg viewBox="0 0 400 150" role="img" aria-label="Évolution des événements de sécurité sur la période sélectionnée">
        <defs>
          <linearGradient id="so-traffic-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#9d71e8" stopOpacity=".42" />
            <stop offset="100%" stopColor="#6a2fc8" stopOpacity=".02" />
          </linearGradient>
        </defs>
        {[30, 71, 112].map((y) => <line key={y} x1="24" x2="376" y1={y} y2={y} className="so-chart-grid" />)}
        <polygon points={area} fill="url(#so-traffic-fill)" />
        <polyline points={points} className="so-traffic-line" />
        {bins.map((value, index) => (
          <circle key={`${index}-${value}`} cx={24 + index * 44} cy={112 - (value / maximum) * 82} r="3" className="so-traffic-point" />
        ))}
        <text x="24" y="140">{hours === 24 ? "-24 h" : `-${hours / 24} j`}</text>
        <text x="355" y="140">Maint.</text>
      </svg>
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
  const gradient = entries.reduce((segments, [, count], index) => {
    const from = segments.total;
    const to = from + (sum ? (count / sum) * 100 : 0);
    segments.parts.push(`${colors[index]} ${from}% ${to}%`);
    segments.total = to;
    return segments;
  }, { total: 0, parts: [] }).parts.join(", ");

  if (!entries.length) return <p className="so-overview-empty">Aucune catégorie sur cette période.</p>;

  return (
    <div className="so-attack-types">
      <div className="so-attack-types__donut" style={{ background: `conic-gradient(${gradient})` }} role="img" aria-label="Répartition des types d'attaques" />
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
      </div>
    </section>
  );
}
