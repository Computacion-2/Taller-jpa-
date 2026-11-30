// Arma la app de Tomcat a partir de dist/ (incluye WEB-INF/web.xml, copiado desde public/):
//   target/<app>/      carpeta lista para copiar en webapps/ (como en la clase)
//   target/<app>.war   la misma carpeta empaquetada como WAR
// <app> sale de VITE_BASE_PATH en .env.production (por defecto finanzas-front).
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

// Copia recursiva simple (fs.cpSync falla en Windows con rutas que contienen emojis).
function copyDir(from, to) {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const source = join(from, entry.name);
    const destination = join(to, entry.name);
    if (entry.isDirectory()) {
      copyDir(source, destination);
    } else {
      copyFileSync(source, destination);
    }
  }
}

const root = resolve(import.meta.dirname, '..');
const dist = join(root, 'dist');
const target = join(root, 'target');

function appName() {
  const env = readFileSync(join(root, '.env.production'), 'utf8');
  const match = env.match(/^VITE_BASE_PATH=\/?([^/\s]+)\/?\s*$/m);
  return match ? match[1] : 'finanzas-front';
}

if (!existsSync(join(dist, 'index.html')) || !existsSync(join(dist, 'WEB-INF', 'web.xml'))) {
  throw new Error('Ejecute "npm run build" antes de empaquetar.');
}

const name = appName();
const folder = join(target, name);
const war = join(target, `${name}.war`);

// clean.mjs ya borro target/ en "npm run build".

mkdirSync(target, { recursive: true });
copyDir(dist, folder);

const javaHome = process.env.JAVA_HOME;
const jarTool = javaHome ? join(javaHome, 'bin', process.platform === 'win32' ? 'jar.exe' : 'jar') : 'jar';
// Rutas relativas: jar no interpreta bien rutas absolutas con caracteres especiales (p. ej. emojis).
execFileSync(existsSync(jarTool) ? jarTool : 'jar', ['--create', '--file', `../${name}.war`, '.'], { cwd: folder, stdio: 'inherit' });

console.log(`Carpeta para webapps/: ${folder}`);
console.log(`WAR: ${war}`);
