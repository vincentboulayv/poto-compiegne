// Accès aux données : chargement, recherche, tirage au sort. Aucune manipulation du DOM ici.

export async function loadPoteaux(url) {
  const response = await fetch(url, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Chargement impossible (${response.status})`);

  const data = await response.json();
  if (!Array.isArray(data)) throw new Error('Le fichier de données doit contenir un tableau.');
  return data;
}

export function findPoteau(poteaux, id) {
  return poteaux.find((p) => p.id === id) ?? null;
}

export function nomPoteau(poteau) {
  return poteau.nom || poteau.id;
}

export function hasCoords(poteau) {
  return Number.isFinite(poteau.latitude) && Number.isFinite(poteau.longitude);
}

// Images d'un poteau : liste d'objets { src, alt?, legende? }. Les entrées invalides sont ignorées.
export function imagesOf(poteau) {
  if (!Array.isArray(poteau.images)) return [];
  return poteau.images.filter((image) => image && typeof image.src === 'string' && image.src);
}

// Tire `count` éléments au hasard, sans doublon (mélange de Fisher-Yates).
export function pickRandom(list, count) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

// Minuscules + suppression des accents, pour une recherche tolérante.
function normalize(text) {
  return String(text).toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

export function filterPoteaux(poteaux, { query = '' } = {}) {
  const q = normalize(query.trim());

  return poteaux
    .filter((p) => {
      if (!q) return true;
      const haystack = [p.id, p.nom, p.secteur, p.description].filter(Boolean).join(' ');
      return normalize(haystack).includes(q);
    })
    .sort((a, b) => nomPoteau(a).localeCompare(nomPoteau(b), 'fr', { numeric: true }));
}
