import test from 'node:test';
import assert from 'node:assert/strict';
import {Malha,V} from './src/vegetacao/modelos.js';
import {ramoReal,embaubaReal} from './src/vegetacao/laminas.js';

const pos=(m,i)=>V().fromArray(m.p,3*i);
function validar(m,vertices,faces){
  assert.ok(m.p.length/3<=vertices&&m.i.length/3<=faces);
  for(let k=0;k<m.i.length;k+=3){
    const [a,b,c]=m.i.slice(k,k+3).map(i=>pos(m,i));
    assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>0);
  }
  for(let i=0;i<m.u.length;i+=2){
    if(m.u[i]<2)continue;
    assert.ok(m.u[i]<=3&&m.u[i+1]>=0&&m.u[i+1]<=1);
  }
}
function ramo(tipo,f=.32){
  const m=new Malha({individual:true});
  ramoReal(m,V(),V(.4,.2,.1),1,f,.87,tipo);
  return m;
}
for(const [tipo,min,max,n,cols,largura] of [
  [0,15,20,7,3,[8,10]],[16,2.6,5.6,9,3,[0,2.5]],[17,3.8,7.5,6,3,[2,3.2]],[18,7.5,12,6,3],
  [25,4.4,18,6,3,[2,7.5]],[27,6.4,15.5,7,3,[1.2,9.3]],[28,2.5,15,3,7,[3,8]],
  [29,4.6,6.1,4,7,[1.6,3]],[31,8,22,7,3,[7,17]]
]){
  test('perfil '+tipo+' — comprimento, nós e orçamento',()=>{
    for(const f of [0,.32,.99]){
      const m=ramo(tipo,f),nos=[];
      validar(m,12+21*(tipo===16?9:7),12+24*(tipo===16?9:7));
      for(let i=0;i<m.p.length/3;i++){
        if(m.u[2*i]!==2||m.u[2*i+1]!==.5)continue;
        const base=pos(m,i),ponta=pos(m,i+cols*(tipo===28?4:tipo===29?3:6));
        const cm=100*base.distanceTo(ponta);
        assert.ok(cm>=min&&cm<=max);
        if(largura){
          const meio=i+cols*(tipo===28?2:tipo===29?1:3),borda=(cols-1)/2;
          const w=100*pos(m,meio-borda).distanceTo(pos(m,meio+borda));
          assert.ok(w>=largura[0]&&w<=largura[1],String(w));
        }
        nos.push(base.toArray().join());
      }
      assert.equal(nos.length,n);
      const alterna=[0,28,31].includes(tipo);
      assert.equal(new Set(nos).size,alterna?n:Math.ceil(n/2));
      if(!alterna)for(let i=1;i<n;i+=2)assert.equal(nos[i],nos[i-1]);
    }
  });
}
test('tanheiro — três cristas basais e dentes externos em ambas as margens',()=>{
  const m=ramo(28),q=m.u.indexOf(2)/2;
  for(const j of [0,1,2,3]){
    const a=q+7*j;
    for(const i of [1,3,5])assert.ok(m.c[3*(a+i)]>m.c[3*(a+i-1)]);
    for(const lado of [0,1]){
      const b=a+lado*6,dente=q+35+2*j+lado;
      const u=.32*m.u[2*b+1]+.68*m.u[2*(b+7)+1];
      assert.ok((m.u[2*dente+1]-u)*(lado?1:-1)>.04);
    }
  }
});
test('embaúba — disco sem fendas e nove pontas obtusas',()=>{
  const m=new Malha({individual:true});
  embaubaReal(m,V(),V(1,0,0),V(0,1,0),1,.32,.87);
  validar(m,189,216);
  for(let j=0;j<9;j++){
    const q=1+j*13,topo=pos(m,q+12),seio=pos(m,q+2);
    assert.ok(seio.equals(pos(m,1+((j+1)%9)*13)));
    const fração=seio.length()/topo.length();
    assert.ok(fração>=1/3&&fração<=.5);
    assert.ok(pos(m,q+9).sub(topo).dot(pos(m,q+11).sub(topo))<0);
    assert.equal(m.i.filter(i=>i===q+12).length,2);
  }
  assert.equal(m.i.filter(i=>i===0).length,18);
});
