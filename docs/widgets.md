# Documentation des widgets

## Widgets de la bibliothèque (`dist/sec-monitor.iife.js`)

| Fonction | Slot | Rôle |
|---|---|---|
| `mountAlerts(element)` | `alerts` | Tableau (recherche, filtres, tri, pagination) et fenêtre Resolve / Ignore |
| `mountLogs(element)` | `logs` | Journaux en direct, bouton Pause |
| `mountNotifications(element)` | hôte | Avertissements pour les alertes high et critical |

Chaque fonction retourne une fonction de nettoyage.

```html
<link rel="stylesheet" href="dist/sec-monitor.css">
<div id="security-dashboard"></div>
<script src="dist/sec-monitor.iife.js"></script>
<script>
  SecMonitor.init({ target: "#security-dashboard", theme: "dark" });
  SecMonitor.mountAlerts(SecMonitor.getSlot("alerts"));
  SecMonitor.mountLogs(SecMonitor.getSlot("logs"));
  SecMonitor.mountNotifications(SecMonitor.getRoot());
  SecMonitor.loadAlerts().then(SecMonitor.startSimulation);
</script>
```

Une résolution ou un rejet émet l'événement DOM `so:incident` avec `{ id, status }`.
Appeler les fonctions de nettoyage avant `SecMonitor.destroy()`.

## Composants de l'application React

| Composant | Rôle |
|---|---|
| `Overview` | Indicateurs, graphiques, niveau de risque, filtres de période |
| `AttackMap` | Carte des attaques |
| `Devices` | Liste des appareils |
| `WidgetHost` | Affiche les widgets alertes et journaux dans React |

## Limites
Les données sont simulées. Les statuts modifiés sont perdus au rechargement de la page.
