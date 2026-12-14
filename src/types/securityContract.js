
/**
 * Security Monitoring Dashboard
 * F10 - Data Contract
 *
 * Contrat commun pour les événements de sécurité.
 */

export const SEVERITY = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical",
};

export const EVENT_STATUS = {
  OPEN: "open",
  RESOLVED: "resolved",
  IGNORED: "ignored",
};

/**
 * Structure d'un événement de sécurité.
 *
 * {
 *   id: string,
 *   type: string,
 *   severity: string,
 *   sourceIp: string,
 *   target: string,
 *   timestamp: string,
 *   status: string,
 *   description: string
 * }
 */
export function createSecurityEvent(event) {
  return {
    id: event.id,
    type: event.type,
    severity: event.severity,
    sourceIp: event.sourceIp,
    target: event.target,
    timestamp: event.timestamp,
    status: event.status,
    description: event.description,
  };
}
