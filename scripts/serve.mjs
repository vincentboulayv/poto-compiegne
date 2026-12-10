// Serveur local minimal, sans dépendance : seul Node.js est nécessaire.
// Usage : node scripts/serve.mjs [port]   (ou : npm start)
// Port par défaut : 8080 (modifiable avec l'argument ou la variable d'environnement PORT).

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.argv[2] || process.env.PORT || 8080);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function reply(res, status, text) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(text);
}

const server = createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    const relative = decodeURIComponent(pathname);

    // Pas de fichiers ni dossiers cachés (.git, .env…).
    if (relative.split('/').some((part) => part.startsWith('.'))) {
      return reply(res, 403, 'Accès refusé');
    }

    let file = path.join(root, relative);
    // Empêche de sortir du dossier du projet (../).
    if (file !== root && !file.startsWith(root + path.sep)) {
      return reply(res, 403, 'Accès refusé');
    }

    let info = await stat(file).catch(() => null);
    if (info?.isDirectory()) {
      file = path.join(file, 'index.html');
      info = await stat(file).catch(() => null);
    }
    if (!info) return reply(res, 404, 'Introuvable');

    const body = await readFile(file);
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(body);
  } catch {
    reply(res, 400, 'Requête invalide');
  }
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`✗ Le port ${port} est déjà utilisé. Essayez : node scripts/serve.mjs ${port + 1}`);
  } else {
    console.error(`✗ ${error.message}`);
  }
  process.exit(1);
});

server.listen(port, () => {
  console.log(`Site disponible sur http://localhost:${port}  (Ctrl+C pour arrêter)`);
});
