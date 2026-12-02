/* 아넥스HR교육원 — 프로그램 상세 페이지 전용
   과정 칩을 누르면 설명 카드가 펼쳐지고, 커리큘럼·기대 효과·견적표·현장 사진이 그 과정 것으로 바뀐다.
   제작물 사진 "＋ 담기"와 "이 과정 담아 문의하기"는 sessionStorage 에 담아 /contact 로 넘긴다.
   데이터는 assets/program-data.js 에 있다. */
(function(){
  "use strict";
  var D = window.ANNEX_DATA; if(!D) return;
  var A = window.ANNEX || {};
  var flash = A.flash || function(){};
  var panel = document.querySelector(".panel[data-key]"); if(!panel) return;
  var key = panel.dataset.key, fmtName = panel.dataset.fmt || "";

  var COURSES = D.COURSES, CURR = D.CURR, EFF = D.EFF, PRICE = D.PRICE, PH_CAP = D.PH_CAP, PHOTOS = D.PHOTOS;

  function contactUrl(course){
    var u = "/contact?fmt=" + encodeURIComponent(fmtName);
    if(course) u += "&course=" + encodeURIComponent(course);
    return u + "#inquiry";
  }

  /* ── 기대 효과 ── */
  function renderEff(code){
    var h = Array.prototype.filter.call(panel.querySelectorAll(".mcard > h3"), function(x){ return x.textContent.indexOf("기대 효과") === 0; })[0];
    if(!h) return;
    var ul = h.parentNode.querySelector("ul"); if(!ul) return;
    if(!panel.__eff0) panel.__eff0 = ul.innerHTML;
    var e = code && EFF[code];
    ul.innerHTML = e ? e.map(function(t){ return '<li><s>·</s>'+t+'</li>'; }).join("") : panel.__eff0;
  }

  /* ── 견적표 ── */
  function renderPrice(code){
    var h = Array.prototype.filter.call(panel.querySelectorAll(".mcard > h3"), function(x){ return x.textContent.indexOf("견적") !== -1; })[0];
    if(!h) return;
    var card = h.parentNode;
    if(!panel.__price0) panel.__price0 = card.innerHTML;
    var pr = code && PRICE[code];
    if(!pr){ card.innerHTML = panel.__price0; return; }
    var th = pr.head.map(function(x){ return "<th>"+x+"</th>"; }).join("");
    var tb = pr.rows.map(function(r){ return "<tr><td>"+r[0]+"</td><td class=\"per\">"+r[1]+"</td>"+r.slice(2).map(function(v){ return "<td class=\"n\">"+v+"</td>"; }).join("")+"</tr>"; }).join("");
    card.innerHTML = "<h3>"+pr.title+"</h3>" +
      "<p style=\"font-size:13.5px;color:var(--mood-title);opacity:.8;line-height:1.7;margin-bottom:4px\">"+pr.note+"</p>" +
      "<div class=\"ptablewrap\"><table class=\"ptable\"><thead><tr>"+th+"</tr></thead><tbody>"+tb+"</tbody></table></div>" +
      "<p class=\"cap\" style=\"color:var(--mood-title);opacity:.7\">"+pr.cap+"</p>";
    flash(card);
  }

  /* ── 현장 사진 ── */
  function photoFigs(list){
    return '<div class="items items--3">'+list.map(function(id){ return '<figure class="item item--wide"><img src="/assets/'+id+'.jpg" alt="'+(PH_CAP[id]||'')+'" loading="lazy"><figcaption>'+(PH_CAP[id]||'')+'</figcaption></figure>'; }).join("")+'</div>';
  }
  function photoCard(ph){
    var body = ph.g ? ph.g.map(function(g){ return '<div class="pgroup">'+g.k+(g.s?' <span class="code">'+g.s+'</span>':'')+'</div>'+photoFigs(g.l); }).join("") : photoFigs(ph.l);
    return '<h3>현장 사진 <span class="code">'+ph.k+'</span></h3>'+body+'<p class="cap" style="color:var(--mood-title);opacity:.7">'+ph.c+'</p>';
  }
  function renderPhotos(code){
    var card = panel.querySelector(".mcard.photos"); if(!card) return;
    var k = (code && PHOTOS[code]) ? code : "_"+key;
    var ph = PHOTOS[k]; if(!ph) return;
    card.innerHTML = photoCard(ph);
    if(code) flash(card);
  }
  renderPhotos(null);

  /* ── 커리큘럼 표 ── */
  function currRow(r){ return '<tr><td class="t">'+r[0]+'</td><td>'+r[1]+'</td><td class="m">'+r[2]+'</td></tr>'; }
  function renderCurr(code){
    var table = panel.querySelector(".mcard .curr"); if(!table) return;
    var mcard = table.closest(".mcard"), badge = mcard.querySelector("h3 .code"), tbody = table.querySelector("tbody");
    if(!panel.__curr0) panel.__curr0 = {badge: badge.textContent, tbody: tbody.innerHTML};
    var c = code && CURR[code];
    if(!c){ badge.textContent = code ? code+" · "+panel.__curr0.badge.split(" · ").slice(1).join(" · ") : panel.__curr0.badge; tbody.innerHTML = panel.__curr0.tbody; if(!code) return; }
    else { badge.textContent = code+" · "+c.dur; tbody.innerHTML = c.rows.map(currRow).join(""); }
    flash(mcard);
  }

  /* ── 담기 (sessionStorage) ── */
  function cartHas(name){ return (A.readCart ? A.readCart() : []).indexOf(name) !== -1; }
  function cartToggle(name){
    var cur = A.readCart ? A.readCart() : [];
    var i = cur.indexOf(name), on = i === -1;
    if(on) cur.push(name); else cur.splice(i, 1);
    if(A.writeCart) A.writeCart(cur);
    return on;
  }
  function paintItem(fig, on){
    fig.classList.toggle("is-added", on);
    var s = fig.querySelector(".item__add"); if(s) s.textContent = on ? "담김 ✓ (누르면 빼기)" : "＋ 담기";
  }
  document.querySelectorAll(".item[data-add]").forEach(function(fig){
    var name = fig.getAttribute("data-add");
    paintItem(fig, cartHas(name));
    function toggle(){
      var on = cartToggle(name);
      document.querySelectorAll('.item[data-add="'+name+'"]').forEach(function(f){ paintItem(f, on); });
      var bar = document.getElementById("cartbar"); if(bar) flash(bar);
    }
    fig.addEventListener("click", toggle);
    fig.addEventListener("keydown", function(e){ if(e.key === "Enter" || e.key === " "){ e.preventDefault(); toggle(); } });
  });
  if(A.writeCart) A.writeCart(A.readCart ? A.readCart() : []);

  /* ── 과정 칩 → 미리보기 카드 ── */
  var pills = panel.querySelector(".pills"), deck = panel.querySelector(".cdeck");
  if(pills && deck){
    var links = Array.prototype.slice.call(pills.querySelectorAll(".mpill[data-course]"));
    function open(a, scroll){
      var wasOpen = a.classList.contains("is-open");
      links.forEach(function(x){ x.classList.remove("is-open"); x.setAttribute("aria-expanded","false"); });
      if(wasOpen){ deck.hidden = true; renderCurr(null); renderEff(null); renderPrice(null); renderPhotos(null); if(history.replaceState) history.replaceState(null, "", location.pathname); return; }
      a.classList.add("is-open"); a.setAttribute("aria-expanded","true");
      var name = a.dataset.course, code = name.split(" ")[0];
      var c = COURSES[code] || {t:name.slice(code.length+1), d:"", m:"", r:""};
      deck.innerHTML =
        '<div class="cdeck__h"><span class="code">'+code+'</span><b>'+c.t+'</b></div>' +
        '<p>'+c.d+'</p>' +
        '<div class="cdeck__m">' +
          (c.m ? '<span><i>구성</i>'+c.m+'</span>' : '') +
          (c.r ? '<span><i>결과물</i>'+c.r+'</span>' : '') +
        '</div>' +
        '<a class="btn btn--navy btn--sm" href="'+contactUrl(name)+'">이 과정 담아 문의하기</a>' +
        '<span class="cdeck__hint">여러 과정을 담으면 조합 구성으로 견적해 드립니다. 예) MBTI 정식검사 + 맞춤 향수</span>';
      deck.hidden = false;
      renderCurr(code); renderEff(code); renderPrice(code); renderPhotos(code);
      if(history.replaceState) history.replaceState(null, "", "#" + code);
      if(scroll) deck.scrollIntoView({behavior:"smooth", block:"center"});
    }
    links.forEach(function(a){
      a.setAttribute("role","button"); a.setAttribute("aria-expanded","false");
      a.addEventListener("click", function(e){ e.preventDefault(); open(a, false); });
    });
    /* /programs/personality#PSN-201 처럼 과정 코드로 들어오면 그 과정을 펼친다 */
    var h = (location.hash || "").replace("#","");
    if(h){ links.forEach(function(a){ if(a.dataset.course.split(" ")[0] === h) open(a, true); }); }
  }
})();
