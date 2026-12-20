/* 12월 출강 잔여 일정 안내 — 홈·송년회 페이지 공용
   AVAIL: 12월 출강 가능일(소속 강사 포함 전부). 날짜가 바뀌면 이 배열만 고친다.
   각 날짜는 행사 LEAD일 전까지만 노출(재료 준비 기간). 전부 지나면 '12월 마감 · 다음 해 1~3월 접수'로 바뀐다.
   미리보기: ?today=YYYY-MM-DD */
(function(){
  var AVAIL = ["2026-12-18","2026-12-21","2026-12-22"], LEAD = 7;
  var q = /[?&]today=(\d{4}-\d{2}-\d{2})/.exec(location.search);
  var d = q ? new Date(q[1]+"T09:00:00") : new Date(), Y = d.getFullYear(), M = d.getMonth()+1;
  var today = new Date(Y, d.getMonth(), d.getDate());
  var open = AVAIL.filter(function(s){ var p=s.split("-"), t=new Date(+p[0],+p[1]-1,+p[2]); return t.getFullYear()===Y && (t-today)/864e5 >= LEAD; });
  var dec = M===12, closed = dec && !open.length;
  var days = open.map(function(s){ return +s.split("-")[2]+"일"; }).join("·");
  var N = Y+1;

  /* 송년회 페이지 상단 띠 */
  document.querySelectorAll("[data-season-ye]").forEach(function(el){
    el.textContent = closed ? N+" 신년회 · 시무식 일정 접수 중"
      : M>=9 ? Y+" 송년회 · "+N+" 신년회 일정 접수 중"
      : M<=3 ? Y+" 신년회 · 시무식 · 상반기 워크숍 접수 중"
      : Y+" 송년회 일정 미리 접수 중";
  });

  /* 잔여 일정 줄: data-ye-avail="home" 이면 홈 문구(송년회 페이지 링크 포함) */
  document.querySelectorAll("[data-ye-avail]").forEach(function(av){
    if (!dec) { av.hidden = true; return; }
    var home = av.getAttribute("data-ye-avail") === "home";
    av.hidden = false;
    if (home) {
      av.innerHTML = closed
        ? "<b>12월 송년회 출강은 마감되었습니다.</b><br>"+N+"년 1~3월 신년회·시무식 일정을 접수 중입니다. <a href=\"/year-end\">구성 보기</a>"
        : "<b>12월 송년회 출강은 "+days+"만 남았습니다.</b> <a href=\"/year-end\">송년회 구성 보기</a>";
    } else {
      av.innerHTML = closed
        ? "<b>12월 출강은 마감되었습니다.</b><br>"+N+"년 1~3월 신년회·시무식 일정을 접수 중입니다."
        : "<b>12월 출강은 "+days+"만 가능합니다.</b> 그 외 날짜는 "+N+"년 1~3월 신년회·시무식으로 안내드립니다.";
    }
  });

  /* '12월 한정' 태그 → 마감 */
  document.querySelectorAll("[data-ye-xmas]").forEach(function(xm){ if (closed) xm.textContent = "12월 마감"; });

  /* 문의 폼 날짜 안내 + 최소 선택일(오늘+LEAD) */
  document.querySelectorAll("[data-ye-datehint]").forEach(function(dh){
    if (dec) dh.textContent = closed
      ? N+"년 1월 이후 날짜로 1·2·3순위를 적어 주세요. 12월은 마감되었습니다"
      : "12월은 "+days+"만 가능합니다. 날짜와 시작 시각을 1·2·3순위로 적어 주세요";
  });
  var min = new Date(today.getTime()+LEAD*864e5),
      ms = min.getFullYear()+"-"+String(min.getMonth()+1).padStart(2,"0")+"-"+String(min.getDate()).padStart(2,"0");
  ["date1","date2","date3"].forEach(function(id){ var i=document.getElementById(id); if(i) i.min = ms; });
})();
