// Dashboard local pour gérer les projets du portfolio.
// Lancement : npm run admin  →  http://localhost:4322
// Le serveur n'écoute que sur 127.0.0.1 : il n'est pas accessible depuis le réseau.
import { createServer } from 'node:http';
import { readFile, writeFile, readdir, rename, stat } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_FILE = path.join(ROOT, 'src/data/projects.json');
const IMG_DIR = path.join(ROOT, 'public/projects');
const PORT = Number(process.env.ADMIN_PORT) || 4322;
const IMAGE_EXT = /\.(png|jpe?g|webp|gif|svg|avif)$/i;
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.avif': 'image/avif',
};

const send = (res, code, body, type = 'application/json; charset=utf-8') => {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};

const readBody = (req, limit) => new Promise((resolve, reject) => {
  const chunks = []; let size = 0;
  req.on('data', (c) => {
    size += c.length;
    if (size > limit) { reject(new Error('Fichier trop volumineux')); req.destroy(); }
    else chunks.push(c);
  });
  req.on('end', () => resolve(Buffer.concat(chunks)));
  req.on('error', reject);
});

const git = async (...args) => (await run('git', args, { cwd: ROOT, maxBuffer: 10 * 1024 * 1024 })).stdout;

function validate(projects) {
  if (!Array.isArray(projects)) return 'Les données doivent être une liste de projets.';
  const slugs = new Set();
  for (const [i, p] of projects.entries()) {
    const label = `Projet n°${i + 1} (${p?.title || 'sans titre'})`;
    if (!p || typeof p !== 'object') return `${label} : format invalide.`;
    for (const k of ['slug', 'title', 'description', 'image']) {
      if (!p[k] || typeof p[k] !== 'string') return `${label} : le champ « ${k} » est obligatoire.`;
    }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) return `${label} : le slug doit être en minuscules, sans espace ni accent (ex. mon-projet).`;
    if (slugs.has(p.slug)) return `${label} : le slug « ${p.slug} » est déjà utilisé.`;
    slugs.add(p.slug);
    if (!['web', 'mobile'].includes(p.category)) return `${label} : catégorie invalide.`;
    if (!Array.isArray(p.technologies)) return `${label} : technologies invalides.`;
  }
  return null;
}

async function listImages() {
  const out = [];
  const walk = async (dir, prefix) => {
    for (const e of await readdir(dir, { withFileTypes: true })) {
      if (e.isDirectory()) await walk(path.join(dir, e.name), `${prefix}${e.name}/`);
      else if (IMAGE_EXT.test(e.name)) out.push(`/projects/${prefix}${e.name}`);
    }
  };
  await walk(IMG_DIR, '');
  return out.sort((a, b) => a.localeCompare(b));
}

function safeFileName(name) {
  const ext = path.extname(name).toLowerCase();
  const base = path.basename(name, path.extname(name))
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'image';
  return { base, ext };
}

async function api(req, res, url) {
  const route = `${req.method} ${url.pathname}`;

  if (route === 'GET /api/projects') {
    return send(res, 200, JSON.parse(await readFile(DATA_FILE, 'utf8')));
  }

  if (route === 'PUT /api/projects') {
    const projects = JSON.parse((await readBody(req, 5 * 1024 * 1024)).toString('utf8'));
    const error = validate(projects);
    if (error) return send(res, 400, { error });
    const tmp = `${DATA_FILE}.tmp`;
    await writeFile(tmp, JSON.stringify(projects, null, 2) + '\n', 'utf8');
    await rename(tmp, DATA_FILE);
    return send(res, 200, { ok: true });
  }

  if (route === 'GET /api/images') return send(res, 200, await listImages());

  if (route === 'POST /api/upload') {
    const { base, ext } = safeFileName(url.searchParams.get('name') || '');
    if (!IMAGE_EXT.test(ext)) return send(res, 400, { error: 'Format non accepté (png, jpg, webp, gif, svg, avif).' });
    const data = await readBody(req, 15 * 1024 * 1024);
    let file = `${base}${ext}`;
    for (let n = 2; await stat(path.join(IMG_DIR, file)).then(() => true, () => false); n++) file = `${base}-${n}${ext}`;
    await writeFile(path.join(IMG_DIR, file), data);
    return send(res, 200, { path: `/projects/${file}` });
  }

  if (route === 'GET /api/git') {
    const [branch, status, ahead] = await Promise.all([
      git('rev-parse', '--abbrev-ref', 'HEAD'),
      git('status', '--porcelain', '--', 'src/data/projects.json', 'public/projects'),
      git('rev-list', '--count', '@{u}..HEAD').catch(() => '0'),
    ]);
    const changes = status.split('\n').filter(Boolean)
      .map((l) => ({ code: l.slice(0, 2).trim(), file: l.slice(3).replace(/^"|"$/g, '') }))
      .filter((c) => c.file.endsWith('projects.json') || IMAGE_EXT.test(c.file));
    return send(res, 200, { branch: branch.trim(), changes, ahead: Number(ahead.trim()) || 0 });
  }

  if (route === 'POST /api/publish') {
    const { message } = JSON.parse((await readBody(req, 64 * 1024)).toString('utf8') || '{}');
    const msg = (message || '').trim() || 'Mise à jour des projets du portfolio';
    // On n'ajoute que le fichier de données et les images : jamais d'autres fichiers.
    const status = await git('status', '--porcelain', '-z', '--', 'src/data/projects.json', 'public/projects');
    const files = status.split('\0').filter(Boolean).map((l) => l.slice(3))
      .filter((f) => f.endsWith('projects.json') || IMAGE_EXT.test(f));
    const log = [];
    if (files.length) {
      await git('add', '--', ...files);
      log.push(await git('commit', '-m', msg, '--', ...files));
    }
    try {
      await run('git', ['push'], { cwd: ROOT }).then((r) => log.push(r.stdout, r.stderr));
    } catch (e) {
      return send(res, 500, { error: `Commit fait, mais l'envoi (git push) a échoué :\n${e.stderr || e.message}`, log: log.join('\n') });
    }
    return send(res, 200, { ok: true, committed: files, log: log.join('\n') });
  }

  return send(res, 404, { error: 'Route inconnue' });
}

async function serveStatic(res, file) {
  try {
    send(res, 200, await readFile(file), MIME[path.extname(file).toLowerCase()] || 'application/octet-stream');
  } catch {
    send(res, 404, 'Introuvable', 'text/plain; charset=utf-8');
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  // Protection contre les requêtes envoyées par un autre site ouvert dans le navigateur.
  const origin = req.headers.origin;
  if (req.method !== 'GET' && origin && origin !== `http://localhost:${PORT}` && origin !== `http://127.0.0.1:${PORT}`) {
    return send(res, 403, { error: 'Origine refusée' });
  }
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (url.pathname === '/' || url.pathname === '/index.html') {
      return await serveStatic(res, path.join(ROOT, 'admin/index.html'));
    }
    if (url.pathname.startsWith('/projects/')) {
      const file = path.join(ROOT, 'public', decodeURIComponent(url.pathname));
      if (!file.startsWith(IMG_DIR + path.sep)) return send(res, 403, 'Interdit', 'text/plain');
      return await serveStatic(res, file);
    }
    send(res, 404, 'Introuvable', 'text/plain; charset=utf-8');
  } catch (e) {
    send(res, 500, { error: e.message });
  }
}).listen(PORT, '127.0.0.1', () => {
  console.log(`\n  Dashboard du portfolio : http://localhost:${PORT}\n`);
});
