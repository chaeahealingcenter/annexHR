/* 아넥스HR교육원 — 모든 페이지 공통 스크립트
   헤더 메뉴 · 스크롤 진입 효과 · 빠른 연락 버튼 · 문의 폼(전송·자동 하이픈·복사) ·
   다른 페이지에서 고른 과정을 문의 폼으로 넘기기(URL 파라미터 + sessionStorage) · GA4(설정 시) */
(function(){
  "use strict";

  var CONTACT = "0507-1431-7305 · edu@annexhr.co.kr";
  var CART_KEY = "annex_cart";

  /* ── 설정 (assets/config.js) ── */
  var CFG = window.ANNEX_CONFIG || {};

  /* ── GA4: config.js 의 GA_ID 가 비어 있으면 아무것도 하지 않는다 ── */
  if(CFG.GA_ID){
    var g = document.createElement("script");
    g.async = true; g.src = "https://www.googletagmanager.com/gtag/js?id=" + CFG.GA_ID;
    document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", CFG.GA_ID);
  }
  function track(name, params){
    if(window.gtag) window.gtag("event", name, params || {});
  }

  /* ── 공통 유틸 ── */
  function flash(el){
    if(!el) return;
    el.classList.remove("chips--flash");
    void el.offsetWidth;
    el.classList.add("chips--flash");
  }
  function readCart(){
    try{ var v = sessionStorage.getItem(CART_KEY); return v ? JSON.parse(v) : []; }catch(e){ return []; }
  }
  function writeCart(list){
    try{ sessionStorage.setItem(CART_KEY, JSON.stringify(list)); }catch(e){}
    document.querySelectorAll("[data-cart-count]").forEach(function(el){ el.textContent = list.length ? "담은 과정 " + list.length + "개" : ""; });
  }
  window.ANNEX = { flash: flash, readCart: readCart, writeCart: writeCart, track: track };

  /* ── 헤더 모바일 메뉴 ── */
  var burger = document.getElementById("burger"), nav = document.getElementById("nav");
  if(burger && nav){
    burger.addEventListener("click", function(){
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.textContent = open ? "닫기" : "메뉴";
      document.body.style.overflow = open ? "hidden" : "";
    });
    nav.addEventListener("click", function(e){
      if(e.target.tagName === "A"){ nav.classList.remove("open"); burger.setAttribute("aria-expanded","false"); burger.textContent = "메뉴"; document.body.style.overflow = ""; }
    });
  }
  /* 현재 페이지 메뉴 강조 */
  (function(){
    var path = location.pathname.replace(/\.html$/, "").replace(/\/index$/, "/");
    document.querySelectorAll(".nav a[href]").forEach(function(a){
      var h = a.getAttribute("href").replace(/\.html$/, "");
      if(h !== "/" && path.indexOf(h) === 0) a.classList.add("is-cur");
    });
  })();

  /* ── 가이드 본문 마커 하이라이트 (형광펜 긋기) ──
     자간 맞춤이 문단 innerHTML을 다시 쓰면 mark 요소가 바뀌므로, mark가 아니라 그 문단(부모 블록)을 관찰해 문단에 hl-on을 붙인다 */
  (function(){
    var ps = []; document.querySelectorAll("mark.hl").forEach(function(m){ var p = m.parentElement; if(p && ps.indexOf(p) < 0) ps.push(p); });
    if(!ps.length) return;
    function on(p){ p.classList.add("hl-on"); }
    window.addEventListener("beforeprint", function(){ ps.forEach(on); });
    if(!("IntersectionObserver" in window)){ ps.forEach(on); return; }
    var mo = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ var el = e.target; setTimeout(function(){ on(el); }, 160); mo.unobserve(el); } }); }, {rootMargin:"0px 0px -15% 0px", threshold:0});
    ps.forEach(function(p){ mo.observe(p); });
  })();

  /* ── 본문 자간 맞춤 ──
     800px 미만 폭의 양쪽 정렬 문단: 어절을 끊지 않은 채 줄마다 글자 사이를 고르게 벌려 채운다(인쇄물의 글자 사이 맞춤).
     다음 어절이 거의 들어가면 자간을 조금 줄여 끌어올린다. 넓은 문단: 마지막 줄에 몇 글자만 남으면 자간을 조금 줄여 윗줄로. */
  (function(){
    var SEL = "main p,main li,main dd,.hero p,.lead,.sub,.why p,.faq p,.who__c,.step p,.guide p,.guide li,.guide blockquote p";
    var NARROW = 800, MAX = 0.12, MIN = -0.05, MOBILE = 640;
    var INL = {B:1,STRONG:1,A:1,EM:1,I:1,SMALL:1,SPAN:1};
    var els = Array.prototype.slice.call(document.querySelectorAll(SEL)); if(!els.length) return;
    var cv = document.createElement("canvas").getContext("2d"), fontCache;
    function fontOf(el){ var c = getComputedStyle(el); return c.fontStyle+" "+c.fontWeight+" "+c.fontSize+" "+c.fontFamily; }
    function width(el, text){ var k = el || "_"; var f = fontCache.get(k); if(!f){ f = fontOf(el || fontCache.get("root")); fontCache.set(k, f); } cv.font = f; return cv.measureText(text).width; }
    /* 문단을 어절 토큰으로. 토큰 = [{t:글자들, el:인라인 요소|null}] */
    function tokenize(el){
      var seq = [], ok = true;
      el.childNodes.forEach(function(n){
        if(n.nodeType === 3){ for(var i=0;i<n.nodeValue.length;i++) seq.push({c:n.nodeValue[i], el:null}); }
        else if(n.nodeType === 1 && INL[n.tagName] && !n.firstElementChild){ var t = n.textContent; for(var j=0;j<t.length;j++) seq.push({c:t[j], el:n}); }
        else if(n.nodeType === 1 && n.tagName === "BR"){ seq.push({br:true}); }
        else ok = false;
      });
      if(!ok) return null;
      var toks = [], cur = null, seg = null;
      seq.forEach(function(x){
        if(x.br){ toks.push({br:true}); cur = null; seg = null; return; }
        if(/\s/.test(x.c)){ cur = null; seg = null; return; }
        if(!cur){ cur = {segs:[], chars:0}; toks.push(cur); seg = null; }
        if(!seg || seg.el !== x.el){ seg = {t:"", el:x.el}; cur.segs.push(seg); }
        seg.t += x.c; cur.chars++;
      });
      return toks;
    }
    function esc(t){ return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
    function renderLine(toks, ls){
      var html = "", open = null;
      toks.forEach(function(tok, i){
        tok.segs.forEach(function(sg, j){
          var sp = (j === 0 && i > 0) ? " " : "";
          if(sg.el !== open){ if(open){ html += "</" + open.tagName.toLowerCase() + ">"; } if(sp){ html += sp; sp = ""; } open = sg.el;
            if(open){ var c = open.cloneNode(false); c.textContent = ""; var h = c.outerHTML; html += h.slice(0, h.lastIndexOf("</")); } }
          html += sp + esc(sg.t);
        });
      });
      if(open) html += "</" + open.tagName.toLowerCase() + ">";
      return '<span class="jl" style="letter-spacing:' + ls.toFixed(2) + 'px">' + html + "</span>";
    }
    function fit(el){
      if(el.hasAttribute("data-reveal")) return true; /* 어절 리빌 문단은 손대지 않음(innerHTML을 다시 쓰면 관찰 중이던 span이 떨어져 나감) */
      /* 다른 스크립트(ye-avail.js 등)가 나중에 내용을 채웠으면 그 내용을 원본으로 다시 잡는다.
         예전엔 첫 실행 때 빈 내용을 원본으로 기억해 두었다가, 모바일 주소창이 접히며 resize가 나면 비워 버렸다 */
      if(el.__orig === undefined || el.innerHTML !== el.__out) el.__orig = el.innerHTML;
      el.innerHTML = el.__orig; el.__out = el.innerHTML; el.classList.remove("jfit"); el.style.letterSpacing = "";
      if(window.innerWidth <= MOBILE) return false;
      var cs = getComputedStyle(el);
      if(cs.textAlign !== "justify" || (cs.display !== "block" && cs.display !== "list-item") || el.hasAttribute("data-reveal")) return false;
      var W = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if(!W || W >= NARROW) return false;
      var toks = tokenize(el); if(!toks || toks.length < 2) return false;
      fontCache = new Map(); fontCache.set("root", el);
      var fsz = parseFloat(cs.fontSize), sp = width(null, " "), tooWide = false;
      toks.forEach(function(tok){ if(tok.br) return; tok.w = 0; tok.segs.forEach(function(sg){ tok.w += width(sg.el, sg.t); }); if(tok.w > W) tooWide = true; });
      if(tooWide) return false;
      var lines = [], cur = null;
      toks.forEach(function(tok){
        if(tok.br){ if(cur){ cur.forced = true; lines.push(cur); cur = null; } return; }
        if(!cur){ cur = {toks:[tok], w:tok.w, chars:tok.chars}; return; }
        var add = sp + tok.w, chars = cur.chars + 1 + tok.chars;
        if(cur.w + add <= W){ cur.toks.push(tok); cur.w += add; cur.chars = chars; return; }
        if(cur.w + add + MIN * fsz * (chars - 1) <= W){ cur.toks.push(tok); cur.w += add; cur.chars = chars; lines.push(cur); cur = null; return; }
        lines.push(cur); cur = {toks:[tok], w:tok.w, chars:tok.chars};
      });
      if(cur) lines.push(cur);
      if(lines.length < 2 || !lines.some(function(l){ return !l.forced; })) return false;
      var html = lines.map(function(ln, i){
        var ls = 0;
        if((i < lines.length - 1 && !ln.forced) || ln.w > W){ ls = (W - ln.w) / Math.max(1, ln.chars - 1); ls = Math.max(MIN * fsz, Math.min(MAX * fsz, ls)); }
        return renderLine(ln.toks, ls);
      }).join("");
      el.innerHTML = html; el.__out = el.innerHTML; el.classList.add("jfit");
      return true;
    }
    /* 넓은 문단: 고아줄 보정 */
    function info(el){
      var r = document.createRange(); r.selectNodeContents(el);
      var rs = r.getClientRects(), rows = [];
      for(var i=0;i<rs.length;i++){ var q = rs[i]; if(q.width < 1) continue;
        var row = null; for(var j=0;j<rows.length;j++){ if(Math.abs(rows[j].b - q.bottom) < 3){ row = rows[j]; break; } }
        if(row){ row.l = Math.min(row.l, q.left); row.r = Math.max(row.r, q.right); } else rows.push({b:q.bottom, l:q.left, r:q.right}); }
      rows.sort(function(a,b){ return a.b - b.b; });
      return { n: rows.length, last: rows.length ? rows[rows.length-1].r - rows[rows.length-1].l : 0 };
    }
    function orphan(el){
      el.style.letterSpacing = "";
      var s = info(el); if(s.n < 2) return;
      var w = el.clientWidth; if(!w || s.last > w * 0.3) return;
      var steps = [-0.01, -0.02, -0.03];
      for(var i=0;i<steps.length;i++){ el.style.letterSpacing = steps[i] + "em"; if(info(el).n < s.n) return; }
      el.style.letterSpacing = "";
    }
    function run(){ els.forEach(function(el){ if(!fit(el)) orphan(el); }); }
    var t; function later(){ clearTimeout(t); t = setTimeout(run, 120); }
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(run); else run();
    window.addEventListener("resize", later);
    document.querySelectorAll("details").forEach(function(d){ d.addEventListener("toggle", later); });
  })();

  /* ── 섹션 스크롤 진입 · 태그라인 어절 리빌 ── */
  (function(){
    if(!("IntersectionObserver" in window)) return;
    var secs = document.querySelectorAll(".sec, .stats");
    secs.forEach(function(el){ el.classList.add("rv"); });
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, {rootMargin:"0px 0px -8% 0px"});
    secs.forEach(function(el){ io.observe(el); });
    document.querySelectorAll("[data-reveal]").forEach(function(p){
      p.innerHTML = p.innerHTML.split(/<br\s*\/?>/).map(function(line){
        return line.trim().split(/\s+/).map(function(w){ return '<span class="w">'+w+'</span>'; }).join(" ");
      }).join("<br>");
      var ws = p.querySelectorAll(".w");
      var wo = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ var el=e.target; setTimeout(function(){ el.classList.add("on"); }, 40*Array.prototype.indexOf.call(ws, el)); wo.unobserve(el); } }); }, {rootMargin:"0px 0px -30% 0px"});
      ws.forEach(function(w){ wo.observe(w); });
    });
  })();

  /* ── 빠른 연락 버튼: 첫 화면을 지나면 나타나고, 문의 폼이 보이면 숨는다 ── */
  (function(){
    var fab = document.getElementById("fab"), inq = document.getElementById("inquiry");
    if(!fab) return;
    var near = false, tick = false;
    function upd(){ tick = false; fab.classList.toggle("on", window.scrollY > 520 && !near); }
    if("IntersectionObserver" in window && inq){
      new IntersectionObserver(function(es){ near = es[0].isIntersecting; upd(); }, {rootMargin:"0px 0px -15% 0px"}).observe(inq);
    }
    window.addEventListener("scroll", function(){ if(!tick){ tick = true; requestAnimationFrame(upd); } }, {passive:true});
    upd();
  })();

  /* ── 전화·톡톡·소개서 클릭 추적 ── */
  document.querySelectorAll('a[href^="tel:"]').forEach(function(a){ a.addEventListener("click", function(){ track("tel_click", {page: location.pathname}); }); });
  document.querySelectorAll('a[href*="talk.naver.com"]').forEach(function(a){ a.addEventListener("click", function(){ track("talk_click", {page: location.pathname}); }); });
  document.querySelectorAll('a[href$=".pdf"]').forEach(function(a){ a.addEventListener("click", function(){ track("brochure_download", {page: location.pathname}); }); });

  /* ── 연도 · 시즌 문구 (손으로 안 바꿔도 날짜에 따라 바뀐다) ── */
  var now = new Date(), Y = now.getFullYear(), M = now.getMonth() + 1, Qn = Math.ceil(M / 3);
  var yr = document.getElementById("yr");
  if(yr) yr.textContent = Y;
  document.querySelectorAll("[data-season]").forEach(function(el){
    var nq = Qn === 4 ? 1 : Qn + 1, ny = Qn === 4 ? Y + 1 : Y;
    /* 분기 마지막 달(3·6·9·12월)에는 이번 분기를 빼고 다음 분기만 */
    el.textContent = M % 3 === 0 ? ny + " " + nq + "분기 일정 접수 중" : Y + " " + Qn + "분기 · " + ny + " " + nq + "분기 일정 접수 중";
  });
  document.querySelectorAll("[data-season-ye]").forEach(function(el){
    el.textContent = M >= 9 ? Y + " 송년회 · " + (Y + 1) + " 신년회 일정 접수 중"
                   : M <= 3 ? Y + " 신년회 · 시무식 · 상반기 워크숍 접수 중"
                   : Y + " 송년회 일정 미리 접수 중";
  });

  /* ═══ 문의 폼이 있는 페이지에서만 ═══ */
  var form = document.getElementById("inqForm");
  if(!form) return;

  var fmtRadios  = Array.prototype.slice.call(form.querySelectorAll('input[name="관심포맷"]'));
  var packRadios = Array.prototype.slice.call(form.querySelectorAll('input[name="희망패키지"]'));
  var courseInput = document.getElementById("course");

  /* :has() 미지원 브라우저에서도 선택 칩이 보이도록 하는 폴백 */
  function paint(radios){
    radios.forEach(function(r){
      var chip = r.closest ? r.closest(".chip") : null;
      if(chip) chip.classList.toggle("is-on", r.checked);
    });
  }
  function paintChips(){ paint(fmtRadios); paint(packRadios); }
  fmtRadios.concat(packRadios).forEach(function(r){ r.addEventListener("change", paintChips); });
  paintChips();

  function choose(radios, value, groupId){
    var hit = false;
    radios.forEach(function(r){ var on = (r.value === value); if(on) hit = true; r.checked = on; });
    if(!hit) return;
    paintChips();
    flash(document.getElementById(groupId));
  }
  /* 같은 페이지 안의 "이 프로그램 문의" · "○○로 문의" */
  document.querySelectorAll("[data-fmt]").forEach(function(a){ a.addEventListener("click", function(){ choose(fmtRadios, a.dataset.fmt, "fmtChips"); }); });
  document.querySelectorAll("[data-pack]").forEach(function(a){ a.addEventListener("click", function(){ choose(packRadios, a.dataset.pack, "packChips"); }); });

  /* 다른 페이지에서 넘어온 선택: /contact?fmt=…&pack=…&course=…&people=…&time=…&memo=… */
  (function(){
    var q = {};
    location.search.replace(/^\?/, "").split("&").forEach(function(kv){
      if(!kv) return; var p = kv.split("="); q[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || "").replace(/\+/g, " "));
    });
    if(q.fmt) choose(fmtRadios, q.fmt, "fmtChips");
    if(q.pack){ packRadios.forEach(function(r){ r.checked = r.value.indexOf(q.pack) === 0; }); paintChips(); }
    var sel = {people:"people", time:"time", area:"area"};
    Object.keys(sel).forEach(function(k){
      if(!q[k]) return;
      var s = document.getElementById(sel[k]); if(!s) return;
      Array.prototype.forEach.call(s.options, function(o){ if(o.text === q[k]) s.value = o.value || o.text; });
    });
    var cart = readCart();
    if(q.course && cart.indexOf(q.course) === -1) cart.push(q.course);
    if(courseInput && cart.length){ courseInput.value = cart.join(" + "); flash(courseInput.closest(".f")); }
    writeCart(cart);
    var memoEl = document.getElementById("memo");
    if(q.memo && memoEl && !memoEl.value.trim()){ memoEl.value = q.memo; flash(memoEl.closest(".f")); }
    if(q.fmt || q.course || q.pack || q.people || q.area || q.memo || location.hash === "#inquiry"){
      var sec = document.getElementById("inquiry");
      if(sec) setTimeout(function(){
        /* 즉시 이동 (CSS smooth 는 잠시 끈다) — 헤더 높이만큼 위를 남긴다 */
        var root = document.documentElement, prev = root.style.scrollBehavior;
        root.style.scrollBehavior = "auto";
        window.scrollTo(0, sec.getBoundingClientRect().top + window.scrollY - 72);
        root.style.scrollBehavior = prev;
      }, 120);
    }
  })();

  var courseClear = document.getElementById("courseClear");
  if(courseClear) courseClear.addEventListener("click", function(){ if(courseInput){ courseInput.value = ""; courseInput.focus(); } writeCart([]); });
  if(courseInput) courseInput.addEventListener("input", function(){
    writeCart(courseInput.value.split(/\s*\+\s*/).map(function(x){ return x.trim(); }).filter(Boolean));
  });

  /* 유입 페이지 (GA4 가 없어도 문의 시트에서 어느 페이지에서 왔는지 보인다) */
  var src = form.querySelector('input[name="유입페이지"]');
  if(src){
    var ref = "";
    try{ ref = document.referrer && document.referrer.indexOf(location.host) !== -1 ? new URL(document.referrer).pathname : (document.referrer || "직접 방문"); }catch(e){}
    src.value = location.pathname + location.search + (ref ? " ← " + ref : "");
  }

  /* ── 작성 내용 복사 — 톡톡으로 보낼 때도 폼 항목은 그대로 받는다 ── */
  var copyBtn = document.getElementById("copyInq"), copyMsg = document.getElementById("copyMsg");
  function fieldText(name){
    var els = form.querySelectorAll('[name="'+name+'"]');
    if(!els.length) return "";
    if(els[0].type === "radio"){ var on = form.querySelector('[name="'+name+'"]:checked'); return on ? on.value : ""; }
    return (els[0].value || "").trim();
  }
  function joinDates(f){
    var out = [], hid = f.querySelector('input[name="희망일정"][type="hidden"]');
    ["1순위","2순위","3순위"].forEach(function(k){ var el = f.querySelector('[name="희망일정'+k+'"]'), t = f.querySelector('[name="희망시각'+k+'"]'); if(el && el.value) out.push(k+" "+el.value+(t && t.value ? " "+t.value : "")); });
    if(hid) hid.value = out.join(" · ");
  }
  function buildInquiry(){
    joinDates(form);
    var rows = [["기관·기업명","기관·기업명"],["담당자명","담당자명"],["연락처","연락처"],["이메일","이메일"],
                ["희망 일정","희망일정"],["진행 지역","진행지역"],["예상 인원","예상인원"],["희망 시간","희망시간"],
                ["관심 포맷","관심포맷"],["관심 과정","관심과정"],["희망 패키지","희망패키지"],["예상 예산","예상예산"],["기타 요청","기타요청"]];
    var out = ["[아넥스HR교육원 교육 문의]"];
    rows.forEach(function(r){ var v = fieldText(r[1]); if(v) out.push(r[0]+": "+v); });
    return out.join("\n");
  }
  function showCopy(kind, text){ if(!copyMsg) return; copyMsg.hidden = false; copyMsg.className = "cap formmsg formmsg--" + kind; copyMsg.textContent = text; }
  if(copyBtn) copyBtn.addEventListener("click", function(){
    var org = document.getElementById("org");
    if(org && !org.value.trim()){
      org.focus(); flash(org.closest(".f"));
      showCopy("err", "기관·기업명을 먼저 적어 주세요.");
      return;
    }
    var text = buildInquiry();
    function done(){ showCopy("ok", "복사했습니다. 톡톡을 열어 붙여 넣어 주세요."); }
    function fallback(){
      var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly","");
      ta.style.position = "fixed"; ta.style.left = "-9999px"; document.body.appendChild(ta); ta.select();
      try{ document.execCommand("copy"); done(); }catch(e){ showCopy("err", "자동 복사가 막혀 있습니다. 폼 내용을 직접 복사해 주세요."); }
      document.body.removeChild(ta);
    }
    if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done, fallback); } else fallback();
  });

  /* ── 연락처 자동 하이픈 ── */
  var tel = document.getElementById("tel");
  if(tel) tel.addEventListener("input", function(){
    var v = tel.value.replace(/\D/g,"");
    var safe = /^050\d/.test(v);          // 0507 같은 안심번호는 앞 4자리, 최대 12자리
    v = v.slice(0, safe ? 12 : 11);
    var head = safe ? 4 : v.indexOf("02") === 0 ? 2 : 3;
    if(v.length <= head){ tel.value = v; return; }
    var rest = v.slice(head);
    tel.value = rest.length > 4 ? v.slice(0, head) + "-" + rest.slice(0, rest.length - 4) + "-" + rest.slice(-4) : v.slice(0, head) + "-" + rest;
  });

  /* ── 문의 폼 제출 ──
     기본 동작(action/method)은 그대로 두어 JS가 죽어도 폼은 살아 있고,
     fetch 를 쓸 수 있으면 페이지 이탈 없이 그 자리에서 결과를 보여준다. */
  var msgEl = document.getElementById("inqMsg");
  var submitBtn = document.getElementById("inqSubmit");
  function showMsg(kind, text){
    if(!msgEl) return;
    msgEl.className = "formmsg formmsg--" + kind;
    msgEl.textContent = text;
    msgEl.hidden = false;
  }
  if(window.fetch){
    form.addEventListener("submit", function(e){
      e.preventDefault();
      if(submitBtn){ submitBtn.disabled = true; submitBtn.textContent = "보내는 중…"; }
      if(msgEl) msgEl.hidden = true;
      /* Apps Script 웹앱은 302 리다이렉트를 거치므로 커스텀 헤더 없이 urlencoded 로, no-cors 로 보낸다. */
      joinDates(form);
      var body = new URLSearchParams();
      new FormData(form).forEach(function(v, k){ body.append(k, v); });
      fetch(form.action, { method:"POST", mode:"no-cors", body:body })
        .then(function(){
          form.reset(); paintChips(); writeCart([]);
          track("generate_lead", {page: location.pathname});
          showMsg("ok", "문의가 접수되었습니다. 영업일 기준 2일 이내에 담당자가 연락드리겠습니다.");
        })
        .catch(function(){
          showMsg("err", "전송에 실패했습니다. 잠시 후 다시 시도하시거나 " + CONTACT + " 로 연락 주세요.");
        })
        .then(function(){
          if(submitBtn){ submitBtn.disabled = false; submitBtn.textContent = "교육 문의 보내기"; }
        });
    });
  }
})();
