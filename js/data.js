// Accès aux données : chargement, recherche, tirage au sort. Aucune manipulation du DOM ici.

// Décode le fichier JSON en UTF-8 (le BOM éventuel est ignoré). Si le fichier n'est pas en UTF-8
// (typiquement enregistré en « ANSI » / Windows-1252 par un éditeur), on le relit en Windows-1252
// pour que les accents s'affichent quand même correctement. `npm run validate` signale alors
// le problème pour que le fichier soit réenregistré en UTF-8.
function decoderTexte(buffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    console.warn('data/poteaux.json n\'est pas en UTF-8 : lecture en Windows-1252. Réenregistrez-le en UTF-8.');
    return new TextDecoder('windows-1252').decode(buffer);
  }
}

export async function loadPoteaux(url) {
  const response = await fetch(url, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Chargement impossible (${response.status})`);

  // On lit les octets nous-mêmes : le résultat ne dépend plus de l'encodage annoncé par le serveur.
  const data = JSON.parse(decoderTexte(await response.arrayBuffer()));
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

// Secteurs présents dans les données (sans doublon, triés par ordre alphabétique).
export function secteursConnus(poteaux) {
  const secteurs = poteaux.map((p) => (typeof p.secteur === 'string' ? p.secteur.trim() : '')).filter(Boolean);
  return [...new Set(secteurs)].sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }));
}

// `secteur` : valeur exacte à retenir ('' = tous les secteurs).
export function filterPoteaux(poteaux, { query = '', secteur = '' } = {}) {
  const q = normalize(query.trim());

  return poteaux
    .filter((p) => {
      if (secteur && (p.secteur || '').trim() !== secteur) return false;
      if (!q) return true;
      const haystack = [p.id, p.nom, p.secteur, p.description].filter(Boolean).join(' ');
      return normalize(haystack).includes(q);
    })
    .sort((a, b) => nomPoteau(a).localeCompare(nomPoteau(b), 'fr', { numeric: true }));
}
