// Cartes Leaflet. Leaflet est chargé par les pages carte.html et poteau.html (variable globale `L`).

import { hasCoords } from '../data.js';
import { poteauIcon, suivreZoom } from './icone.js';

function addTiles(map, config) {
  L.tileLayer(config.tiles.url, {
    attribution: config.tiles.attribution,
    maxZoom: 19,
  }).addTo(map);
}

// Grande carte de la page « Carte » : tous les poteaux.
export function createMap(elementId, config) {
  const map = L.map(elementId).setView(config.centre, config.zoom);
  addTiles(map, config);
  suivreZoom(map);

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
        const marker = L.marker([p.latitude, p.longitude], { title: p.nom || p.id, icon: poteauIcon() });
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

// Petite carte de la page d'un poteau : un seul marqueur.
export function createLocationMap(elementId, config, poteau) {
  const point = [poteau.latitude, poteau.longitude];
  // Pas de zoom à la molette : sur une page qui défile, il gênerait la lecture.
  const map = L.map(elementId, { scrollWheelZoom: false }).setView(point, 16);
  addTiles(map, config);
  suivreZoom(map);
  L.marker(point, { title: poteau.nom || poteau.id, icon: poteauIcon() }).addTo(map);
  return map;
}
