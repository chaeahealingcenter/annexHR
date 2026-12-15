/* 송년회·신년회 첫 화면: 작은 눈송이와 펄 반짝임 (메시 배경 위, 글자 아래)
   - 2027년 3월 1일(한국 시간)부터는 저절로 꺼진다. ?snow=1 이면 날짜와 관계없이 켠다.
   - 동작 줄이기 설정, 화면 밖, 탭 숨김이면 멈춘다. */
(function () {
  var cv = document.getElementById('heroSnow'); if (!cv) return;
  var force = /[?&]snow=1/.test(location.search);
  if (!force && Date.now() >= Date.parse('2027-03-01T00:00:00+09:00')) { cv.remove(); return; }
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { cv.remove(); return; }
  var hero = cv.parentNode, cx = cv.getContext('2d'), W = 1, H = 1, k = 1, flakes = [], pearls = [];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function flake(top) { return { x: rnd(0, W), y: top ? rnd(-H, 0) : rnd(0, H), r: rnd(.7, 2.1), vy: rnd(9, 22), ph: rnd(0, 6.28), sw: rnd(6, 16), a: rnd(.35, .8) }; }
  function pearl() { return { x: rnd(.04, .96) * W, y: rnd(.06, .7) * H, r: rnd(1.4, 2.6), t: 0, life: rnd(3.2, 5.8), h: rnd(160, 320), d: rnd(0, 2.5) }; }
  function layout() {
    var b = hero.getBoundingClientRect(); k = Math.min(window.devicePixelRatio || 1, 1.5);
    W = b.width; H = b.height; cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    var n = Math.round(Math.min(46, W * H / 22000)); flakes = []; for (var i = 0; i < n; i++) flakes.push(flake(false));
    var m = W > 900 ? 7 : 4; pearls = []; for (var j = 0; j < m; j++) pearls.push(pearl());
  }
  var last = 0, t = 0;
  function frame(now) {
    var dt = Math.min(.05, (now - (last || now)) / 1000); last = now; t += dt;
    cx.setTransform(k, 0, 0, k, 0, 0); cx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i]; f.y += f.vy * dt; f.ph += dt * .8;
      if (f.y > H + 4) { flakes[i] = flake(true); flakes[i].y = -4; continue; }
      var x = f.x + Math.sin(f.ph) * f.sw * .3;
      cx.beginPath(); cx.arc(x, f.y, f.r, 0, 6.2832); cx.fillStyle = 'rgba(255,255,255,' + f.a + ')'; cx.fill();
    }
    for (var j = 0; j < pearls.length; j++) {
      var p = pearls[j]; if (p.d > 0) { p.d -= dt; continue; }
      p.t += dt; var u = p.t / p.life; if (u >= 1) { pearls[j] = pearl(); continue; }
      var a = Math.sin(u * Math.PI); a *= a; var h = (p.h + p.t * 40) % 360, R = p.r * (5 + 3 * a);
      var g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
      g.addColorStop(0, 'hsla(' + h + ',80%,92%,' + (.85 * a) + ')');
      g.addColorStop(.35, 'hsla(' + ((h + 60) % 360) + ',70%,80%,' + (.28 * a) + ')');
      g.addColorStop(1, 'hsla(' + ((h + 120) % 360) + ',70%,75%,0)');
      cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, R, 0, 6.2832); cx.fill();
      cx.strokeStyle = 'rgba(255,255,255,' + (.55 * a) + ')'; cx.lineWidth = .8;
      cx.beginPath(); cx.moveTo(p.x - R * .9, p.y); cx.lineTo(p.x + R * .9, p.y); cx.moveTo(p.x, p.y - R * .9); cx.lineTo(p.x, p.y + R * .9); cx.stroke();
    }
    raf = requestAnimationFrame(frame);
  }
  var raf = 0, vis = true;
  function run() { var go = vis && !document.hidden; if (go && !raf) { last = 0; raf = requestAnimationFrame(frame); } if (!go && raf) { cancelAnimationFrame(raf); raf = 0; } }
  layout(); window.addEventListener('resize', layout);
  document.addEventListener('visibilitychange', run);
  if (window.IntersectionObserver) new IntersectionObserver(function (x) { vis = x[0].isIntersecting; run(); }).observe(hero);
  run();
})();
