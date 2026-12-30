// O vento, a chuva e o cheiro na tela. Só desenho: lê o clima da partida e passa adiante para a mata, o rio e a fumaça.
import * as T from 'three';
import { altura, VILA, rioDist } from './mapa.js';
import { clamp, lerp, sorte2 } from './util.js';
import { mecha } from './efeitos.js';
import { brisa, estacao } from './mata.js';
const O = new T.Object3D(), C = new T.Color(), GOTAS = 900, CHAO = 70;
export class Tempo3D {
  constructor(cena, ef, agua, quieto) {
    this.ef = ef; this.agua = agua; this.quieto = quieto; this.g = new T.Group(); cena.add(this.g); 
    // riscos finos, abertos nas duas pontas, inclinados pelo vento
    const P = [], N = []; for (let i = 0; i < GOTAS; i++) { const s = [sorte2(i, 1), sorte2(i, 2), sorte2(i, 3)], L = [[-1, 0], [1, .35], [0, 1], [-1, 0], [0, 1], [-.6, .6]]; for (const l of L.slice(0, 3)) { P.push(...s); N.push(...l, i / GOTAS); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aL', new T.Float32BufferAttribute(N, 3)); this.uC = { uT: ef.un.uT, uV: brisa, uFoco: { value: new T.Vector4() }, uK: { value: 0 }, uCor: { value: new T.Color('#dfeaf0') } };
    this.chuva = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: this.uC, vertexShader: `uniform float uT,uK; uniform vec3 uV; uniform vec4 uFoco; attribute vec3 aL; varying float vA; void main(){ float R=uFoco.w, q=position.x*7.3+position.z*3.1; float h=fract(position.y-uT*(1.15+.35*fract(q)))*26.; vec2 b=fract(position.xz-uFoco.xz/(2.*R))*2.-1.; vec3 p=vec3(uFoco.x+b.x*R,h,uFoco.z+b.y*R); vec3 d=normalize(vec3(uV.x*.42,-1.,uV.y*.42)); p.xz-=d.xz*(h-26.)*-1.; vec3 lado=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]); float e=.012+R*.00042; p+=d*(aL.y-.5)*(1.1+1.5*fract(q*3.))*(1.+R*.012)+lado*aL.x*e; vA=step(aL.z,uK)*smoothstep(0.,2.,h)*(1.-.6*max(abs(b.x),abs(b.y))); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`, fragmentShader: `uniform vec3 uCor; varying float vA; void main(){ if(vA<.02) discard; gl_FragColor=vec4(uCor,vA*.5); }` })); this.chuva.frustumCulled = false; this.chuva.renderOrder = 4; this.chuva.visible = false; this.g.add(this.chuva);
    // onde a gota bate: dois arcos que não se fecham
    { const p = [], w = .1, arco = (a, b, r) => { for (let i = 0; i < 6; i++) { const x = a + (b - a) * i / 6, y = a + (b - a) * (i + 1) / 6, f = (g, q) => [Math.cos(g) * q, 0, Math.sin(g) * q]; p.push(...f(x, r), ...f(y, r), ...f(x, r + w), ...f(y, r), ...f(y, r + w), ...f(x, r + w)); } }; arco(.2, 2.1, .8); arco(3.3, 4.6, .9); const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); this.pingo = new T.InstancedMesh(q, new T.MeshBasicMaterial({ color: '#f0f6f2', transparent: true, opacity: .55, depthWrite: false, side: T.DoubleSide }), CHAO); this.pingo.frustumCulled = false; this.pingo.count = 0; this.pingo.renderOrder = 3; this.g.add(this.pingo); this.pg = Array.from({ length: CHAO }, () => ({ t: 9 })); }
    // o cheiro: fitas compridas que serpenteiam com o vento, com um laço que corre por elas, só na visão da mata
    this.cheiro = mecha(70, ef.un, 'cheiro', `float h=position.y, s=iM.x, c=iM.y, a=uT*.42+s*2.6; vec2 v=normalize(uV.xy+vec2(.0001,0.)), l=vec2(-v.y,v.x); vec3 P[2];
      float lado=fract(s*17.3)>.5?1.:-1., onde=fract(uT*.045+s*3.7)*1.3-.15, raio=c*(.03+.028*fract(s*31.7));
      for(int i=0;i<2;i++){ float g=h+float(i)*.006, abre=smoothstep(0.,.3,g), gira=6.2832*smoothstep(-.12,.12,g-onde);
        float larga=c*abre*(.1*sin(g*6.4-a)+.045*sin(g*12.5-a*1.7+s*6.))+(s-.5)*c*.3*g; vec2 p=v*(c*g+raio*sin(gira))+l*(larga+lado*raio*(1.-cos(gira)));
        P[i]=vec3(p.x,.5+g*1.6+sin(g*8.-a*1.3+s*5.)*.5*g,p.y); }
      vec3 rumo=P[1]-P[0], frente=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]); float e=iM.z*sin(3.1416*pow(h,.6))*(.3+.7*abs(sin(h*7.-a+s*4.))); transformed=P[0]+normalize(cross(rumo,frente)+vec3(.0001))*position.x*e;`,
      `float h=vP.y, s=vM.x; diffuseColor.rgb/=max(uLuz,vec3(.05)); float n=nz(vec2(vP.x*1.5+s*7.,h*9.-uT*1.1)); alfa=smoothstep(.34,.52,n)*(1.-smoothstep(.55,1.,abs(vP.x)))*(1.-smoothstep(.45,1.,h))*smoothstep(0.,.05,h)*vM.w*.75;`, { passos: 72 }); this.g.add(this.cheiro); this.cheiro.visible = false;
  }
  atualizar(dt, jogo, vis, noite, mata) {
    const c = jogo.clima, U = this.uC, k = this.quieto ? 0 : 1; brisa.value.set(c.vx, c.vz, c.f); estacao.value.set(c.frio, clamp(Math.max(c.chuva, c.molhado > 0 ? c.molhado / 300 : 0)));
    // o rio sobe e fica barrento
    this.agua.position.y = c.agua * 1.06; this.agua.userData.u.uCheia.value = c.agua; this.agua.userData.u.uBarro.value = lerp(this.agua.userData.u.uBarro.value, c.rio === 'calmo' ? clamp(c.barro / 170) * .35 : 1, clamp(dt * .4));
    const q = c.chuva; this.chuva.visible = q > .02; if (q > .02) { const R = clamp(vis.d * .62, 16, 62); U.uK.value = (this.quieto ? .35 : 1) * q; U.uFoco.value.set(vis.x, 0, vis.z + R * .15, R); U.uCor.value.setRGB(.87 - noite * .45, .92 - noite * .42, .95 - noite * .3); }
    let n = 0; if (q > .05 && k) for (const p of this.pg) { p.t += dt; if (p.t > p.T || p.t > 5) { p.t = -Math.random() * .5; p.T = .45 + Math.random() * .25; const R = clamp(vis.d * .5, 10, 40); p.x = vis.x + (Math.random() * 2 - 1) * R; p.z = vis.z + (Math.random() * 2 - 1) * R; const d = rioDist(p.x, p.z); p.y = Math.max(altura(p.x, p.z), this.agua.position.y + (d < 0 ? 0 : -9)) + .07; p.r = d < 0 ? .75 : .32; p.g = Math.random() * 6; } if (p.t < 0) continue; const u = p.t / p.T; O.position.set(p.x, p.y, p.z); O.rotation.set(0, p.g, 0); O.scale.setScalar(p.r * (.25 + u) * (u > .75 ? (1 - u) * 4 : 1) * Math.min(1, q * 2)); O.updateMatrix(); this.pingo.setMatrixAt(n++, O.matrix); } this.pingo.count = n; this.pingo.instanceMatrix.needsUpdate = true;
    this.cheiro.visible = mata; if (mata) { let i = 0; const f = clamp(1 - c.chuva * 1.1), por = (x, z, l, e, cor, w, m) => { for (let a = 0; a < m && i < 70; a++) { const s = sorte2(a, x * 7 + z | 0); O.position.set(x + (s - .5) * 1.2, Math.max(0, altura(x, z)), z + (sorte2(a, 5) - .5) * 1.2); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); this.cheiro.setMatrixAt(i, O.matrix); this.cheiro.iM.setXYZW(i, s, l * (.75 + s * .5) * (.45 + c.f * .7), e, w * f); this.cheiro.setColorAt(i++, C.set(cor)); } };
      if (f > .03) { por(VILA.x, VILA.z, 44, .5, '#ffcf8a', .95, 9); for (const o of jogo.obras) if (o.pronta && (o.tipo === 'moquem' || o.tipo === 'farinha')) por(o.x, o.z, 30, .4, '#ffcf8a', .8, 4); if (jogo.s.tem('tocaia0')) for (const p of jogo.caca) if (!p.dentro) por(p.x, p.z, 13, .22, '#e8f2ff', .8, 2); if (jogo.tr.b?.ouvido) for (const p of jogo.inim) if (p.est !== 'cai') por(p.x, p.z, 13, .24, '#ff9124', .85, 2); } this.cheiro.count = i; this.cheiro.instanceMatrix.needsUpdate = this.cheiro.iM.needsUpdate = true; if (this.cheiro.instanceColor) this.cheiro.instanceColor.needsUpdate = true; }
  }
}
