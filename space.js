/* From the edge of the observable universe down to the Earth. Loaded by index.html, which provides gl, program(), bind(), ss() and curve().
   Everything is worked out in the frame of the place we are heading for: x east, y north, z straight up from Singapore. */
const SPACE = (() => {
  const PC = 3.0857e16, MPC = PC * 1e6, AU = 1.496e11, RAD = Math.PI / 180;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const m = Math.hypot(...a); return a.map(v => v / m); }, mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  /* The time is set so that the Sun stands where the Earth picture is lit from: late July, mid-morning in Singapore. */
  const LAT = 1.3543 * RAD, SUN = unit([-.42, .30, .86]), pole = [0, Math.cos(LAT), Math.sin(LAT)], decS = Math.asin(dot(SUN, pole)), OBL = 23.44 * RAD, lonS = Math.PI - Math.asin(Math.sin(decS) / Math.sin(OBL)), raS = Math.atan2(Math.sin(lonS) * Math.cos(OBL), Math.cos(lonS));
  const perp = unit(SUN.map((v, i) => v - pole[i] * Math.sin(decS))), side = cross(pole, perp), ex = perp.map((v, i) => v * Math.cos(raS) - side[i] * Math.sin(raS)), ey = perp.map((v, i) => v * Math.sin(raS) + side[i] * Math.cos(raS));
  const eq = v => [0, 1, 2].map(i => ex[i] * v[0] + ey[i] * v[1] + pole[i] * v[2]), radec = (ra, de) => eq([Math.cos(ra) * Math.cos(de), Math.sin(ra) * Math.cos(de), Math.sin(de)]);
  const ecl = (lon, lat = 0) => { const x = Math.cos(lon) * Math.cos(lat), y = Math.sin(lon) * Math.cos(lat), z = Math.sin(lat); return eq([x, y * Math.cos(OBL) - z * Math.sin(OBL), y * Math.sin(OBL) + z * Math.cos(OBL)]); };
  const GN = radec(192.859 * RAD, 27.128 * RAD), GC0 = radec(266.405 * RAD, -28.936 * RAD), GX = unit(GC0.map((v, i) => v - GN[i] * dot(GC0, GN))), GY = cross(GN, GX), gal = (l, b) => [0, 1, 2].map(i => GX[i] * Math.cos(l) * Math.cos(b) + GY[i] * Math.sin(l) * Math.cos(b) + GN[i] * Math.sin(b));

  const GLSL = { dotV: `
layout(location=0) in vec4 aP; layout(location=1) in vec4 aC; uniform vec3 uRo,uX,uY,uZ,uOff; uniform float uTan,uGain,uMin,uMaxPx,uShell,uIn,uFlux,uBig,uSlab; uniform vec2 uRes,uJit; out vec2 vU; flat out vec4 vK; flat out float vPx; flat out vec3 vN;
float hh(float n){ return fract(sin(n*12.9898)*43758.5453); }
void main(){ vec3 q=aP.xyz+uOff,d=q-uRo; vec3 c=vec3(dot(d,uX),dot(d,uY),dot(d,uZ)); gl_Position=vec4(2,2,2,1); if(c.z<=0.) return; float r=length(d),px=2.*uTan/uRes.y; float wpx=aP.w*uBig/(r*px); float I=aC.a*uGain;
  if(uFlux>0.) I*=uFlux/(r*r); float s=max(wpx,uMin); if(uFlux<=0.){ I*=min(1.,wpx*wpx/(uMin*uMin)); I*=smoothstep(2.5,9.,r/max(aP.w*uBig,1e-9)); }
  if(uFlux>0.){ float e=clamp(pow(max(I,0.),.36),.0,9.); s=max(s,uMin*(1.+.55*e)); I=min(I,30.)*(uMin*uMin)/(s*s)*1.6; } s=min(s,uMaxPx);
  if(uSlab>0.){ float k=(c.z-length(uRo))/uSlab; I*=exp(-k*k); } float R0=length(q); if(uShell>0.) I*=1.-smoothstep(uShell*.72,uShell,R0); if(uIn>0.) I*=smoothstep(uIn*.6,uIn*1.25,R0); if(I<2e-4) return;
  vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vU=k*2.6; vPx=s; vK=vec4(aC.rgb*I,1.); float a=hh(aP.x+aP.y*1.7)*6.283,z=hh(aP.y*2.3+aP.z)*2.-1.; vec3 n=vec3(cos(a)*sqrt(1.-z*z),sin(a)*sqrt(1.-z*z),z); vN=vec3(dot(n,uX),dot(n,uY),dot(n,uZ));
  vec2 p=c.xy/(c.z*uTan); p.x*=uRes.y/uRes.x; gl_Position=vec4(p-uJit*2./uRes+k*2.6*s*2./uRes,0,1); }`,
    dotF: `
in vec2 vU; flat in vec4 vK; flat in float vPx; flat in vec3 vN; uniform float uKind; out vec4 O;
void main(){ float r2=dot(vU,vU); float g=exp(-r2*1.1)-.0006; if(g<0.) discard; vec3 c=vK.rgb;
  if(uKind>.5&&vPx>3.){ vec3 n=vN; float f=max(abs(n.z),.16); vec2 ax=length(n.xy)>1e-3?normalize(n.xy):vec2(1,0); vec2 q=vec2(dot(vU,ax)/f,dot(vU,vec2(-ax.y,ax.x))); float r=length(q),a=atan(q.y,q.x); float arm=.5+.5*cos(2.*(a-2.6*log(r+.08)*sign(n.z))); float disc=exp(-r*2.0)*mix(1.,.35+1.5*arm*arm,smoothstep(.12,.6,r)); float bulge=exp(-r2*22.)*1.8; vec3 col=mix(vec3(1.,.80,.55),vec3(.62,.78,1.15),smoothstep(.05,.9,r)); vec3 gx=col*(disc*1.5+bulge)*dot(c,vec3(.33)); c=mix(c*g,gx,smoothstep(3.,9.,vPx)); O=vec4(c,0.); return; }
  O=vec4(c*g,0.); }`,
    sky: `
in vec2 uv; out vec4 O; uniform sampler2D tM; uniform vec2 uRes,uJit; uniform vec3 uRo,uX,uY,uZ,uGX,uGY,uGN; uniform float uTan,uDisc,uEdge,uSeed; uniform vec3 uRoU;
float n3(vec3 p,uint s){ vec3 f=floor(p); ivec3 i=ivec3(f); f=p-f; f=f*f*(3.-2.*f); float a=mix(mix(h1(i.xy,s+uint(i.z+999)),h1(i.xy+ivec2(1,0),s+uint(i.z+999)),f.x),mix(h1(i.xy+ivec2(0,1),s+uint(i.z+999)),h1(i.xy+ivec2(1,1),s+uint(i.z+999)),f.x),f.y),b=mix(mix(h1(i.xy,s+uint(i.z+1000)),h1(i.xy+ivec2(1,0),s+uint(i.z+1000)),f.x),mix(h1(i.xy+ivec2(0,1),s+uint(i.z+1000)),h1(i.xy+ivec2(1,1),s+uint(i.z+1000)),f.x),f.y); return mix(a,b,f.z)*2.-1.; }
vec3 heat(float t){ return t<0.?mix(vec3(.16,.34,.95),vec3(.05,.10,.55),clamp(-t,0.,1.)):mix(vec3(.95,.62,.22),vec3(1.1,.18,.04),clamp(t,0.,1.)); }
vec3 cmb(vec3 n){ float t=.0; t+=.50*n3(n*9.,601u)+.60*n3(n*24.,603u)+.75*n3(n*58.,605u)+.35*n3(n*120.,607u); return heat(t*1.25)*(.55+.5*abs(t)); }
void main(){ vec2 n=(uv*2.-1.)+uJit*2./uRes; n.x*=uRes.x/uRes.y; vec3 rd=normalize(uZ+uTan*(n.x*uX+n.y*uY)); vec3 col=vec3(.0008,.0010,.0022);
  if(uDisc>0.){ vec3 o=vec3(dot(uRo,uGX),dot(uRo,uGY),dot(uRo,uGN)),d=vec3(dot(rd,uGX),dot(rd,uGY),dot(rd,uGN)); float t=-o.z/d.z; if(t>0.){ vec2 p=o.xy+d.xy*t-vec2(8.2,0.); vec2 u=vec2(.5-p.y/40.,.5+p.x/38.8); if(all(greaterThan(u,vec2(0)))&&all(lessThan(u,vec2(1)))){ u.y=1.-u.y; vec3 m=texture(tM,u).rgb; m=pow(m,vec3(2.5))*1.25; float g=min(1./max(abs(d.z),.12),4.)*.55; float r=length(p); col+=m*g*uDisc*(1.05+.6*exp(-r*r/4.))*smoothstep(19.,15.,r); } }
    { vec3 oc=o-vec3(8.2,0,0); float b=dot(oc,d); vec3 q=oc-d*b; q.z*=1.5; float h=length(q); if(b<0.||length(oc)<3.) col+=vec3(1.,.74,.42)*(.55*exp(-h*h/.9)+.10*exp(-h/1.3))*uDisc; } }
  if(uEdge>0.){ float b=dot(uRoU,rd),c=dot(uRoU,uRoU)-1.,D=b*b-c; if(D>0.){ D=sqrt(D); float t1=-b+D,t0=-b-D; float R=smoothstep(0.,.35,D); if(t1>0.){ vec3 P=normalize(uRoU+rd*t1); col+=cmb(P)*.10*uEdge; } if(t0>0.){ vec3 P=normalize(uRoU+rd*t0); float rim=pow(1.-D,3.); col+=cmb(P)*(.10+1.15*rim)*uEdge*smoothstep(0.,.02,D); } } }
  O=vec4(col,0.); }`,
    lineV: `layout(location=0) in vec4 aP; uniform vec3 uRo,uX,uY,uZ; uniform float uTan; uniform vec2 uRes,uJit; out float vA; void main(){ vec3 d=aP.xyz-uRo; vec3 c=vec3(dot(d,uX),dot(d,uY),dot(d,uZ)); vA=aP.w; gl_Position=vec4((c.xy/uTan)*vec2(uRes.y/uRes.x,1.)-uJit*2./uRes*c.z,0.,c.z); }`,
    lineF: `in float vA; uniform vec4 uCol; out vec4 O; void main(){ O=vec4(uCol.rgb*uCol.a*vA,0.); }` };

  let P, tM, S = {};
  const rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, bytes = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
  function box(list) { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, list instanceof Float32Array ? list : new Float32Array(list), gl.STATIC_DRAW); for (const k of [0, 1]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, k * 16); gl.vertexAttribDivisor(k, 1); } gl.bindVertexArray(null); return { v, n: list.length / 8 }; }
  function path(list) { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); return { v, n: list.length / 4 }; }
  const tint = bv => { const t = Math.max(-.3, Math.min(1.9, bv)); return t < .4 ? mix3([.62, .74, 1.15], [1, .97, .95], (t + .3) / .7) : mix3([1, .97, .92], [1.15, .62, .32], (t - .4) / 1.5); };

  async function build() {
    /* Solar system: units of a million kilometres, centred on the Earth. Planets stand where they are on the chosen date. */
    const sun = SUN.map(v => v * AU / 1e9), PL = [['Mercury', .387, 252.25, 149472.67, [.8, .72, .66], .4], ['Venus', .723, 181.98, 58517.82, [1, .92, .75], 1.2], ['Mars', 1.524, 355.45, 19140.30, [1.1, .5, .28], .8], ['Jupiter', 5.203, 34.40, 3034.75, [1, .85, .68], 2.6], ['Saturn', 9.537, 49.94, 1222.49, [1, .88, .62], 2.2], ['Uranus', 19.19, 313.23, 428.48, [.6, .92, 1], 1.3], ['Neptune', 30.07, 304.88, 218.46, [.45, .62, 1.15], 1.3]], T0 = (2026 + 209 / 365 - 2000) / 100;
    const dots = []; const ring = (c, r, f) => { const o = []; for (let i = 0; i <= 720; i++) o.push(...f(i / 720 * 6.28319).map((v, k) => v * r + c[k]), 1); return path(o); }; S.orbits = [ring(sun, AU / 1e9, t => ecl(t))];
    for (const [, a, L, n, col, size] of PL) { const p = ecl((L + n * T0) * RAD).map((v, k) => v * a * AU / 1e9 + sun[k]); dots.push(...p, 0, ...col, size); S.orbits.push(ring(sun, a * AU / 1e9, t => ecl(t))); }
    S.planets = box(dots); S.sun = box([...sun, .696, 1, .93, .80, 1]); S.earth = box([0, 0, 0, 0, .5, .72, 1.1, 1.1]);
    const mo = ecl(lonS + 2.2, .06).map(v => v * .3844); S.moon = box([...mo, .00174 * .62, .62, .60, .57, 1]); S.moonRing = ring([0, 0, 0], .3844, t => ecl(t, .06 * Math.cos(t - lonS - 2.2)));
    /* Real stars, parsecs */
    { const p = new Uint16Array(bytes(SKY.stars.p).buffer), d = new Uint16Array(bytes(SKY.stars.d).buffer), m = bytes(SKY.stars.m), c = bytes(SKY.stars.c), o = new Float32Array((m.length + 1) * 8); o.set([0, 0, 0, 0, 1, .95, .85, 10 ** (-.4 * 4.83)]); for (let i = 0; i < m.length; i++) { const r = 10 ** (d[i] / 65535 * 5 - 1), v = radec(p[2 * i] / 65535 * 6.28319, Math.asin(p[2 * i + 1] / 65535 * 2 - 1)); o.set([v[0] * r, v[1] * r, v[2] * r, 0, ...tint(c[i] / 90 - .5), 10 ** (-.4 * (m[i] / 8 - 12))], (i + 1) * 8); } S.stars = box(o); }
    /* The Milky Way: a picture made from telescope surveys, turned into soft clouds of light with thickness. Kiloparsecs. */
    const im = new Image(); im.src = 'data:image/webp;base64,' + SKY.milkyway; await im.decode(); tM = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tM); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    { const px = g.getImageData(0, 0, cv.width, cv.height).data, r = rng(21), soft = [], knots = []; for (let t = 0; t < 900000 && (soft.length < 26000 * 8 || knots.length < 52000 * 8); t++) { const x = r() * cv.width | 0, y = r() * cv.height | 0, i = 4 * (y * cv.width + x), c = [px[i] / 255, px[i + 1] / 255, px[i + 2] / 255], l = (c[0] + c[1] + c[2]) / 3, X = (.5 - y / cv.height) * 38.8 + 8.2 + (r() - .5) * .06, Y = (.5 - x / cv.width) * 40 + (r() - .5) * .06, R = Math.hypot(X - 8.2, Y); if (R > 17 || r() > l * l * 2.2) continue; const warm = Math.exp(-R * R / 5), big = soft.length < 26000 * 8 && r() < .33, z = gauss(r) * (.10 + .55 * warm + (big ? .08 : 0)), p = [0, 1, 2].map(k => GX[k] * X + GY[k] * Y + GN[k] * z);
      if (big) soft.push(...p, .30 + .25 * r(), ...c.map(v => v * v * .9), .055); else if (knots.length < 52000 * 8) { const k = r() ** 6; knots.push(...p, .018 + .05 * k, ...c.map(v => .35 * v + .9 * v * v), .5 + 2 * k); } }
      S.soft = box(soft); S.knots = box(knots); }
    /* Real galaxies, megaparsecs: neighbours by hand, then the 2MASS Redshift Survey */
    { const near = [[10.68, 41.27, .77, .022, 3], [23.46, 30.66, .85, .009, .9], [80.9, -69.75, .05, .0045, .5], [13.2, -72.8, .062, .0025, .35], [148.9, 69.1, 3.6, .013, 2], [148.97, 69.68, 3.5, .006, 1], [201.4, -43, 3.7, .015, 2.4], [210.8, 54.3, 6.9, .025, 2.6], [202.5, 47.2, 8, .014, 2.2], [11.9, -25.3, 3.5, .012, 1.8], [204.3, -29.9, 4.6, .012, 1.8], [190, -11.6, 9.5, .014, 2.6], [56.7, 68.1, 3.3, .012, 1.6], [296.2, -14.8, .5, .0015, .15], [5.07, 59.3, .75, .0015, .15], [16.2, 2.1, .73, .001, .1], [38.8, 34.4, .14, .0008, .07], [15, -33.7, .086, .0007, .06], [40, -34.4, .147, .0009, .08], [152.1, 12.3, .25, .0008, .08], [10.1, 40.86, .78, .0015, .25], [9.24, 48.5, .68, .0016, .18]];
      const o = [0, 0, 0, .017, .8, .85, 1, 2.6]; for (const [a, d, r, s, l] of near) o.push(...radec(a * RAD, d * RAD).map(v => v * r), s, .92, .90, 1.0, l); S.near = box(o);
      const p = new Uint16Array(bytes(SKY.galaxies.p).buffer), d = new Uint16Array(bytes(SKY.galaxies.d).buffer), m = bytes(SKY.galaxies.m), q = new Float32Array(m.length * 8); let n = 0; for (let i = 0; i < m.length; i++) { const r = d[i] / 65535 * 400; if (r < 7.5) continue; const v = radec(p[2 * i] / 65535 * 6.28319, Math.asin(p[2 * i + 1] / 65535 * 2 - 1)), M = -(m[i] / 20 + 15), l = 10 ** (-.4 * (M + 24)), w = Math.min(1, Math.max(0, (-M - 22) / 4)); q.set([v[0] * r, v[1] * r, v[2] * r, .012 * l ** .4, ...mix3([.62, .78, 1.15], [1.1, .82, .56], w), Math.min(l, 6) ** .6], n++ * 8); } S.survey = box(q.subarray(0, n * 8)); }
    /* Beyond the survey: matter falling together from small ripples, worked out on a 64 x 64 x 64 grid. One block is 1,600 megaparsecs wide. */
    { const n = 64, r = rng(8), modes = []; while (modes.length < 120) { const k = [0, 0, 0].map(() => Math.round((r() * 2 - 1) * 13)), m = Math.hypot(...k); if (m < 4 || m > 13) continue; modes.push([...k, r() * 1024 | 0, 1.05 / m ** 1.35, m]); } const sn = Float32Array.from({ length: 1024 }, (_, i) => Math.sin(i / 1024 * 6.28319)), o = new Float32Array(n ** 3 * 8), sm = [];
      for (let i = 0, w = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++, w += 8) { let x = 0, y = 0, z = 0, e = 0; for (const [a, b, c, f, amp, m] of modes) { const s = sn[(((a * i + b * j + c * k) * 16 + f) % 1024 + 1024) % 1024] * amp, q = sn[(((a * i + b * j + c * k) * 16 + f + 256) % 1024 + 1024) % 1024]; x += s * a / m; y += s * b / m; z += s * c / m; e += q * amp * m; } const f = 1600 / n, u = 4.3, h = Math.max(0, Math.min(1, .5 + e * .055)); o[w] = (i + x * u + r()) * f - 800; o[w + 1] = (j + y * u + r()) * f - 800; o[w + 2] = (k + z * u + r()) * f - 800; o[w + 3] = 1.6; const c = mix3([.42, .55, 1.1], [1.15, .72, .48], h); o[w + 4] = c[0]; o[w + 5] = c[1]; o[w + 6] = c[2]; o[w + 7] = .35 + 1.3 * h; }
      S.web = box(o); const pick = new Float32Array(Math.ceil(n ** 3 / 7) * 8); for (let w = 0; w < pick.length; w += 8) { const i = r() * n ** 3 | 0; pick.set(o.subarray(i * 8, i * 8 + 8), w); } S.webFew = box(pick);
      const far = new Float32Array(150000 * 8); let c = [0, 0, 0], ax = [1, 0, 0]; for (let i = 0; i < 150000; i++) { if (i % 14 === 0) { do c = [0, 0, 0].map(() => r() * 2 - 1); while (Math.hypot(...c) > 1); ax = unit([gauss(r), gauss(r), gauss(r)]); } const t = (r() - .5) * .05, p = c.map((v, k) => v + ax[k] * t + gauss(r) * .0022), R = Math.min(1, Math.hypot(...p)); const col = mix3([.66, .76, 1.15], [1.15, .48, .30], R ** 1.6); far.set([...p, .002, ...col, .4 + r()], i * 8); } S.horizon = box(far); }
  }

  /* Where the camera stands. Each key: log10 distance, direction from home to the camera, which way is up. */
  const eclN = ecl(0, Math.PI / 2), sg = gal(47.37 * RAD, 6.32 * RAD), KEYS = [
    [8.7, ecl(lonS + .75, .42), eclN], [10.2, ecl(lonS + 1.5, .5), eclN], [11.6, ecl(lonS + 2.5, .75), eclN], [13.2, ecl(lonS + 2.9, .70), eclN], [16.6, gal(3.5, .35), GN], [18.6, gal(3.1, .55), GN], [20.2, gal(2.85, .62), GN], [21.3, gal(2.6, .80), GN], [22.6, gal(3.6, .52), GN], [24.2, unit(mix3(sg, gal(3.4, 0), .62)), sg], [25.4, unit(mix3(sg, gal(4.2, .2), .72)), sg], [27.4, unit(mix3(sg, gal(5.2, .3), .8)), sg]];
  function view(d, near) { // near: what the camera near the Earth would do, so the two join up
    const e = Math.log10(d); if (e <= 7.45) return null; const K = [[7.45, near.dir, near.up], ...KEYS]; let i = 1; while (i < K.length - 1 && e > K[i][0]) i++; const [a, da, ua] = K[i - 1], [b, db, ub] = K[i], k = ss(a, b, e), dir = unit(mix3(da, db, k)), z = dir.map(v => -v); let y = mix3(ua, ub, k); y = unit(y.map((v, j) => v - z[j] * dot(y, z))); return { dir, x: cross(z, y).map(v => v), y, z };
  }
  const between = (x, a, b, c, d) => ss(a, b, x) * (1 - ss(c, d, x));
  function draw(c, d, target, w, h, jx, jy) { // c: camera with dir, x, y, z. Light only ever adds up out here, so order does not matter.
    const e = Math.log10(d), eye = (p, unitM) => { gl.useProgram(p.p); gl.uniform3fv(p.u('uRo'), c.dir.map(v => v * d / unitM)); gl.uniform3fv(p.u('uX'), c.x); gl.uniform3fv(p.u('uY'), c.y); gl.uniform3fv(p.u('uZ'), c.z); gl.uniform1f(p.u('uTan'), TANF); gl.uniform2f(p.u('uRes'), w, h); gl.uniform2f(p.u('uJit'), jx, jy); };
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.f); gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST);
    { const p = P.sky; eye(p, PC * 1e3); gl.uniform3fv(p.u('uRoU'), c.dir.map(v => v * d / (14300 * MPC))); gl.uniform3fv(p.u('uGX'), GX); gl.uniform3fv(p.u('uGY'), GY); gl.uniform3fv(p.u('uGN'), GN); gl.uniform1f(p.u('uDisc'), between(e, 19.2, 20.6, 22.6, 23.4)); gl.uniform1f(p.u('uEdge'), ss(26.2, 27, e)); bind(0, gl.TEXTURE_2D, tM); gl.uniform1i(p.u('tM'), 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); const k = h / 950, p = P.dot;
    const go = (set, unitM, gain, o = {}) => { if (gain <= .001) return; eye(p, unitM); for (const [n, v] of Object.entries({ uGain: gain, uMin: (o.min || 1) * k, uMaxPx: (o.max || 400) * k, uShell: o.shell || 0, uIn: o.inner || 0, uFlux: o.flux || 0, uBig: o.big || 1, uSlab: o.slab || 0, uKind: o.kind || 0 })) gl.uniform1f(p.u(n), v); gl.bindVertexArray(set.v); for (const off of o.tiles || [[0, 0, 0]]) { gl.uniform3fv(p.u('uOff'), off); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, set.n); } };
    const lines = (set, unitM, col) => { if (col[3] <= .002) return; eye(P.line, unitM); gl.uniform4fv(P.line.u('uCol'), col); gl.bindVertexArray(set.v); gl.drawArrays(gl.LINE_STRIP, 0, set.n); };
    /* here to the planets */
    const du = d / 1e9; lines(S.moonRing, 1e9, [.4, .5, .9, 1.0 * between(e, 8.3, 8.8, 9.6, 10.3)]); S.orbits.forEach((o, i) => lines(o, 1e9, [.35, .48, .95, 1.1 * between(e, i > 3 ? 11.3 : 10.5, i > 3 ? 12.4 : 11.2, i > 3 ? 13.6 : 12.6, i > 3 ? 14.6 : 13.6)]));
    const solar = 1 - ss(15.4, 16.4, e); go(S.moon, 1e9, 1.2 * (1 - ss(9.7, 10.6, e)), { min: 1.1, big: 1 }); go(S.earth, 1e9, 2.4 * between(e, 9, 9.6, 12.4, 13.2), { min: 1.5 }); go(S.planets, 1e9, .9 * between(e, 9.5, 11, 13.6, 14.4), { min: 1.5, flux: 1 + du * du }); go(S.sun, 1e9, 4e4 * solar, { min: 1.5, flux: Math.max(1, du * du * 1e-3), max: 260 });
    /* stars */
    const dp = d / PC; go(S.stars, PC, 60 * (1 - ss(19.3, 20.3, e)) * (1 - .985 * ss(17.4, 19.3, e)), { min: .85, flux: 100 * (1 + (dp / 14) ** 2), max: 30 });
    /* the Milky Way, from inside and outside */
    const kpc = PC * 1e3, mw = 1 - ss(22.6, 23.3, e); go(S.soft, kpc, mw * (.026 + .20 * ss(20.4, 21.1, e)), { min: .8, max: 420 }); go(S.knots, kpc, mw * (.07 + .42 * ss(20.2, 21.1, e)), { min: .7, max: 60 });
    /* galaxies */
    const dm = d / MPC; go(S.near, MPC, 2.6 * between(e, 21, 22, 24.3, 25), { min: 1.5, kind: 1, big: 1.8, inner: mw > .3 ? .02 : 0, max: 200 }); go(S.survey, MPC, (9 - 8.4 * ss(23.6, 25.0, e)) * between(e, 21.8, 23.2, 25.5, 25.95), { min: .72, flux: 1.2 * (1 + dm * dm), max: 14, kind: 0 }); if (e < 24.4) go(S.survey, MPC, .8 * between(e, 22.5, 23.2, 24, 24.4), { min: 1.2, kind: 1, big: 1.8, max: 90 });
    const wv = between(e, 24.6, 25.4, 25.75, 26.05); go(S.web, MPC, .42 * wv, { min: .66, flux: 1 + dm * dm, shell: 800, inner: 130, slab: .09 * dm }); const tiles = [], far = ss(25.9, 26.1, e) > 0, N = far ? 3 : 1; for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) for (let m = -N; m <= N; m++) { const o = [i * 1600, j * 1600, m * 1600]; if (!far || Math.hypot(...o) < 5200 && Math.abs(o[0] * c.dir[0] + o[1] * c.dir[1] + o[2] * c.dir[2]) < 1150) tiles.push(o); } // far out, only the slice that can be seen
    go(S.webFew, MPC, 1.5 * (1 - .93 * ss(25.95, 26.3, e)) * between(e, 25.6, 25.95, 26.25, 26.6), { min: .75, flux: 1 + dm * dm, shell: far ? 4700 : 2350, inner: 640 - 510 * ss(25.75, 26.05, e), tiles, slab: .07 * dm });
    const du2 = d / (14300 * MPC); go(S.horizon, 14300 * MPC, (.75 - .58 * ss(26.5, 27.1, e)) * ss(25.95, 26.4, e), { min: .62, flux: .004 + du2 * du2 });
    gl.bindVertexArray(null); gl.disable(gl.BLEND);
  }
  const STOPS = [
    [1.3e27, 'The observable universe', 'A ball 93 billion light-years across, with us at the centre only because we are the ones looking. The glowing shell is the oldest light there is.'],
    [8e25, 'The cosmic web', 'Galaxies gather in threads and walls around huge empty gaps. This far out the pattern is computed, not mapped.'],
    [1.2e25, 'Mapped galaxies', 'Each dot in the middle is a real galaxy, about 43,000 of them. The empty wedge is where our own galaxy blocks the view.'],
    [7e23, 'Our neighbourhood', 'The nearest big crowd of galaxies is the Virgo Cluster, about 54 million light-years away.'],
    [3.2e22, 'The Local Group', 'The Milky Way and Andromeda, 2.5 million light-years apart, with dozens of small galaxies around them.'],
    [1.7e21, 'The Milky Way', 'Our galaxy, about 100,000 light-years across. Nobody has seen it from outside: this view is built from surveys made on the inside.'],
    [4e19, 'Our arm of the galaxy', 'The Sun is one of a few hundred billion stars, a bit more than halfway out from the centre.'],
    [6e17, 'Neighbouring stars', 'Real stars in their measured places. The closest is just over 4 light-years away.'],
    [2e15, 'Almost nothing', 'The Sun is just the brightest star from here. Its planets are far too small to see.'],
    [1.6e13, 'The solar system', 'Eight planets on nearly the same flat plane. Sunlight takes about 4 hours to reach Neptune, the outermost.'],
    [7e11, 'The inner planets', 'Mercury, Venus, Earth and Mars. Sunlight reaches Earth in about 8 minutes.'],
    [1.5e9, 'Earth and Moon', 'The Moon is about 30 Earths away. It is the furthest anyone has ever travelled.']];
  return { STOPS, build, view, draw, compile: () => P = { dot: program('dotF', 'dotV', GLSL), sky: program('sky', null, GLSL), line: program('lineF', 'lineV', GLSL) }, programs: () => Object.values(P) };
})();
