/* 메인 첫 화면 배경: 움직이는 메시 그라디언트(상단 글로우) + 커서 반응
   - 위쪽 그린·블루 빛 네 덩어리가 10~15초 주기로 자리를 옮기고, 서로 색이 바뀐다(그린↔블루).
   - 아래로 갈수록 바탕 남색으로 어두워진다.
   - 마우스: 빛 덩어리가 커서 쪽으로 살짝 끌려오고, 오른쪽 덩어리는 커서를 따라 움직이며 가로 위치에 따라 그린↔블루로 바뀐다.
   - 커서: data-cursor="ripple"(누르거나 움직이면 물결) / "bubble"(비눗방울 렌즈가 따라다님) / "none"
     굴절은 배경에만 들어가고 글자는 그대로 또렷하다.
   ?t=초 를 붙이면 그 순간에서 멈춘다(캡처용). */
(function () {
  var cv = document.getElementById('heroMotion'); if (!cv) return;
  var hero = cv.parentNode, hdr = document.querySelector('.hdr');
  if (hdr) {
    var solid = function () { hdr.classList.toggle('solid', window.scrollY > 8); };
    window.addEventListener('scroll', solid, { passive: true }); solid();
  }
  var gl = cv.getContext('webgl', { antialias: false, preserveDrawingBuffer: true });
  if (!gl) { hero.classList.add('mesh-fallback'); return; }
  var NR = 10;
  var FS = [
    'precision highp float;uniform vec2 u;uniform float t;uniform float m;uniform float mode;uniform vec3 P;uniform vec4 R[' + NR + '];',
    'float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',
    'float blob(vec2 q,vec2 c,float r){vec2 d=(q-c)/vec2(r*1.5,r);return exp(-dot(d,d));}',
    'float sw(float x){return smoothstep(.15,.85,.5+.5*sin(x));}',
    // 메시: 위치 q에서의 색(rgb)과 세기(a)
    'vec4 mesh(vec2 q){',
    ' float k=mix(1.,1.9,m);',
    ' float w1=6.2832/10.,w2=6.2832/12.5,w3=6.2832/15.,w4=6.2832/11.;',
    ' vec2 c1=vec2(.22+.24*sin(t*w1),      .00+.10*sin(t*w1*.7+1.));',
    ' vec2 c2=vec2(.62+.26*sin(t*w2+2.1),  .03+.11*cos(t*w2));',
    ' vec2 c3=vec2(.90+.16*sin(t*w3+4.2),  .06+.10*sin(t*w3+.6));',
    ' vec2 c4=vec2(.42+.30*cos(t*w4+.8),   .12+.09*cos(t*w4*.8+2.));',
    // 마우스: 빛 덩어리가 커서 쪽으로 살짝 끌려온다(P.z=마우스가 첫 화면 위에 있는 정도)
    ' vec2 pf=(P.xy-vec2(.5,.15))*P.z;',
    ' c1+=pf*.05;c2+=pf*.07;c3+=pf*.06;c4+=pf*.05;',
    // 오른쪽 덩어리: 늘 은은하게 있고, 마우스를 따라 움직이며 커서 가로 위치에 따라 그린↔블루가 바뀐다
    ' vec2 c5=vec2(.84,.21)+pf*vec2(.16,.18)+vec2(.03*sin(t*.5),.02*cos(t*.43));',
    ' float b1=blob(q,c1,.19*k),b2=blob(q,c2,.21*k),b3=blob(q,c3,.16*k),b4=blob(q,c4,.14*k),b5=blob(q,c5,.17*k)*(.5+.5*P.z);',
    ' vec3 G=vec3(.12,.90,.46),B=vec3(.20,.48,1.),T=vec3(.06,.84,.62),I=vec3(.34,.42,1.);',
    // 덩어리마다 그린↔블루가 천천히 바뀐다
    ' vec3 k1=mix(G,B,sw(t*w1*.8)),k2=mix(B,G,sw(t*w2*.8+1.3)),k3=mix(T,I,sw(t*w3+2.)),k4=mix(I,G,sw(t*w4*.9+4.));',
    ' vec3 k5=mix(mix(T,B,sw(t*.5)),mix(G,B,smoothstep(.25,.95,P.x)),P.z);',
    ' float s=b1+b2+b3+b4+b5;',
    ' vec3 col=(k1*b1+k2*b2+k3*b3+k4*b4+k5*b5)/max(s,1e-4);',
    ' return vec4(col,(1.-exp(-s*1.6))*.47);}',
    'void main(){',
    ' vec2 p=gl_FragCoord.xy/u;float yt=1.-p.y;float px=1./u.x;',
    ' vec2 q=vec2(p.x,yt*u.y/u.x);',
    ' vec2 sq=q;float ring=0.,rim=0.,inl=0.,spec=0.;vec3 irid=vec3(0.);',
    // 물결: 누른 자리에서 원이 퍼지며 배경을 굴절시킨다
    ' if(mode>.5&&mode<1.5){vec2 disp=vec2(0.);',
    '  for(int i=0;i<' + NR + ';i++){vec4 r=R[i];float age=t-r.z;if(r.z<0.||age<0.||age>3.2)continue;',
    '   vec2 dv=q-r.xy;float d=length(dv);float x=d-age*.2;',
    '   float env=exp(-x*x/.003)*exp(-age*.95)*r.w;float wv=sin(x*80.)*env;',
    '   disp+=dv/max(d,1e-4)*wv*.022;ring+=wv;}',
    '  sq+=disp;}',
    // 비눗방울: 커서를 따라다니는 렌즈. 안쪽은 확대, 가장자리는 무지개 막
    ' if(mode>1.5&&P.z>.001){float br=mix(.058,.12,m)*(.6+.4*P.z);vec2 dv=q-P.xy;float d=length(dv);',
    '  inl=smoothstep(br,br-2.*px,d);',
    '  sq=mix(q,P.xy+dv*(.55+.45*pow(clamp(d/br,0.,1.),2.)),inl);',
    '  float e=d/br;rim=smoothstep(.80,.985,e)*(1.-smoothstep(.985,1.02,e))*P.z;',
    '  float ang=atan(dv.y,dv.x);',
    '  irid=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+e*1.4+ang*.16+t*.12));',
    '  vec2 hp=dv+vec2(br*.36,br*.38);spec=exp(-dot(hp,hp)/(br*br*.05))*inl*P.z;}',
    ' vec4 g=mesh(sq);',
    ' float a=g.a*pow(1.-smoothstep(0.,mix(.66,.56,m),yt),1.5);',
    ' vec3 top=vec3(.078,.118,.204),bot=vec3(.051,.082,.149);',
    ' vec3 c=mix(top,bot,smoothstep(0.,1.,yt))+g.rgb*a;',
    ' c+=vec3(.72,.86,1.)*ring*.13;',
    ' c=mix(c,c*1.08+.025,inl*P.z);',
    ' c+=irid*rim*.55+vec3(1.)*spec*.55;',
    ' c+=(h(gl_FragCoord.xy+fract(t*.37)*91.)-.5)/255.*2.;',
    ' gl_FragColor=vec4(c,1.);}'
  ].join('\n');
  function sh(ty, src) { var s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; }
  var pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  var L = {}; ['u', 't', 'm', 'mode', 'P', 'R'].forEach(function (n) { L[n] = gl.getUniformLocation(pr, n); });

  var still = matchMedia('(prefers-reduced-motion:reduce)').matches, fixed = /[?&]t=([\d.]+)/.exec(location.search);
  var MODES = { none: 0, ripple: 1, bubble: 2 };
  var mode = MODES[hero.getAttribute('data-cursor')] || 0; if (still) mode = 0;
  var W = 1, H = 1, now = 0;
  var rip = new Float32Array(NR * 4); for (var i = 0; i < NR; i++) rip[i * 4 + 2] = -1;
  var ri = 0, last = null, lastT = -9;
  var ptr = { x: .5, y: .1, tx: .5, ty: .1, z: 0, tz: 0 };

  function layout() {
    var b = hero.getBoundingClientRect(), k = Math.min(window.devicePixelRatio || 1, 1.25);
    W = b.width; H = b.height;
    cv.width = Math.max(1, Math.round(W * k)); cv.height = Math.max(1, Math.round(H * k));
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(L.u, cv.width, cv.height);
    gl.uniform1f(L.m, window.innerWidth > 900 ? 0 : 1);
  }
  function toQ(e) { var b = hero.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.width]; }
  function addRipple(x, y, s) { rip[ri * 4] = x; rip[ri * 4 + 1] = y; rip[ri * 4 + 2] = now; rip[ri * 4 + 3] = s; ri = (ri + 1) % NR; }
  function draw(t) {
    now = t;
    ptr.x += (ptr.tx - ptr.x) * .11; ptr.y += (ptr.ty - ptr.y) * .11; ptr.z += (ptr.tz - ptr.z) * .08;
    gl.uniform1f(L.t, t); gl.uniform1f(L.mode, mode); gl.uniform3f(L.P, ptr.x, ptr.y, ptr.z); gl.uniform4fv(L.R, rip);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // 커서 반응
  hero.addEventListener('pointermove', function (e) {
    var q = toQ(e); ptr.tx = q[0]; ptr.ty = q[1];
    if (e.pointerType === 'mouse') ptr.tz = 1;
    if (mode === 1 && e.pointerType === 'mouse') {
      var d = last ? Math.hypot(q[0] - last[0], q[1] - last[1]) : 1;
      if (d > .07 && now - lastT > .28) { addRipple(q[0], q[1], .55); last = q; lastT = now; }
    }
  });
  hero.addEventListener('pointerdown', function (e) { if (mode === 1) { var q = toQ(e); addRipple(q[0], q[1], 1); last = q; lastT = now; } });
  hero.addEventListener('pointerleave', function () { ptr.tz = 0; });

  var t0 = null, base = 0, raf = 0, vis = true;
  function redraw() { layout(); draw(fixed ? +fixed[1] : base); }
  window.__motion = {
    draw: draw, ripple: function (x, y, s) { addRipple(x, y, s || 1); },
    bubble: function (x, y) { ptr.x = ptr.tx = x; ptr.y = ptr.ty = y; ptr.z = ptr.tz = 1; },
    setMode: function (k) { mode = MODES[k] || 0; }
  };
  redraw(); window.addEventListener('resize', redraw); if (window.ResizeObserver) new ResizeObserver(redraw).observe(hero);
  if (fixed || still) return;
  function loop(n) { if (t0 === null) t0 = n; draw(base + (n - t0) / 1000); raf = requestAnimationFrame(loop); }
  function run() {
    var go = vis && !document.hidden;
    if (go && !raf) { t0 = null; raf = requestAnimationFrame(loop); }
    if (!go && raf) { cancelAnimationFrame(raf); raf = 0; if (t0 !== null) base += (performance.now() - t0) / 1000; }
  }
  document.addEventListener('visibilitychange', run);
  if (window.IntersectionObserver) new IntersectionObserver(function (x) { vis = x[0].isIntersecting; run(); }).observe(hero);
  run();
})();
