// 後製與特效:火焰體積光、燃燒室輝光、氣流、火花、泛光、熱浪
globalThis.YFX = function (THREE, R, small) {
  const V = v => ({ value: v }), HF = THREE.HalfFloatType, N = `
float h3(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }\n`;
  const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: HF, ...o });
  const main = rt({ samples: 4 }); main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const fxT = rt({ depthBuffer: false }), lv = [0, 1, 2, 3, 4, 5].map(() => rt({ depthBuffer: false })), up = lv.slice(0, 5).map(() => rt({ depthBuffer: false }));
  const S = { uD: V(main.depthTexture), uR: V(new THREE.Vector2(1, 1)), uNF: V(new THREE.Vector2(.05, 60)), uT: V(0), uBurn: V(0), uLit: V(0), uNoz: V(0), uFlow: V(0), uN1: V(0), uOp: V(0), uAft: V(0) };
  const DEP = `uniform sampler2D uD; uniform vec2 uR,uNF; float eye(){ float d=texture2D(uD,gl_FragCoord.xy/uR).r; return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); }\n`;
  const VS = 'varying vec3 vP,vN,vE; varying float vZ; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; vN=normalize(normalMatrix*normal); vec4 m=modelViewMatrix*vec4(position,1.); vE=-m.xyz; vZ=-m.z; gl_Position=projectionMatrix*m; }';
  const fxS = new THREE.Scene(), add = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor };
  const B0 = [-8.2, -.95, -.85], B1 = [-1.80, .95, 1.0], v3 = a => `vec3(${a.map(x => x.toFixed(2)).join()})`;
  const flame = new THREE.Mesh(new THREE.BoxGeometry(B1[0] - B0[0], B1[1] - B0[1], B1[2] - B0[2]), new THREE.ShaderMaterial({ ...add, side: THREE.BackSide, uniforms: S, vertexShader: VS,
    fragmentShader: DEP + N + `varying vec3 vP; varying float vZ; uniform float uT,uBurn,uNoz; const vec3 b0=${v3(B0)}, b1=${v3(B1)};
vec3 fire(vec3 p){ float d=-1.95-p.x; if(d<0.) return vec3(0.); float s=d/5.6; if(s>1.) return vec3(0.);
 float w=mix(.485,.30,smoothstep(0.,4.6,d)), h=mix(.155+.05*uNoz,.27,smoothstep(0.,1.8,d)), e=mix(5.,2.,smoothstep(.1,2.2,d));
 float tb=(n3(vec3(d*2.4-uT*30.,p.y*5.,p.z*5.+uT*2.))-.5)*(.10+.75*s)+(n3(vec3(d*6.-uT*46.,p.y*13.,p.z*13.))-.5)*(.05+.35*s);
 float r=pow(pow(abs(p.y)/w,e)+pow(abs(p.z-.02*d)/h,e),1./e)+tb; if(r>1.25) return vec3(0.);
 float body=smoothstep(1.15,.35,r), core=smoothstep(.75,.0,r), fall=exp(-d*.42)*smoothstep(1.,.6,s);
 float c=pow(abs(cos((d+.06)*3.14159/.66)),9.)*exp(-d*.30)*core;
 vec3 q=mix(vec3(.30,.34,1.),vec3(1.,.34,.10),smoothstep(.2,3.0,d+r*.9))*body*2.0*fall; q+=vec3(1.,.72,.50)*core*fall*1.3; q+=vec3(1.,.80,.92)*c*6.5; return q; }
void main(){ vec3 ro=cameraPosition, dv=vP-ro; float L=length(dv); vec3 rd=dv/L; vec3 a=(b0-ro)/rd,b=(b1-ro)/rd, mn=min(a,b), mx=max(a,b); float t0=max(0.,max(mn.x,max(mn.y,mn.z))), t1=min(mx.x,min(mx.y,mx.z)); t1=min(t1,eye()*L/vZ); if(t1<=t0) discard;
 const int K=${small ? 22 : 40}; float st=(t1-t0)/float(K), j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453+uT*7.); vec3 c=vec3(0.); for(int i=0;i<K;i++) c+=fire(ro+rd*(t0+(float(i)+j)*st)); gl_FragColor=vec4(c*st*uBurn*1.9,0.); }` }));
  flame.position.set((B0[0] + B1[0]) / 2, 0, (B0[2] + B1[2]) / 2); flame.frustumCulled = false; fxS.add(flame);
  const shell = body => new THREE.ShaderMaterial({ ...add, side: THREE.DoubleSide, uniforms: S, vertexShader: VS, fragmentShader: DEP + N + 'varying vec3 vP,vN,vE; varying float vZ; uniform float uT,uBurn,uLit,uFlow,uN1,uOp,uAft;\nvoid main(){ if(eye()<vZ-.012) discard; vec3 c=vec3(0.); float f=abs(dot(normalize(vN),normalize(vE)));' + body + ' gl_FragColor=vec4(c,0.); }' });
  const flowM = (col, g) => shell(`float d=fract(vP.x*2.6+uT*(.6+uN1*3.2)); float s=smoothstep(0.,.55,d)*smoothstep(1.,.86,d); c=${v3(col)}*(.03+.42*s)*f*uFlow*${g};`);
  const M = { FX_CombGlow: shell('float n=n3(vec3(vP.x*9.+uT*7.,vP.yz*16.)); c=mix(vec3(.25,.4,1.),vec3(1.,.36,.07),smoothstep(.36,.20,vP.x))*uLit*(.35+1.7*n*n)*(.5+f);'), FX_AugFlame: shell('float n=n3(vec3(vP.x*5.+uT*22.,vP.yz*9.)); c=mix(vec3(1.,.42,.14),vec3(.55,.4,1.),smoothstep(-.65,-1.8,vP.x))*uBurn*(.25+1.6*n*n)*(.4+f);'), FL_Inlet: flowM([.25, .6, 1], '1.'), FL_Bypass: flowM([.2, .85, .95], '1.'), FL_AftBypass: flowM([.35, 1, .45], 'uAft'), FL_Core: flowM([1, .42, .1], '1.') };
  // 點火與後燃時的火花
  const NS = small ? 90 : 220, sg = new THREE.BufferGeometry(), sp = new Float32Array(NS * 6), sd = new Float32Array(NS * 2); for (let i = 0; i < NS; i++) { const a = Math.random(), b = Math.random(), c = Math.random(); sp.set([a, b, c, a, b, c], i * 6); sd.set([0, 1], i * 2); }
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('e', new THREE.BufferAttribute(sd, 1)); S.uSpark = V(0);
  const sparks = new THREE.LineSegments(sg, new THREE.ShaderMaterial({ ...add, uniforms: S, vertexShader: 'attribute float e; uniform float uT; varying float vA,vZ; void main(){ vec3 s=position; float t=fract(uT*(.5+s.x*.6)+s.y)*1.3-e*.035; float a=s.z*6.283; vec3 p=vec3(-1.9-t*(3.2+s.x*3.),cos(a)*(.40*s.y+t*(.25+.55*s.x)),sin(a)*(.12+t*(.25+.4*s.y))+t*.35-t*t*1.1); p.z=max(p.z,-1.6); vA=smoothstep(1.3,.3,t)*step(0.,t); vec4 m=modelViewMatrix*vec4(p,1.); vZ=-m.z; gl_Position=projectionMatrix*m; }', fragmentShader: DEP + 'uniform float uSpark; varying float vA,vZ; void main(){ if(eye()<vZ) discard; gl_FragColor=vec4(vec3(3.5,1.5,.45)*vA*uSpark,0.); }' })); sparks.frustumCulled = false; fxS.add(sparks);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
  const pass = (u, f) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 vU;\n' + f });
  const run = (m, t) => { quad.material = m; R.setRenderTarget(t); R.render(qs, qc); };
  const first = pass({ a: V(null), b: V(null), px: V(new THREE.Vector2()) }, 'uniform sampler2D a,b; uniform vec2 px; vec3 g(vec2 o){ vec3 c=max(texture2D(a,vU+o*px).rgb+texture2D(b,vU+o*px).rgb,0.); float l=max(c.r,max(c.g,c.b)); c*=max(l-1.05,0.)/max(l,1e-3); return min(c,vec3(9.)); } void main(){ gl_FragColor=vec4((g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1)))*.25,1.); }');
  const down = pass({ a: V(null), px: V(new THREE.Vector2()) }, 'uniform sampler2D a; uniform vec2 px; vec3 g(float x,float y){ return texture2D(a,vU+vec2(x,y)*px).rgb; } void main(){ gl_FragColor=vec4(g(0.,0.)*.25+(g(-1.,-1.)+g(1.,-1.)+g(-1.,1.)+g(1.,1.))*.125+(g(-2.,0.)+g(2.,0.)+g(0.,2.)+g(0.,-2.))*.0625,1.); }');
  const upM = pass({ a: V(null), b: V(null), px: V(new THREE.Vector2()) }, 'uniform sampler2D a,b; uniform vec2 px; vec3 g(float x,float y){ return texture2D(b,vU+vec2(x,y)*px).rgb; } void main(){ gl_FragColor=vec4(texture2D(a,vU).rgb+(g(0.,0.)*4.+(g(-1.,0.)+g(1.,0.)+g(0.,1.)+g(0.,-1.))*2.+g(-1.,-1.)+g(1.,-1.)+g(-1.,1.)+g(1.,1.))/16.*.9,1.); }');
  const H = { a: V(null), b: V(null), c: V(null), uA: V(new THREE.Vector3()), uB: V(new THREE.Vector3()), uH: V(0), uT: S.uT, uAs: V(1), uE: V(1) };
  const last = pass(H, N + `uniform sampler2D a,b,c; uniform vec3 uA,uB; uniform float uH,uT,uAs,uE;
vec3 aces(vec3 x){ x=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*x,0.,1.); }
void main(){ vec2 u=vU; if(uH>.002){ vec2 s=vec2(uAs,1.), p=u*s, A=uA.xy*s, B=uB.xy*s, d=B-A; float t=dot(p-A,d)/max(dot(d,d),1e-5), k=clamp(t,0.,1.), w=mix(uA.z,uB.z,k); float m=smoothstep(w,w*.35,length(p-A-d*k))*smoothstep(-.02,.06,t)*smoothstep(1.,.7,t); vec2 q=p*38.; u+=m*uH*.0045*(vec2(n3(vec3(q.x,q.y,uT*9.)),n3(vec3(q.y+7.,q.x,uT*9.)))-.5); }
 vec3 x=texture2D(a,u).rgb+texture2D(b,u).rgb+texture2D(c,u).rgb*.13; vec2 v=vU-.5; x*=uE*(1.-dot(v,v)*.42); x=aces(x*1.25); x=mix(x*12.92,1.055*pow(max(x,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,x)); gl_FragColor=vec4(x+(h3(vec3(gl_FragCoord.xy,uT))-.5)/255.,1.); }`);
  function size(w, h) { main.setSize(w, h); const f = small ? 2.6 : 2; fxT.setSize(w / f | 0, h / f | 0); S.uR.value.set(fxT.width, fxT.height); lv.forEach((t, i) => t.setSize(Math.max(2, w >> i + 1), Math.max(2, h >> i + 1))); up.forEach((t, i) => t.setSize(lv[i].width, lv[i].height)); H.uAs.value = w / h; }
  const p0 = new THREE.Vector3();
  function render(scene, cam, haze) {
    S.uNF.value.set(cam.near, cam.far); R.setRenderTarget(main); R.clear(); R.render(scene, cam);
    const on = S.uBurn.value > .003 || S.uLit.value > .003 || S.uFlow.value > .003 || S.uSpark.value > .003; flame.visible = S.uBurn.value > .003; sparks.visible = S.uSpark.value > .003;
    R.setRenderTarget(fxT); R.clear(); if (on) R.render(fxS, cam);
    for (const [k, x] of [['uA', -2], ['uB', -6]]) { p0.set(x, 0, .05); const d = p0.distanceTo(cam.position); p0.project(cam); if (p0.z > 1) haze = 0; H[k].value.set(p0.x * .5 + .5, p0.y * .5 + .5, (k === 'uA' ? .5 : 1) / d); } H.uH.value = haze;
    const px = (m, t) => m.uniforms.px.value.set(1 / t.width, 1 / t.height);
    first.uniforms.a.value = main.texture; first.uniforms.b.value = fxT.texture; px(first, main); run(first, lv[0]);
    for (let i = 1; i < 6; i++) { down.uniforms.a.value = lv[i - 1].texture; px(down, lv[i - 1]); run(down, lv[i]); }
    let q = lv[5]; for (let i = 4; i >= 0; i--) { upM.uniforms.a.value = lv[i].texture; upM.uniforms.b.value = q.texture; px(upM, q); run(upM, up[i]); q = up[i]; }
    H.a.value = main.texture; H.b.value = fxT.texture; H.c.value = q.texture; run(last, null);
  }
  return { S, M, H, fxS, size, render, noise: N };
};
