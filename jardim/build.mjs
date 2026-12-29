import { access, copyFile, cp, mkdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { especies } from '../catalogo.mjs';
import { fichas } from './fichas.mjs';
import { build } from 'vite';

const root = dirname(fileURLToPath(import.meta.url));
const mata = resolve(root, '..');
const outDir = join(mata, 'site');
const modelos = join(mata, 'modelos');
const creditos = join(mata, 'CREDITOS.md');
const miniaturas = join(root, 'miniaturas');
const licenca = resolve(mata, 'node_modules/three/LICENSE');

const glbs = especies.map(({chave})=>{
  if (!fichas[chave]?.curiosidade || !fichas[chave]?.observar) throw Error('Ficha incompleta '+chave);
  return {name:chave+'.glb'};
});
await Promise.all([creditos,licenca,...glbs.map(g=>join(modelos,g.name)),
  ...especies.map(e=>join(miniaturas,e.chave+'.webp'))].map(arquivo=>access(arquivo)));

await build({
  configFile: false,
  root,
  base: './',
  publicDir: false,
  build: {
    outDir,
    emptyOutDir: true,
    rolldownOptions: { input: join(root, 'index.html') },
  },
});

await mkdir(join(outDir, 'modelos'), { recursive: true });
await Promise.all([
  ...glbs.map(({ name }) => copyFile(join(modelos, name), join(outDir, 'modelos', name))),
  copyFile(creditos, join(outDir, 'CREDITOS.md')),
  cp(join(root,'referencias'), join(outDir,'referencias'), { recursive: true }),
  cp(miniaturas, join(outDir, 'miniaturas'), { recursive: true }),
  copyFile(licenca, join(outDir, 'LICENSE-three.txt')),
]);
for (const name of ['LICENSE','LICENSE-treegen.txt','LICENSING.md','manifesto-recursos.json']) {
  await copyFile(join(mata,name),join(outDir,name));
}
