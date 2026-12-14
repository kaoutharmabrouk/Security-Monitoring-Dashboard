
import {
  SEVERITY,
  EVENT_STATUS,
  createSecurityEvent,
} from "../types/securityContract.js";

// Types d'événements simulés
const EVENT_TYPES = [
  {
    type: "Brute Force",
    severity: SEVERITY.CRITICAL,
    target: "Web Server",
  },
  {
    type: "DDoS",
    severity: SEVERITY.HIGH,
    target: "Main Network",
  },
  {
    type: "Port Scanning",
    severity: SEVERITY.MEDIUM,
    target: "Router",
  },
  {
    type: "Malware",
    severity: SEVERITY.HIGH,
    target: "Workstation",
  },
  {
    type: "Phishing",
    severity: SEVERITY.LOW,
    target: "Email Server",
  },
];

// Générer une adresse IP fictive
function generateSourceIp() {
  return `203.0.113.${Math.floor(Math.random() * 254) + 1}`;
}

// Générer un nouvel événement
export function generateRandomEvent() {
  const randomIndex = Math.floor(
    Math.random() * EVENT_TYPES.length
  );

  const selectedEvent = EVENT_TYPES[randomIndex];

  const event = {
    id: `EVT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    type: selectedEvent.type,
    severity: selectedEvent.severity,
    sourceIp: generateSourceIp(),
    target: selectedEvent.target,
    timestamp: new Date().toISOString(),
    status: EVENT_STATUS.OPEN,
    description: `Simulated ${selectedEvent.type} activity detected`,
  };

  return createSecurityEvent(event);
}

// Simulateur d'événements
export function createEventSimulator(onEvent, interval = 5000) {
  let timer = null;

  function start() {
    if (timer !== null) return;

    timer = setInterval(() => {
      const newEvent = generateRandomEvent();

      if (typeof onEvent === "function") {
        onEvent(newEvent);
      }

      console.log("New security event:", newEvent);
    }, interval);
  }

  function stop() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  }

  return { start, stop };
}
