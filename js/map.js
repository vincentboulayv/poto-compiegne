// Carte Leaflet : affichage des marqueurs et déplacement de la vue.
// Leaflet est chargé par index.html (variable globale `L`).

import { hasCoords } from './data.js';

export function createMap(elementId, config) {
  const map = L.map(elementId).setView(config.centre, config.zoom);

  L.tileLayer(config.tiles.url, {
    attribution: config.tiles.attribution,
    maxZoom: 19,
  }).addTo(map);

  const layer = L.layerGroup().addTo(map);
  const markers = new Map(); // id → marqueur

  return {
    // Redessine tous les marqueurs. Les poteaux sans coordonnées sont ignorés
    // (ils restent visibles dans la liste).
    render(poteaux, onSelect) {
      layer.clearLayers();
      markers.clear();

      for (const p of poteaux) {
        if (!hasCoords(p)) continue;
        const marker = L.marker([p.latitude, p.longitude], { title: p.nom || p.id });
        marker.on('click', () => onSelect(p.id));
        marker.addTo(layer);
        markers.set(p.id, marker);
      }
    },

    focus(id) {
      const marker = markers.get(id);
      if (marker) map.flyTo(marker.getLatLng(), Math.max(map.getZoom(), 16));
    },

    // Cadre la vue sur l'ensemble des marqueurs (sans effet s'il n'y en a aucun).
    fitAll() {
      if (markers.size === 0) return;
      map.fitBounds(L.featureGroup([...markers.values()]).getBounds().pad(0.1));
    },
  };
}
