// Revisa que la Content-Security-Policy permita los scripts en línea del build.
// Inspecciona el dist EXISTENTE (no compila): calcula el sha256 de cada <script> en línea
// ejecutable de los HTML y exige que esté en `script-src` de cada archivo de cabeceras
// (security-headers.conf de Nginx y public/_headers de Cloudflare/Netlify, los que existan).
// Sin esto, cambiar el script de tema rompe el tema en producción sin ningún error visible.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const DIST = join(RAIZ, 'dist');
const CABECERAS = ['security-headers.conf', 'public/_headers'].map((ruta) => join(RAIZ, ruta));
// Tipos que el navegador no ejecuta y por eso la CSP no restringe.
const NO_EJECUTABLES = /type\s*=\s*["']?(application\/(ld\+)?json|text\/template)/i;

function htmls(dir) {
  return readdirSync(dir).flatMap((nombre) => {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) return htmls(ruta);
    return nombre.endsWith('.html') ? [ruta] : [];
  });
}

if (!existsSync(DIST)) {
  console.error('No existe dist/: compila antes de revisar la CSP.');
  process.exit(1);
}

const necesarios = new Map();
for (const archivo of htmls(DIST)) {
  const html = readFileSync(archivo, 'utf8');
  for (const [, atributos, codigo] of html.matchAll(
    /<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/gi,
  )) {
    if (NO_EJECUTABLES.test(atributos) || codigo.trim() === '') continue;
    const hash = `sha256-${createHash('sha256').update(codigo).digest('base64')}`;
    if (!necesarios.has(hash)) necesarios.set(hash, relative(DIST, archivo));
  }
}

const archivos = CABECERAS.filter((ruta) => existsSync(ruta));
if (archivos.length === 0) {
  console.log('CSP: no hay archivos de cabeceras que revisar.');
  process.exit(0);
}

let fallos = 0;
for (const archivo of archivos) {
  const contenido = readFileSync(archivo, 'utf8');
  const permitidos = new Set(contenido.match(/sha256-[A-Za-z0-9+/=]+/g) ?? []);
  for (const [hash, pagina] of necesarios) {
    if (!permitidos.has(hash)) {
      fallos += 1;
      console.error(`✖ ${relative(RAIZ, archivo)}: falta '${hash}' (script en línea de ${pagina})`);
    }
  }
  for (const hash of permitidos) {
    if (!necesarios.has(hash))
      console.warn(`⚠ ${relative(RAIZ, archivo)}: '${hash}' ya no se usa; quítalo.`);
  }
}

if (fallos > 0) {
  console.error('Actualiza script-src con los hashes indicados (y quita los que ya no se usan).');
  process.exit(1);
}
console.log(
  `✔ CSP: ${necesarios.size} script(s) en línea permitidos en ${archivos.length} archivo(s).`,
);
