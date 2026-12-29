import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Box3, Vector3 } from 'three';
import { criarGeometria } from './index.mjs';

// Picos antes da limpeza nas cinco variantes do visor, em triângulos:
// aroeira 231244/1534/606, jerivá 59788/372/214, roseta 28712.
// Bytes incluem índices e todos os atributos, com normais em Float32.
const limites = {
  'mata-16': { altura: [5.8, 8], faces: [240000, 1600, 650], bytes: [11200000, 120000, 51000] },
  'mata-4': { altura: [9, 13], faces: [63000, 400, 230], bytes: [2550000, 19000, 11000] },
  'guia-202': { altura: [0.25, 0.35], faces: [30000, 30000, 30000], bytes: [1300000, 1300000, 1300000] },
};

function assinatura(g) {
  const hash = createHash('sha256');
  hash.update(JSON.stringify([g.groups, g.drawRange]));
  for (const [nome, a] of Object.entries({ ...g.attributes, index: g.index }).sort(([a], [b]) => a.localeCompare(b))) {
    hash.update(JSON.stringify([nome, a.array.constructor.name, a.itemSize, a.normalized, a.count]));
    hash.update(a.array);
  }
  return hash.digest('hex');
}

function medir(g, limite, lod, id) {
  assert.ok(g.isBufferGeometry && g.index, id);
  const { position: p, normal: n, uv } = g.attributes;
  assert.equal(p.itemSize, 3, id);
  assert.equal(n.itemSize, 3, id);
  assert.equal(uv.itemSize, 2, id);
  let bytes = g.index.array.byteLength;
  for (const [nome, a] of Object.entries(g.attributes)) {
    assert.equal(a.count, p.count, id + ' ' + nome);
    assert.ok(a.array.every(Number.isFinite), id + ' ' + nome);
    bytes += a.array.byteLength;
  }
  const indices = g.index.array;
  assert.equal(g.index.itemSize, 1, id);
  assert.equal(indices.length % 3, 0, id);
  const faces = indices.length / 3;
  assert.ok(faces > 0 && faces <= limite.faces[lod], id + ' triângulos ' + faces);
  assert.ok(bytes <= limite.bytes[lod], id + ' bytes ' + bytes);
  const usados = new Uint8Array(p.count);
  for (const i of indices) {
    if (!Number.isInteger(i) || i < 0 || i >= p.count) assert.fail(id + ' índice inválido ' + i);
    usados[i] = 1;
  }
  assert.ok(!usados.includes(0), id + ' vértices sem uso');
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  for (let i = 0; i < indices.length; i += 3) {
    a.fromBufferAttribute(p, indices[i]);
    b.fromBufferAttribute(p, indices[i + 1]).sub(a);
    c.fromBufferAttribute(p, indices[i + 2]).sub(a);
    if (!(b.cross(c).lengthSq() > 0)) assert.fail(id + ' face degenerada ' + i / 3);
  }
  for (let i = 0; i < n.count; i++) {
    if (Math.abs(a.fromBufferAttribute(n, i).length() - 1) > 0.02) assert.fail(id + ' normal inválida ' + i);
  }
  const caixa = new Box3().setFromBufferAttribute(p);
  const altura = caixa.max.y;
  assert.ok(caixa.containsPoint(new Vector3()), id + ' base fora da origem');
  assert.ok(altura >= limite.altura[0] && altura <= limite.altura[1], id + ' altura ' + altura);
  return { faces, altura, tamanho: caixa.getSize(b), centro: caixa.getCenter(c) };
}

function transicao(de, para, id) {
  assert.ok(para.faces <= de.faces, id + ' aumento de triângulos');
  // A aroeira perde raízes enterradas. Medir o topo a partir do solo.
  assert.ok(Math.abs(para.altura / de.altura - 1) <= 0.08, id + ' salto de altura');
  for (const eixo of ['x', 'z']) {
    const largura = de.tamanho[eixo];
    assert.ok(Math.abs(para.tamanho[eixo] / largura - 1) <= 0.16, id + ' largura ' + eixo);
    assert.ok(Math.abs(para.centro[eixo] - de.centro[eixo]) <= largura * 0.08, id + ' centro ' + eixo);
  }
}

for (const [chave, limite] of Object.entries(limites)) {
  for (let variante = 0; variante < 5; variante++) {
    test(chave + ' variante ' + variante + ' — integridade, orçamento, determinismo e transições', () => {
      let anterior;
      for (let lod = 0; lod < 3; lod++) {
        const id = chave + ' v' + variante + ' LOD ' + lod;
        const opcoes = { variante, lod };
        // O guia oferece uma única roseta. Conferir também os limites da API.
        if (chave === 'guia-202' && (variante || lod)) {
          assert.throws(() => criarGeometria(chave, opcoes), {
            name: 'RangeError', message: /guia-202: (variante|lod).*0 a 0/,
          }, id);
          continue;
        }
        const g = criarGeometria(chave, opcoes);
        const atual = medir(g, limite, lod, id);
        if (anterior) transicao(anterior, atual, id);
        anterior = atual;
        const esperado = assinatura(g);
        g.dispose();
        const repetida = criarGeometria(chave, variante || lod ? opcoes : undefined);
        assert.equal(assinatura(repetida), esperado, id + ' geração divergente');
        repetida.dispose();
      }
    });
  }
}

import { especies, criarPlanta } from './index.mjs';
const regionais = Array.from({ length: 20 }, (_, i) => 32 + i);

test('coleção preserva as 22 plantas originais e inclui as 20 regionais', () => {
  const esperadas = [
    ...[0, 2, 4, 15, 16, 17, 18, 19, 25, 26, 27, 28, 29, 30, 31, ...regionais].map(i => 'mata-' + i),
    ...[201, 202, 203, 204, 205, 206, 207].map(i => 'guia-' + i),
  ];
  assert.deepEqual(especies.map(e => e.chave).sort(), esperadas.sort());
});

test('plantas da coleção com geometria e materiais próprios',()=>{
  for(const {chave,taxon} of especies){
    const planta=criarPlanta(chave);
    assert.equal(planta.name,taxon);
    const g=planta.geometry;
    assert.ok(g.index.count>0);
    let total=0;
    for(const grupo of g.groups){
      assert.equal(grupo.start,total,chave);
      assert.ok(planta.material[grupo.materialIndex]);
      total+=grupo.count;
    }
    assert.equal(total,g.index.count,chave);
    for(const atributo of Object.values(g.attributes))assert.ok(atributo.array.every(Number.isFinite),chave);
    g.dispose();
    planta.material.forEach(m=>m.dispose());
  }
});

for (const perfilMata of regionais) {
  const chave = 'mata-' + perfilMata;
  test(chave + ' — geometria e redução de triângulos nos LODs', () => {
    const ficha = especies.find(e => e.chave === chave);
    assert.equal(ficha?.perfilMata, perfilMata);
    assert.ok(ficha.nome.trim() && ficha.taxon.trim());
    const faces = [];
    for (let lod = 0; lod <= 2; lod++) {
      const id = chave + ' LOD ' + lod;
      const g = criarGeometria(chave, { lod });
      try {
        const { position, normal, uv } = g.attributes;
        assert.ok(g.index.count > 0 && g.index.count % 3 === 0, id);
        assert.ok(g.index.array.every(i => i >= 0 && i < position.count), id);
        for (const a of [position, normal, uv]) {
          assert.equal(a.count, position.count, id);
          assert.ok(a.array.every(Number.isFinite), id);
        }
        const caixa = new Box3().setFromBufferAttribute(position);
        assert.ok(caixa.max.y > caixa.min.y, id);
        faces.push(g.index.count / 3);
      } finally {
        g.dispose();
      }
    }
    assert.ok(faces[0] >= faces[1] && faces[1] >= faces[2] && faces[0] > faces[2], faces.join(' → '));
  });
}

import {readFileSync} from 'node:fs';
test('20 fotos identificadas e mapas individuais nos GLBs regionais',()=>{
  const fontes=new Set(),mapas=new Set();
  for(const {chave,foto,taxon} of especies.filter(e=>e.foto)){
    assert.equal(foto.taxon,taxon);
    assert.ok(['CC BY 4.0','CC0 1.0'].includes(foto.licenca));
    fontes.add(foto.imagem);
    for(const sufixo of ['','-ramagem']){
      const mapa=readFileSync('texturas/'+chave+sufixo+'.webp');
      assert.equal(mapa.toString('ascii',8,12),'WEBP');
      mapas.add(createHash('sha256').update(mapa).digest('hex'));
    }
    const bytes=readFileSync('modelos/'+chave+'.glb');
    assert.equal(bytes.length,bytes.readUInt32LE(8));
    const doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
    assert.ok(doc.asset.extras.credits.includes(foto.url),chave);
    assert.ok(!doc.materials.some(m=>m.name==='Folhas internas'),chave);
    const folhas=doc.materials.find(m=>m.name==='Folhas');
    assert.equal(folhas.alphaMode,'MASK',chave);
    assert.ok(folhas.pbrMetallicRoughness.baseColorTexture,chave);
    assert.ok(readFileSync('jardim/referencias/'+chave+'.webp').length>1000);
  }
  assert.equal(fontes.size,20);
  assert.equal(mapas.size,40);
});

test('cascas e relevo individuais, epífitas só no nível próximo',()=>{
  const ids=new Set();
  const orcamento=[172600,138184,172600,161128,184072,126712,129688,138184,
    149656,126712,161128,126712,115240,184216,138184,115240,115240,103768,161128,149656];
  for(const e of especies.filter(e=>e.foto)){
    if(e.fotoCasca)assert.equal(e.fotoCasca.taxon,e.taxon);
    for(const tipo of ['casca','normal']){
      const bytes=readFileSync('texturas/'+e.chave+'-'+tipo+'.webp');
      assert.equal(bytes.toString('ascii',8,12),'WEBP');
      ids.add(createHash('sha256').update(bytes).digest('hex'));
    }
    for(const lod of [0,1,2]){
      const p=criarPlanta(e.chave,{lod});
      const faces=p.geometry.index.count/3;
      assert.ok(faces<=[orcamento[e.perfilMata-32],2248,680][lod],e.chave+' '+faces);
      assert.ok(p.geometry.groups.length<=3);
      if(!lod)assert.ok(p.userData.bromelia?.every(Number.isFinite));
      else assert.equal(p.userData.bromelia,undefined);
      p.geometry.dispose();
      p.material.forEach(m=>{m.map?.dispose();m.dispose()});
    }
  }
  assert.equal(ids.size,40);
});

test('seis cascas reconstruídas sem fotografias, com fontes e mapas rastreáveis',()=>{
  const manifesto=JSON.parse(readFileSync('manifesto-recursos.json')).arquivos;
  for(const id of [33,39,43,44,45,49]){
    const chave='mata-'+id;
    const ficha=especies.find(e=>e.chave===chave);
    assert.equal(ficha.fotoCasca,undefined);
    for(const tipo of ['casca','normal']){
      const item=manifesto.find(m=>m.chave===chave&&m.tipo===tipo);
      assert.equal(item.origem,'casca-sintetica.mjs');
      const bytes=readFileSync(item.arquivo);
      assert.equal(createHash('sha256').update(bytes).digest('hex'),item.sha256);
    }
    const glb=readFileSync('modelos/'+chave+'.glb');
    const doc=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
    assert.match(doc.asset.extras.credits,/Casca procedural sem imagem incorporada/);
    assert.ok(doc.materials.find(m=>m.name==='Casca').normalTexture);
  }
});
