// Vérifie data/poteaux.json : node scripts/validate.mjs  (ou : npm run validate)
// Code de sortie 0 = valide, 1 = au moins une erreur. Les avertissements n'échouent pas.

import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG } from '../js/config.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, CONFIG.dataUrl);

const errors = [];
const warnings = [];

let raw;
try {
  raw = await readFile(file);
} catch (error) {
  console.error(`✗ Lecture impossible de ${CONFIG.dataUrl} : ${error.message}`);
  process.exit(1);
}

// Encodage : le fichier doit être en UTF-8 (sinon les accents s'affichent mal : « Ã© » au lieu de « é »).
let text;
try {
  text = new TextDecoder('utf-8', { fatal: true }).decode(raw); // le BOM éventuel est retiré ici
} catch {
  console.error(
    `✗ ${CONFIG.dataUrl} n'est pas encodé en UTF-8 (probablement « ANSI » / Windows-1252).\n` +
      '  Rouvrez-le dans votre éditeur et réenregistrez-le en UTF-8 (VS Code : barre d\'état > encodage > « Enregistrer avec l\'encodage » > UTF-8).',
  );
  process.exit(1);
}
if (raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf) {
  warnings.push('fichier enregistré avec un BOM UTF-8 : accepté, mais mieux vaut « UTF-8 » sans BOM.');
}
// Accents déjà abîmés dans le texte (fichier UTF-8 relu puis réenregistré comme du Windows-1252).
if (/Ã[\u0080-¿]|â€|Â[ -¿]/.test(text)) {
  warnings.push('caractères abîmés détectés (« Ã© », « â€™ »…) : des accents ont été mal enregistrés, à corriger dans le fichier.');
}

let data;
try {
  data = JSON.parse(text);
} catch (error) {
  console.error(`✗ Lecture impossible de ${CONFIG.dataUrl} : ${error.message}`);
  process.exit(1);
}

if (!Array.isArray(data)) {
  console.error('✗ Le fichier doit contenir un tableau JSON : [ { … }, { … } ]');
  process.exit(1);
}

const isWebUrl = (value) => /^https?:\/\//i.test(value);
const seen = new Set();
const { sud, nord, ouest, est } = CONFIG.limites;

for (const [index, p] of data.entries()) {
  const label = `n°${index + 1}${p && p.id ? ` (${p.id})` : ''}`;
  const error = (message) => errors.push(`${label} : ${message}`);
  const warn = (message) => warnings.push(`${label} : ${message}`);

  if (p === null || typeof p !== 'object' || Array.isArray(p)) {
    error('doit être un objet.');
    continue;
  }

  // Identifiant (sert d'adresse à la page du poteau : poteau.html?id=…)
  if (typeof p.id !== 'string' || !/^[A-Za-z0-9_-]+$/.test(p.id)) {
    error('« id » obligatoire : lettres, chiffres, tirets, sans espace ni accent.');
  } else if (seen.has(p.id)) {
    error(`« id » en double : ${p.id}`);
  } else {
    seen.add(p.id);
  }

  // Champs des anciennes versions du site
  if ('type' in p) warn('« type » n\'est plus utilisé (il n\'y a plus qu\'un seul type de poteau) : à supprimer.');
  if ('photo' in p || 'photo_alt' in p) warn('« photo » / « photo_alt » sont remplacés par la liste « images » : à convertir.');

  // Coordonnées
  const hasLat = p.latitude !== undefined;
  const hasLon = p.longitude !== undefined;
  if (hasLat !== hasLon) {
    error('« latitude » et « longitude » vont ensemble.');
  } else if (!hasLat) {
    warn('pas de coordonnées : visible dans la liste, mais pas sur la carte.');
  } else if (!Number.isFinite(p.latitude) || !Number.isFinite(p.longitude)) {
    error('latitude et longitude doivent être des nombres (pas de guillemets).');
  } else if (p.latitude < sud || p.latitude > nord || p.longitude < ouest || p.longitude > est) {
    warn('coordonnées hors de la forêt de Compiègne : latitude/longitude inversées ?');
  }

  // Champs facultatifs
  if (p.etat && !CONFIG.etats.includes(p.etat)) {
    warn(`état « ${p.etat} » non listé (${CONFIG.etats.join(', ')}).`);
  }
  if (p.date_releve && !/^\d{4}-\d{2}-\d{2}$/.test(p.date_releve)) {
    error('« date_releve » doit être au format AAAA-MM-JJ.');
  }

  // Images : liste d'objets { src, alt, legende }
  if (p.images !== undefined) {
    if (!Array.isArray(p.images)) {
      error('« images » doit être une liste : [ { "src": "…", "alt": "…" } ].');
    } else {
      for (const [i, image] of p.images.entries()) {
        const where = `images[${i}]`;
        if (image === null || typeof image !== 'object' || typeof image.src !== 'string' || !image.src) {
          error(`${where} : « src » obligatoire (chemin ou adresse https de l'image).`);
          continue;
        }
        if (!image.alt) warn(`${where} : « alt » manquant (description de l'image, utile à l'accessibilité).`);
        if (!isWebUrl(image.src)) {
          try {
            await access(path.join(root, image.src));
          } catch {
            warn(`${where} : image introuvable : ${image.src}`);
          }
        }
      }
    }
  }
}

for (const message of warnings) console.warn(`⚠ ${message}`);
for (const message of errors) console.error(`✗ ${message}`);

if (errors.length > 0) {
  console.error(`\n${errors.length} erreur(s), ${warnings.length} avertissement(s).`);
  process.exit(1);
}

console.log(
  data.length === 0
    ? '✓ Fichier valide (aucun poteau pour le moment).'
    : `✓ ${data.length} poteau(x) valide(s)${warnings.length ? `, ${warnings.length} avertissement(s)` : ''}.`,
);
