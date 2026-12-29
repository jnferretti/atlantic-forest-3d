// Apply species-specific credits without touching the GLB binary payload.
import {readFileSync,writeFileSync} from 'node:fs';
import {especies} from './catalogo.mjs';
const credits=readFileSync('CREDITOS.md','utf8');
const mit=readFileSync('LICENSE-treegen.txt','utf8');
import {revisao,origem} from './jardim/revisao.mjs';
for (const {chave,taxon,limites} of especies){
  const path='modelos/'+chave+'.glb';
  const bytes=readFileSync(path);
  const end=20+bytes.readUInt32LE(12);
  const model=JSON.parse(bytes.toString('utf8',20,end));
  const source=credits.split('### '+chave+' · ')[1]?.split('\n##')[0].trim();
  if (!source?.startsWith(taxon)) throw Error(chave);
  if(process.argv.length>2&&!process.argv.slice(2).includes(chave))continue;
  const terms='by/4.0';
  model.asset.copyright='Garuva 3D — Atlantic Forest 3D. Original geometry CC BY 4.0. Model terms https://creativecommons.org/licenses/'+terms+'/ subject to individual texture rights. See asset.extras.';
  model.asset.extras={...model.asset.extras,botanicalNote:[chave==='guia-204'?origem:revisao[chave],limites,'Illustration only. Do not use for species identification.'].filter(Boolean).join(' '),source:'https://github.com/jnferretti/atlantic-forest-3d',credits:source,treegen:mit,changes:'Texture derivatives converted to PNG and mapped onto procedural geometry.'};
  const json=Buffer.from(JSON.stringify(model));
  const pad=Buffer.alloc((4-json.length%4)%4,32);
  const result=Buffer.concat([bytes.subarray(0,20),json,pad,bytes.subarray(end)]);
  result.writeUInt32LE(result.length,8);
  result.writeUInt32LE(json.length+pad.length,12);
  writeFileSync(path,result);
}
