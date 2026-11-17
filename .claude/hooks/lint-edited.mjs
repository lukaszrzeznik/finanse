// Hook PostToolUse: eslint tylko na pliku, który agent właśnie zmienił. Kod 2 zwraca błędy do agenta.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

let raw = '';
for await (const chunk of process.stdin) raw += chunk;

let plik = '';
try {
  const dane = JSON.parse(raw);
  plik = typeof dane?.tool_input?.file_path === 'string' ? dane.tool_input.file_path : '';
} catch {
  process.exit(0);
}

if (!/\.(ts|tsx|js|mjs)$/.test(plik) || !existsSync(plik)) process.exit(0);
if (/[/](node_modules|dist|\.vercel)[/]/.test(plik)) process.exit(0);

const wynik = spawnSync('npx', ['eslint', '--max-warnings=0', plik], { encoding: 'utf8', shell: true });
if (wynik.status === 0) process.exit(0);

process.stderr.write(`eslint nie przeszedł dla ${plik}:\n${(wynik.stdout || '') + (wynik.stderr || '')}`.slice(0, 4000));
process.exit(2);
