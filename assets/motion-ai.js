/* AI 페이지 마이크로 모션
   1) 토큰 스트림: 실습 예시 답변이 단어 조각 단위로 흘러나온다.
   2) 코드 변경 빔: 빛이 줄을 훑고 지나가면 바뀐 줄이 빨강(삭제)·초록(추가)으로 표시된다.
   화면에 보일 때만 움직이고, 동작 줄이기 설정이면 완성된 상태로 멈춰 둔다. */
(function () {
  var still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function whenSeen(el, on, off) {
    if (!window.IntersectionObserver) { on(); return; }
    new IntersectionObserver(function (x) { x[0].isIntersecting ? on() : off(); }, { threshold: .35 }).observe(el);
  }
  // 1) 토큰 스트림
  document.querySelectorAll('.tstream').forEach(function (box) {
    var out = box.querySelector('.tstream__out'), text = box.querySelector('.tstream__full').textContent;
    if (still) { out.textContent = text; return; }
    var toks = [], i = 0;
    while (i < text.length) { var n = text[i] === '\n' ? 1 : 1 + Math.floor(Math.random() * 3); toks.push(text.slice(i, i + n)); i += n; }
    var timer = 0, pos = 0, live = false, caret = document.createElement('span'); caret.className = 'tstream__caret';
    function step() {
      if (!live) return;
      if (pos < toks.length) {
        caret.remove(); out.appendChild(document.createTextNode(toks[pos++])); out.appendChild(caret);
        var t = toks[pos - 1]; timer = setTimeout(step, /[.\n]/.test(t) ? 260 : 34 + Math.random() * 46);
      } else timer = setTimeout(function () { out.textContent = ''; pos = 0; step(); }, 5200);
    }
    whenSeen(box, function () { if (!live) { live = true; step(); } }, function () { live = false; clearTimeout(timer); });
  });
  // 2) 코드 변경 빔
  document.querySelectorAll('.diff').forEach(function (d) {
    var body = d.querySelector('.diff__body'), lines = d.querySelectorAll('.dl'), beam = d.querySelector('.diff__beam');
    var SWEEP = 2600;
    lines.forEach(function (l) { l.style.transitionDelay = (l.offsetTop / Math.max(1, body.offsetHeight) * SWEEP) + 'ms'; });
    if (still) { d.classList.add('run', 'done'); return; }
    var timer = 0, live = false;
    function cycle() {
      if (!live) return;
      d.classList.remove('run', 'done'); void d.offsetWidth; d.classList.add('run');
      timer = setTimeout(function () { d.classList.add('done');
        timer = setTimeout(function () { d.classList.remove('run');
          timer = setTimeout(cycle, 1100); }, 4200); }, SWEEP + 300);
    }
    whenSeen(d, function () { if (!live) { live = true; cycle(); } }, function () { live = false; clearTimeout(timer); });
  });
  // 3) 광학 루페: 서류 견본 이미지 위에서만, 돋보기 원이 마우스를 따라다니며 그 부분을 확대한다
  if (still || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  var imgs = document.querySelectorAll('.docs img'); if (!imgs.length) return;
  var S = 2.4, D = 180, R = D / 2;
  var lp = document.createElement('div'); lp.className = 'loupe'; lp.setAttribute('aria-hidden', 'true');
  document.body.appendChild(lp);
  var cur = null, px = 0, py = 0, raf2 = 0;
  function place() {
    raf2 = 0; if (!cur) return;
    var b = cur.getBoundingClientRect();
    if (px < b.left || px > b.right || py < b.top || py > b.bottom) { lp.classList.remove('on'); cur = null; return; }
    var w = b.width * S, h = b.height * S;
    lp.style.backgroundImage = 'url("' + (cur.currentSrc || cur.src) + '")';
    lp.style.backgroundSize = w + 'px ' + h + 'px';
    lp.style.backgroundPosition = (R - (px - b.left) * S) + 'px ' + (R - (py - b.top) * S) + 'px';
    lp.style.transform = 'translate(' + (px - R) + 'px,' + (py - R) + 'px)';
    lp.classList.add('on');
  }
  imgs.forEach(function (im) {
    im.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { cur = im; } });
    im.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; cur = im; px = e.clientX; py = e.clientY; if (!raf2) raf2 = requestAnimationFrame(place); });
    im.addEventListener('pointerleave', function () { lp.classList.remove('on'); cur = null; });
  });
  window.addEventListener('scroll', function () { if (cur && !raf2) raf2 = requestAnimationFrame(place); }, { passive: true });
})();