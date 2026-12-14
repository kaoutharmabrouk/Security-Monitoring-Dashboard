
import alertsData from "../data/alerts.json";

/**
 * REST Adapter - Simulation
 * Source de données locale simulant une API REST.
 */

let mockEvents = [...alertsData];

export function createRestAdapter() {
  async function getEvents() {
    // Simuler un petit délai de réponse API
    await new Promise((resolve) => setTimeout(resolve, 500));

    return [...mockEvents];
  }

  async function sendEvent(event) {
    await new Promise((resolve) => setTimeout(resolve, 300));

    mockEvents = [event, ...mockEvents];

    return event;
  }

  return {
    getEvents,
    sendEvent,
  };
}
