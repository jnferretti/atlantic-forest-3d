import test from 'node:test';
import assert from 'node:assert/strict';
import {Malha,V} from './src/vegetacao/modelos.js';
import {ramoComposto} from './src/vegetacao/compostas.js';

function gerar(i,individual,fase=.5,fim=V(1,0,0),s=1){
  const M=new Malha(individual?{individual}:false),base=V(),original=fim.clone();
  ramoComposto(M,base,fim,s,fase,.8,i);
  assert.ok(fim.equals(original)&&base.equals(V()));
  return M;
}
function pos(M,j){return V().fromArray(M.p,3*j);}
function laminas(M){
  const folhas=[];
  for(let j=0;j<M.p.length/3;j++){
    const u=M.u[2*j],v=M.u[2*j+1];
    if(u<2)continue;
    assert.equal(M.a[4*j],180);
    assert.ok(u<=3&&v>=0&&v<=1);
    if(u===2)folhas.push([]);
    folhas.at(-1).push(pos(M,j));
    if(u===3)assert.equal(v,.5);
  }
  return folhas;
}

for(const [fase,pares] of [[0,4],[.5,5],[.99,6]])test('Ingá com '+pares+' pares, alas e nectários',()=>{
  const M=gerar(26,true,fase,V(1,0,0),.83+.42*fase),folhas=laminas(M);
  assert.equal(folhas.length,2*pares);
  assert.equal(M.i.length/3,22*pares);
  for(let k=0;k<pares;k++){
    const [a,b]=folhas.slice(2*k,2*k+2),q=k*25;
    assert.ok(a[0].equals(b[0]));
    assert.ok(pos(M,q+2).distanceTo(pos(M,q+3))>.02);
    assert.ok(pos(M,q+4).distanceTo(a[0])<.003);
    for(const f of [a,b]){
      const l=f[0].distanceTo(f.at(-1)),w=f[4].distanceTo(f[6]);
      assert.ok(l>=.108&&l<=.14&&w>=.031&&w<=.043);
    }
  }
});

test('Guapuruvu com seis pares de pinas, cada uma com nove pares de foliólulos',()=>{
  const M=gerar(30,true),folhas=laminas(M);
  assert.equal(M.i.length/3,468);
  assert.equal(folhas.length,216);
  const origens=new Set();
  for(let j=0;j<216;j+=2){
    const p=folhas[j][0];
    assert.ok(p.equals(folhas[j+1][0]));
    origens.add(p.toArray().join(','));
    if(j%18===0){
      const fim=folhas[j+16][0];
      for(let k=2;k<16;k+=2)
        assert.ok(p.clone().lerp(fim,k/16).distanceTo(folhas[j+k][0])<1e-10);
    }
  }
  assert.equal(origens.size,108);
});

for(const i of [26,30])test('Malha válida e LOD0 reduzido para mata-'+i,()=>{
  for(const fim of [V(),V(0,1,0),V(1,0,0),V(-1,.4,.8)])for(const individual of [false,true]){
    const M=gerar(i,individual,.99,fim);
    if(!individual){
      assert.equal(laminas(M).length,12);
      assert.equal(M.i.length/3,36);
    }
    for(const atributo of [M.p,M.n,M.u,M.c,M.a])assert.ok(atributo.every(Number.isFinite));
    for(let j=0;j<M.i.length;j+=3){
      const [a,b,c]=M.i.slice(j,j+3).map(k=>pos(M,k));
      assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-18);
    }
  }
});
