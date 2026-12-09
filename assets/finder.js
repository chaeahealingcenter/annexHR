/* 아넥스HR교육원 — 3분 프로그램 찾기
   질문 5개 → 맞는 프로그램·과정·패키지·예상 금액 → 문의 폼으로 그대로 넘긴다.
   금액은 사이트 금액표와 같은 산식: 강사비 + 1인당 재료·진단 + 보조강사(10명당 15만) + 출장비(수도권 5~8만). */
(function(){
  "use strict";
  var host = document.querySelector("[data-finder]"); if(!host) return;
  var A = window.ANNEX || {}, track = A.track || function(){};

  var Q = [
    {k:"goal", t:"이번 교육의 목적은 무엇에 가깝나요?", o:[
      ["comm","팀 간 소통·관계 개선","서로의 성향을 이해하는 데서 풀어 갑니다"],
      ["heal","번아웃·스트레스 회복","감정노동, 민원, 교대근무 직무에 맞춥니다"],
      ["event","행사·체험(송년회·창립기념·워크숍)","참가자마다 손에 남는 결과물이 있습니다"],
      ["ai","업무 역량·AI 활용","실제 업무 문서로 실습합니다"],
      ["day","반나절~하루 연수를 채워야 합니다","진단·아트·보드게임을 하루 흐름으로 조합합니다"]
    ]},
    {k:"people", t:"예상 인원은요?", o:[
      ["s","12~20명",""],["m","21~50명",""],["l","51~100명",""],["xl","100~150명",""],["xxl","150명 이상",""]
    ]},
    {k:"time", t:"쓸 수 있는 시간은요?", o:[
      ["90","90분","월례회의·정기교육 시간대"],["120","120분","워크숍·연수 표준"],["180","150~180분","보드게임·AI 실습"],["day","반일~종일(4~6시간)","연수원·워크숍"]
    ]},
    {k:"exp", t:"참여형 교육을 해 본 조직인가요?", o:[
      ["first","처음입니다","말을 먼저 시키지 않는 구성으로 엽니다"],["done","해 본 적 있습니다",""]
    ]},
    {k:"budget", t:"배정 가능한 예산대는요?", o:[
      ["b1","100만원 미만",""],["b2","100~300만원",""],["b3","300~500만원",""],["b4","500만원 이상",""],["b0","아직 미정",""]
    ]}
  ];

  var PEOPLE = {s:[12,20,"10~20명"], m:[21,50,"21~50명"], l:[51,100,"51~100명"], xl:[100,150,"100~150명"], xxl:[150,150,"150명 이상"]};
  var TIME_FORM = {"90":"90분 (라이트)","120":"120분 (스탠더드)","180":"150~180분 (프리미엄)","day":"미정"};

  function assist(n){ return n <= 20 ? 0 : Math.ceil((n - 20) / 10); }
  function assistAI(n){ return Math.max(1, Math.ceil((n - 10) / 10)); }
  /* 만원 단위 총액 범위 [저, 고] — 출장비 5~8만 포함 */
  function cost(kind, unit, n){
    var base = {std:40, game:50, day:105, ai:40}[kind];
    var a = kind === "ai" ? assistAI(n) : assist(n);
    var v = base + unit * n + a * 15;
    return [Math.round(v + 5), Math.round(v + 8)];
  }
  function won(lo, hi){ return "약 " + lo + "~" + hi + "만원"; }
  /* 인원 구간의 양 끝을 따로 보여준다: "12명 약 63~66만원 · 20명 약 75~78만원" */
  function won2(nLo, c1, nHi, c2){
    if(nLo === nHi) return nLo + "명 " + won(c1[0], c1[1]);
    return nLo + "명 " + won(c1[0], c1[1]) + " · " + nHi + "명 " + won(c2[0], c2[1]);
  }

  function decide(ans){
    var p = PEOPLE[ans.people], nLo = p[0], nHi = p[1];
    var big = ans.people === "xxl";
    var r = {people: p[2], time: TIME_FORM[ans.time], notes: []};
    var premium = ans.budget === "b3" || ans.budget === "b4";

    if(ans.goal === "ai"){
      r.fmt = "AI·업무역량"; r.code = "AIW-101"; r.name = "생성형 AI 실무 활용"; r.url = "/ai#AIW-101";
      r.why = "참가자가 실제로 쓰는 문서로 프롬프트를 만들고 결과물을 들고 돌아가는 실습형입니다.";
      r.spec = (ans.time === "90" ? "90분" : "120~180분") + " · 한 반 10~30명 · 1인 1노트북";
      r.pack = "개별 실습 (보조강사 10명부터 동행)";
      var nA = Math.min(nHi, 30), nAlo = Math.min(Math.max(nLo, 10), 30);
      var c1 = cost("ai", 0.5, nAlo), c2 = cost("ai", 0.5, nA);
      r.price = won2(nAlo, c1, nA, c2) + (ans.time === "90" ? " · 90분 기준" : " · 90분 기준, 120~180분은 시간에 맞춰 더해집니다");
      if(nHi > 30) r.notes.push("30명을 넘으면 반을 나눠 같은 시간에 진행하거나 회차를 나눕니다. 위 금액은 한 반 기준입니다.");
      r.notes.push("사전 진단 설문으로 AI 사용 경험과 계정 환경을 먼저 확인합니다.");
      return r;
    }

    if(ans.goal === "day" || ans.time === "day"){
      r.fmt = "종일형 (조합)"; r.code = ans.time === "day" ? "FDY-101" : "FDY-101"; r.name = "종일 조합 워크숍 (6시간)"; r.url = "/programs/fullday#FDY-101";
      r.why = "2시간짜리를 억지로 늘이지 않고, 진단·아트·보드게임을 하루 흐름으로 다시 짭니다.";
      r.spec = "4~6시간 (중식 제외) · 10~150명"; r.pack = "제작물 1종 기준";
      r.time = "미정";
      if(big){ r.price = "150명 이상은 다교실 동시 진행으로 견적서에서 산정합니다"; }
      else { var dLo = Math.max(nLo, 10), d1 = cost("day", 1.0, dLo), d2 = cost("day", 1.0, nHi); d1 = [Math.max(d1[0], 120), Math.max(d1[1], 123)]; r.price = won2(dLo, d1, nHi, d2) + " · 6시간, 제작 1종"; }
      if(ans.goal !== "day") r.notes.push("반일(4시간)이면 FDY-102 반일 조합으로 줄일 수 있습니다.");
      return r;
    }

    if(ans.time === "180"){
      r.fmt = "컬러 보드게임"; r.code = "GME-101"; r.name = "레인보우 프리즘"; r.url = "/programs/boardgame#GME-101";
      r.why = "컬러로 성격 유형을 확인한 뒤 보드게임으로 소통합니다. 경쟁과 협력이 같이 들어가 조용한 조직도 움직입니다.";
      r.spec = "180분 · 12~100명 · 조별 6~8명"; r.pack = "워크시트 포함, 제작물 없음";
      if(nHi > 100){ r.price = "100명을 넘으면 교실을 나눠 진행합니다. 견적서로 안내드립니다"; }
      else { var g1 = cost("game", 0.5, nLo), g2 = cost("game", 0.5, nHi); r.price = won2(nLo, g1, nHi, g2); }
      return r;
    }

    /* 90분·120분: 진단·소통 90분 공통 + 제작물 */
    var light = ans.time === "90";
    var unit, item, pack;
    if(light){ unit = 0.5; item = "제작물 없음"; pack = "라이트"; }
    else if(premium && nHi <= 50){ unit = 2.5; item = "컬러 센트 향수 30ml"; pack = "프리미엄"; }
    else if(ans.goal === "heal"){ unit = 1.0; item = "아로마 디퓨저"; pack = "스탠더드"; }
    else if(ans.goal === "event"){ unit = 1.5; item = "컬러 센트 향수 10ml"; pack = "스탠더드"; }
    else { unit = 1.0; item = "하바리움 플라워펜 또는 디퓨저"; pack = "스탠더드"; }

    if(ans.goal === "heal"){
      r.fmt = "명상·힐링"; r.url = "/programs/healing";
      if(light){ r.code = "HLG-101"; r.name = "컬러 심리 진단"; r.url += "#HLG-101"; }
      else { r.code = "HLG-202"; r.name = "아로마 호흡 힐링 · 디퓨저 제작"; r.url += "#HLG-202"; }
      r.why = "말을 먼저 시키지 않습니다. 색과 향, 호흡으로 지금 상태를 확인하고 회복할 여지를 만듭니다.";
    } else if(ans.goal === "event"){
      r.fmt = "아트테라피"; r.url = "/programs/art";
      if(light){ r.code = "PSN-102"; r.name = "컬러 성격·심리 셀프진단"; r.fmt = "성격유형진단"; r.url = "/programs/personality#PSN-102"; }
      else { r.code = "ART-101"; r.name = "컬러 센트 향수"; r.url += "#ART-101"; }
      r.why = "컬러 게임으로 열고 진단으로 서로를 읽은 뒤, 채움 컬러를 향으로 옮겨 가져갑니다. 대표 프로그램입니다.";
    } else {
      r.fmt = "성격유형진단"; r.url = "/programs/personality";
      if(light || ans.exp === "first"){ r.code = "PSN-102"; r.name = "컬러 성격·심리 셀프진단 (자체 웹앱)"; r.url += "#PSN-102"; }
      else { r.code = "PSN-201"; r.name = "MBTI 맞춤 향수"; r.url += "#PSN-201"; }
      r.why = "진단 결과가 그 자리에서 조 편성과 소통 규칙으로 이어집니다. 이론으로 끝나지 않습니다.";
    }
    r.spec = (light ? "90분" : "120분 (진단·소통 90분 + 제작 30분)") + " · 12~150명";
    r.pack = pack + " · " + item;
    if(big){ r.price = "150명 이상은 분반 동시 진행으로 견적서에서 산정합니다"; }
    else {
      var nTop = Math.min(nHi, 100);
      var c3 = cost("std", unit, nLo), c4 = cost("std", unit, nTop);
      r.price = won2(nLo, c3, nTop, c4) + (nHi > 100 ? " · 100명을 넘는 인원은 견적서로" : "");
    }
    if(ans.exp === "first") r.notes.push("참여형이 처음인 조직은 컬러 게임으로 열고 자기보고식 진단을 먼저 해서 말을 먼저 시키지 않습니다.");
    if(ans.budget === "b1" && nHi > 50) r.notes.push("예산을 먼저 알려 주시면 재료 구성을 조정해 그 안에서 맞춥니다.");
    if(!light && !premium && r.code !== "PSN-201") r.notes.push("30분과 1인당 1만원을 더하면 전원이 결과물을 들고 돌아갑니다. 사내 보고에도 이쪽이 낫습니다.");
    return r;
  }

  /* ── UI ── */
  var ans = {}, step = 0;
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function render(){
    if(step >= Q.length){ return result(); }
    var q = Q[step];
    host.innerHTML =
      '<div class="fd__top"><span class="fd__step">' + (step + 1) + ' / ' + Q.length + '</span><div class="fd__bar"><i style="width:' + Math.round(step / Q.length * 100) + '%"></i></div></div>' +
      '<h3 class="fd__q">' + esc(q.t) + '</h3>' +
      '<div class="fd__opts">' + q.o.map(function(o){
        return '<button type="button" class="fd__opt' + (ans[q.k] === o[0] ? ' is-on' : '') + '" data-v="' + o[0] + '"><b>' + esc(o[1]) + '</b>' + (o[2] ? '<span>' + esc(o[2]) + '</span>' : '') + '</button>';
      }).join("") + '</div>' +
      (step > 0 ? '<button type="button" class="fd__back">← 이전</button>' : '');
    host.querySelectorAll(".fd__opt").forEach(function(b){
      b.addEventListener("click", function(){
        if(step === 0 && !ans.goal) track("finder_start", {page: location.pathname});
        ans[q.k] = b.dataset.v; step++; render();
        host.scrollIntoView({behavior:"smooth", block:"nearest"});
      });
    });
    var back = host.querySelector(".fd__back");
    if(back) back.addEventListener("click", function(){ step--; render(); });
  }
  function result(){
    var r = decide(ans);
    track("finder_complete", {page: location.pathname, result: r.code});
    var contact = "/contact?fmt=" + encodeURIComponent(r.fmt) + "&course=" + encodeURIComponent(r.code + " " + r.name) +
      "&people=" + encodeURIComponent(r.people) + "&time=" + encodeURIComponent(r.time) +
      (/^(라이트|스탠더드|프리미엄)/.test(r.pack) ? "&pack=" + encodeURIComponent(r.pack.split(" ")[0]) : "") + "#inquiry";
    host.innerHTML =
      '<div class="fd__res">' +
        '<span class="fd__k">우리 조직에 맞는 구성</span>' +
        '<div class="fd__title"><span class="code">' + esc(r.code) + '</span><b>' + esc(r.fmt) + ' · ' + esc(r.name) + '</b></div>' +
        '<p class="fd__why">' + esc(r.why) + '</p>' +
        '<dl class="fd__kv">' +
          '<div><dt>구성</dt><dd>' + esc(r.spec) + '</dd></div>' +
          '<div><dt>패키지</dt><dd>' + esc(r.pack) + '</dd></div>' +
          '<div><dt>예상 금액</dt><dd><b>' + esc(r.price) + '</b></dd></div>' +
        '</dl>' +
        (r.notes.length ? '<ul class="fd__notes">' + r.notes.map(function(n){ return '<li>' + esc(n) + '</li>'; }).join("") + '</ul>' : '') +
        '<div class="fd__acts">' +
          '<a class="btn btn--navy" href="' + contact + '">이 구성으로 문의하기</a>' +
          '<a class="btn btn--outline" href="' + r.url + '">프로그램 자세히</a>' +
          '<button type="button" class="fd__again">다시 하기</button>' +
        '</div>' +
        '<p class="cap">사이트 금액표 기준 추정이며 수도권 출장비(5~8만원)와 보조강사 비용이 들어 있습니다. 정확한 금액은 견적서로 보내드립니다. 문의 폼에 이 결과가 그대로 채워집니다.</p>' +
      '</div>';
    host.querySelector(".fd__again").addEventListener("click", function(){ ans = {}; step = 0; render(); });
  }
  render();
})();
