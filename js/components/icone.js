// Icône des marqueurs : un poteau blanc surmonté d'une boule, avec deux plaques de direction.
// Dessinée en SVG (pas de fichier image) ; le contour vert la garde lisible sur le fond de carte.
// Leaflet est chargé par les pages carte.html et poteau.html (variable globale `L`).

const SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 44" width="28" height="44" aria-hidden="true" focusable="false">
  <g fill="#fff" stroke="#1f3f27" stroke-width="1.5" stroke-linejoin="round">
    <rect x="2" y="13" width="9" height="5" rx="1"/>
    <rect x="17" y="13" width="9" height="5" rx="1"/>
    <rect x="11" y="9" width="6" height="31" rx="1"/>
    <circle cx="14" cy="6" r="4.5"/>
    <rect x="9" y="38" width="10" height="5" rx="1"/>
  </g>
</svg>`;

// Taille de l'icône selon le zoom : 40 % au zoom 11 (vue d'ensemble), 100 % à partir du zoom 16.
// Réglable ici : ZOOM_MIN / ZOOM_MAX et les échelles correspondantes.
const ZOOM_MIN = 11;
const ZOOM_MAX = 16;
const ECHELLE_MIN = 0.4;

export function echelleIcone(zoom) {
  const t = Math.min(1, Math.max(0, (zoom - ZOOM_MIN) / (ZOOM_MAX - ZOOM_MIN)));
  return ECHELLE_MIN + t * (1 - ECHELLE_MIN);
}

// Ajuste la taille des icônes de la carte à chaque changement de zoom.
// L'échelle est écrite dans une variable CSS (--icone-echelle) lue par style.css : pas besoin
// de recréer les marqueurs, et le pied du poteau reste exactement sur sa position.
export function suivreZoom(map) {
  const appliquer = () => map.getContainer().style.setProperty('--icone-echelle', echelleIcone(map.getZoom()));
  map.on('zoomend', appliquer);
  appliquer();
}

// Pointe de l'icône (pied du poteau) = position exacte du poteau sur la carte.
export function poteauIcon() {
  return L.divIcon({
    html: SVG,
    className: 'poteau-icon',
    iconSize: [28, 44],
    iconAnchor: [14, 43],
    popupAnchor: [0, -40],
  });
}
