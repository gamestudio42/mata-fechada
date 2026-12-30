// Sol, lua, céu e a lente de maquete. Partem do Paiol (render/daylight.ts e render/miniature.ts, Game Studio 42, AGPL-3.0).
import * as T from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { clamp, lerp, liso } from './util.js';
const C1 = new T.Color();
const HORAS = [
  { at: 0, sol: '#ff9f78', f: 0.8, ceu: '#b9c0ee', chao: '#8f8895', enche: 2.75, ar: '#9a93b8' },
  { at: 0.05, sol: '#ffb27f', f: 2.6, ceu: '#cfd2f4', chao: '#b09d8a', enche: 2.25, ar: '#e6b79a' },
  { at: 0.11, sol: '#ffd9ae', f: 2.95, ceu: '#d3e2ff', chao: '#b7a684', enche: 1.9, ar: '#ecd3a8' },
  { at: 0.36, sol: '#fff0da', f: 3.3, ceu: '#d6e5ff', chao: '#b9aa88', enche: 1.95, ar: '#e6dab6' },
  { at: 0.6, sol: '#ffe3bd', f: 3.15, ceu: '#d3e2ff', chao: '#b7a684', enche: 1.95, ar: '#e3cd9a' },
  { at: 0.7, sol: '#ffcb8e', f: 3.1, ceu: '#cfd6f6', chao: '#b59a78', enche: 1.85, ar: '#ebc08a' },
  { at: 0.78, sol: '#ff9d5a', f: 2.7, ceu: '#c2b2dc', chao: '#a98670', enche: 1.85, ar: '#e2976a' },
  { at: 0.845, sol: '#f58a6a', f: 0.9, ceu: '#a9ace6', chao: '#867c94', enche: 2.6, ar: '#75699a' },
  { at: 0.88, sol: '#a9c2ff', f: 1.8, ceu: '#8a9ee4', chao: '#55607f', enche: 1.95, ar: '#3c4b7e' },
  { at: 0.965, sol: '#a9c2ff', f: 1.75, ceu: '#8a9ee4', chao: '#55607f', enche: 1.95, ar: '#424f82' },
  { at: 1, sol: '#ff9f78', f: 0.8, ceu: '#b9c0ee', chao: '#8f8895', enche: 2.75, ar: '#9a93b8' }];
export class Luz {
  constructor(cena) { this.cena = cena; this.sol = new T.DirectionalLight('#fff', 3); this.ench = new T.HemisphereLight('#fff', '#888', 1.8); this.nev = cena.fog = new T.Fog('#ddd', 90, 260); cena.background = new T.Color(); this.dir = new T.Vector3(-.5, .7, .5); const s = this.sol; s.castShadow = true; s.shadow.bias = -.0006; s.shadow.normalBias = .06; s.shadow.radius = 2.4; s.shadow.intensity = .92; this.noite = 0; cena.add(s, s.target, this.ench); }
  tamanho(px) { this.sol.shadow.mapSize.set(px, px); this.sol.shadow.map?.dispose(); this.sol.shadow.map = null; }
  atualizar(h, foco, dist, dt, clima) {
    const i = Math.max(1, HORAS.findIndex(m => m.at >= h)), a = HORAS[i - 1], b = HORAS[i], t = clamp((h - a.at) / (b.at - a.at)), dia = h < .85, u = dia ? h / .85 : .33, alto = T.MathUtils.degToRad(dia ? lerp(16, 58, Math.sin(u * Math.PI)) : 50), al = new T.Vector3(Math.cos(alto) * Math.cos(u * Math.PI), Math.sin(alto), Math.cos(alto) * Math.sin(u * Math.PI) * .9 + .1).normalize(); this.dir.lerp(al, clamp(dt * 2)).normalize(); const pos = liso(.8, .99, this.dir.dot(al)), m = k => new T.Color(a[k]).lerp(new T.Color(b[k]), t);
    this.noite = Math.max(liso(.76, .86, h), 1 - liso(0, .06, h)); const s = this.sol, R = clamp(dist * .82, 30, 92), px = R * 2 / (s.shadow.mapSize.x || 2048), q = v => Math.round(v / (px * 8)) * px * 8, x = q(foco.x), z = q(foco.z - dist * .12); if (Math.abs((this.R || 0) - R) > 3) { this.R = R; const c = s.shadow.camera; c.left = c.bottom = -R; c.right = c.top = R; c.near = 5; c.far = 260; c.updateProjectionMatrix(); }
    s.target.position.set(x, 0, z); s.position.set(x, 0, z).addScaledVector(this.dir, 130); s.target.updateMatrixWorld(); s.color.copy(m('sol')); s.intensity = lerp(a.f, b.f, t) * lerp(.35, 1, pos); this.ench.color.copy(m('ceu')); this.ench.groundColor.copy(m('chao')); this.ench.intensity = lerp(a.enche, b.enche, t); this.nev.color.copy(m('ar')); this.cena.background.copy(this.nev.color); if (clima) { const f = clima.frio, q = clima.chuva, n = 1 - this.noite * .7; s.color.lerp(C1.set('#e3ecff'), f * .62 * n).lerp(C1.set('#c3d0dc'), q * .7 * n); s.intensity *= (1 - .1 * f) * (1 - .5 * q); this.ench.color.lerp(C1.set('#c9d8ee'), f * .6 * n + q * .3 * n); this.ench.intensity *= 1 + .1 * q; this.nev.color.lerp(C1.set('#d5dce0'), f * .45 * n).lerp(C1.set('#a9b8bf'), q * .7 * n); this.cena.background.copy(this.nev.color); } const perto = 1 - (clima?.chuva || 0) * .25; this.nev.near = perto * dist * .95 + 14; this.nev.far = dist * 2.1 + 130;
  }
}
const V = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const BORRA = `uniform sampler2D uI; uniform vec2 uP; varying vec2 vUv; void main(){ vec3 c = texture2D(uI,vUv).rgb*.227027; c += (texture2D(uI,vUv+uP*1.384615).rgb+texture2D(uI,vUv-uP*1.384615).rgb)*.316216; c += (texture2D(uI,vUv+uP*3.230769).rgb+texture2D(uI,vUv-uP*3.230769).rgb)*.07027; gl_FragColor = vec4(c,1.); }`;
const LENTE = `uniform sampler2D uN,uS,uM; uniform float uF,uNoite,uT; varying vec2 vUv; uniform sampler2D uV,uVb,uCob; uniform vec4 uOC,uOM; uniform vec2 uK; uniform mat4 uInv; uniform vec3 uCam;
float onda(vec4 o, vec2 g){ float d=distance(g,o.xy)+sin(g.x*.35)*1.6+sin(g.y*.41+1.)*1.6; float a=1.-smoothstep(o.z-16.,o.z,d); return o.w>0.?a:1.-a; }
void main(){ vec3 c = texture2D(uN,vUv).rgb, s = texture2D(uS,vUv).rgb, m = texture2D(uM,vUv).rgb; float b = uF*smoothstep(.13,.5,abs(vUv.y-.48)); c = b<.5 ? mix(c,s,b*2.) : mix(s,m,b*2.-1.); c += max(m-mix(.8,.32,uNoite),0.)*mix(.25,.7,uNoite); float g = dot(c,vec3(.2126,.7152,.0722)); c = max(mix(vec3(g),c,1.02),0.);
if(uK.x+uK.y>0.){ vec4 f4=uInv*vec4(vUv*2.-1.,1.,1.); vec3 dir=normalize(f4.xyz/f4.w-uCam); vec2 chao=uCam.xz+dir.xz*(dir.y<-.02?(1.-uCam.y)/dir.y:400.);
float kc=uK.x>0.?uK.x*onda(uOC,chao):0., km=uK.y>0.?uK.y*onda(uOM,chao):0.; float lu=dot(c,vec3(.3,.59,.11));
vec3 pb=vec3(.5*pow(lu,1.7)/(.12+.85*lu));
vec3 mt=mix(vec3(.003,.012,.03),vec3(.018,.12,.13),clamp(lu*1.25,0.,1.)); vec2 cu=(chao+vec2(96.,72.))/vec2(192.,144.); float es=texture2D(uCob,cu).r; vec2 gr=fract(chao*vec2(.62)+vec2(0.,.5*floor(mod(chao.x*.62,2.))))-.5; vec2 fo=vec2(gr.x+gr.y,(gr.x-gr.y)*2.3); mt+=es*vec3(.015,.13,.06)*(.25+1.05*smoothstep(.42,.3,length(fo)));
float b2=uK.y>0.&&uOM.z<200.?exp(-pow((distance(chao,uOM.xy)-uOM.z+9.)/5.,2.)):0.; mt+=b2*vec3(.02,.22,.26);
c=mix(c,pb,kc); c=mix(c,mt,km*(1.-kc)); float k=max(kc,km); vec4 v=texture2D(uV,vUv); vec3 vb=texture2D(uVb,vUv).rgb; float lv=dot(v.rgb,vec3(.3,.59,.11)); v.rgb=max(mix(vec3(lv),v.rgb,1.3),0.)*1.12; c=mix(c,c*(1.-v.a)+v.rgb,k)+vb*k*mix(.75,.5,kc); } vec2 d = vUv-.5; c *= 1.-dot(d,d)*.3; gl_FragColor = vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export class Lente {
  constructor(r, amostras) { this.r = r; this.forca = .7; const t = (s, d) => new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: s, depthBuffer: d }); this.n = t(amostras, true); this.a = [t(0), t(0)]; this.b = [t(0), t(0)]; const q = (f, u) => new FullScreenQuad(new T.ShaderMaterial({ vertexShader: V, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false })); this.uB = { uI: { value: null }, uP: { value: new T.Vector2() } }; this.uL = { uN: { value: this.n.texture }, uS: { value: this.a[0].texture }, uM: { value: this.b[0].texture }, uF: { value: 0 }, uNoite: { value: 0 }, uT: { value: 0 }, uV: { value: null }, uVb: { value: null }, uCob: { value: null }, uOC: { value: new T.Vector4() }, uOM: { value: new T.Vector4() }, uK: { value: new T.Vector2() }, uInv: { value: new T.Matrix4() }, uCam: { value: new T.Vector3() } }; this.qB = q(BORRA, this.uB); this.qL = q(LENTE, this.uL); }
  tamanho(w, h) { this.n.setSize(w, h); for (const t of this.a) t.setSize(w >> 1, h >> 1); for (const t of this.b) t.setSize(w >> 2, h >> 2); }
  borrar(de, [a, b], e) { this.uB.uI.value = de.texture; this.uB.uP.value.set(e / a.width, 0); this.r.setRenderTarget(b); this.qB.render(this.r); this.uB.uI.value = b.texture; this.uB.uP.value.set(0, e / a.height); this.r.setRenderTarget(a); this.qB.render(this.r); }
  desenhar(cena, cam, antes) { const r = this.r, e = Math.max(.6, this.n.height / 1080); r.setRenderTarget(this.n); r.render(cena, cam); this.borrar(this.n, this.a, .9 * e); this.borrar(this.a[0], this.b, 1.35 * e); this.uL.uF.value = this.forca; antes?.(); r.setRenderTarget(null); this.qL.render(r); }
}
