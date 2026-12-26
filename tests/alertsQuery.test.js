import { test } from "node:test";
import assert from "node:assert/strict";
import { queryAlerts } from "../src/widgets/alertsQuery.js";

const data = ["low", "critical", "medium", "high"].map((severity, i) => ({
  id: `A${i}`, type: `T${i}`, severity, status: i % 2 ? "resolved" : "open",
  timestamp: `2026-12-14T0${i}:00:00Z`, sourceIp: `10.0.0.${i}`,
}));

test("tri par sévérité", () => {
  const { rows } = queryAlerts(data, { sortKey: "severity" });
  assert.deepEqual(rows.map((a) => a.severity), ["critical", "high", "medium", "low"]);
});
test("recherche et filtres", () => {
  assert.equal(queryAlerts(data, { search: "10.0.0.2" }).total, 1);
  assert.equal(queryAlerts(data, { status: "open" }).total, 2);
  assert.equal(queryAlerts(data, { severity: "high", status: "open" }).total, 0);
});
test("pagination bornée", () => {
  const result = queryAlerts(data, { pageSize: 3, page: 9 });
  assert.deepEqual([result.page, result.pages, result.rows.length], [2, 2, 1]);
});
