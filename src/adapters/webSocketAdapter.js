
import { generateRandomEvent } from "../simulator/eventSimulator.js";

/**
 * F11 - WebSocket Adapter Simulation
 */

export function createWebSocketAdapter(interval = 5000) {
  let timer = null;
  let connected = false;
  let onMessage = null;

  function connect(callback) {
    if (connected) return;

    onMessage = callback;
    connected = true;

    console.log("WebSocket simulation connected.");

    timer = setInterval(() => {
      const event = generateRandomEvent();

      if (typeof onMessage === "function") {
        onMessage(event);
      }

      console.log("WebSocket event received:", event);
    }, interval);
  }

  function disconnect() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }

    connected = false;
    onMessage = null;

    console.log("WebSocket simulation disconnected.");
  }

  function isConnected() {
    return connected;
  }

  return {
    connect,
    disconnect,
    isConnected,
  };
}
