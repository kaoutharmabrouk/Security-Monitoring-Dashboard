
const CSV_COLUMNS = [
  { key: "id", label: "ID" },
  { key: "type", label: "Type" },
  { key: "severity", label: "Severity" },
  { key: "sourceIp", label: "Source IP" },
  { key: "target", label: "Target" },
  { key: "timestamp", label: "Timestamp" },
  { key: "status", label: "Status" },
  { key: "description", label: "Description" }
];

function escapeCSV(value) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

export function exportAlertsToCSV(alerts) {
  if (!Array.isArray(alerts) || alerts.length === 0) {
    alert("No alerts available to export.");
    return;
  }

  const headers = CSV_COLUMNS
    .map((column) => escapeCSV(column.label))
    .join(",");

  const rows = alerts.map((alert) =>
    CSV_COLUMNS
      .map((column) => escapeCSV(alert[column.key]))
      .join(",")
  );

  const csvContent = "\uFEFF" + [headers, ...rows].join("\r\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `security-alerts-${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
