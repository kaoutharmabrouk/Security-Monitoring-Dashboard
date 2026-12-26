// Fonctions pures : filtres, tri et pagination des alertes (F07)
const RANK = { low: 1, medium: 2, high: 3, critical: 4 };

export function queryAlerts(alerts, options = {}) {
  const {
    search = "", severity = "all", status = "all",
    sortKey = "timestamp", sortDir = "desc", page = 1, pageSize = 8,
  } = options;
  const needle = search.trim().toLowerCase();

  const rows = alerts.filter((a) =>
    (severity === "all" || a.severity === severity) &&
    (status === "all" || a.status === status) &&
    (!needle || [a.id, a.type, a.sourceIp, a.target, a.description]
      .some((v) => String(v ?? "").toLowerCase().includes(needle))));

  const value = (a) => {
    if (sortKey === "severity") return RANK[a.severity] ?? 0;
    if (sortKey === "timestamp") return Date.parse(a.timestamp) || 0;
    return String(a[sortKey] ?? "").toLowerCase();
  };
  const sign = sortDir === "asc" ? 1 : -1;
  rows.sort((a, b) => {
    const x = value(a), y = value(b);
    return x < y ? -sign : x > y ? sign : 0;
  });

  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(Math.max(1, page), pages);
  return {
    rows: rows.slice((current - 1) * pageSize, current * pageSize),
    total: rows.length, pages, page: current,
  };
}
