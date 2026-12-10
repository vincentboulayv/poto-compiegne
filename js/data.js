// Accès aux données : chargement, recherche, filtre. Aucune manipulation du DOM ici.

export async function loadPoteaux(url) {
  const response = await fetch(url, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Chargement impossible (${response.status})`);

  const data = await response.json();
  if (!Array.isArray(data)) throw new Error('Le fichier de données doit contenir un tableau.');
  return data;
}

export function hasCoords(poteau) {
  return Number.isFinite(poteau.latitude) && Number.isFinite(poteau.longitude);
}

// Minuscules + suppression des accents, pour une recherche tolérante.
function normalize(text) {
  return String(text).toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

export function filterPoteaux(poteaux, { query = '', type = '' } = {}) {
  const q = normalize(query.trim());

  return poteaux
    .filter((p) => {
      if (type && p.type !== type) return false;
      if (!q) return true;
      const haystack = [p.id, p.nom, p.secteur, p.description].filter(Boolean).join(' ');
      return normalize(haystack).includes(q);
    })
    .sort((a, b) =>
      String(a.nom || a.id).localeCompare(String(b.nom || b.id), 'fr', { numeric: true }),
    );
}
