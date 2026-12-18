// 포스터 영역- 박스 모션(모달포함)

(() => {
  const poster = document.querySelector(".poster");
  const box = poster.querySelector(".box1");
  const dialog = document.getElementById("about");
  const root = document.documentElement;

  //화면 크기 확인용
  const mqMobile = matchMedia("(max-width: 599px)");
  const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
  const mqFine = matchMedia("(pointer: fine)");

  // css 토큰값 불러오기
  const token = (name) =>
    parseFloat(getComputedStyle(root).getPropertyValue(name)) || 0;
  // 스타일을 즉시 계산시키기(트랜지션 시작점 확정용)
  const reflow = () => void poster.offsetWidth;

  // 인트로가 빈 포스터에서 시작하도록 바로 숨김
  if (!mqReduce.matches) poster.classList.add("is-pre");

  /* ---------- 인트로 ---------- */
  function play() {
    poster.classList.add("is-pre"); // 시작 상태로 즉시 이동(트랜지션 꺼짐)
    reflow();
    poster.classList.remove("is-resizing");
    reflow();
    if (mqReduce.matches) {
      poster.classList.remove("is-pre");
      return;
    }
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        poster.classList.remove("is-pre"); // 모션 토큰 기반 트랜지션 재생
      }),
    );
  }

  /* ---------- 창 크기 조절: 조절 중엔 정지, 끝나면 다시 재생 ---------- */
  let lastW = innerWidth;
  let lastH = innerHeight;
  let timer = 0;
  const SETTLE_MS = 260; // 이 시간 동안 변화가 없으면 조절이 끝난 것으로 판단

  addEventListener("resize", () => {
    const wChanged = innerWidth !== lastW;
    const hChanged = innerHeight !== lastH;
    // 터치 기기에서 높이만 바뀌는 경우(모바일 주소창 표시/숨김)는 무시
    if (!wChanged && !(hChanged && mqFine.matches)) return;
    lastW = innerWidth;
    lastH = innerHeight;

    poster.classList.add("is-resizing"); // 최종 레이아웃을 모션 없이 표시
    poster.classList.remove("is-pre");
    clearTimeout(timer);
    timer = setTimeout(play, SETTLE_MS);
  });

  /* ---------- 1번 박스 ---------- */
  function setLocked(on) {
    box.classList.toggle("is-flipped", on);
    box.setAttribute("aria-pressed", String(on));
  }

  // 레이아웃에 따라 모달 사용 여부 갱신
  function syncMode() {
    box.setAttribute("aria-haspopup", mqMobile.matches ? "dialog" : "false");
    if (!mqMobile.matches && dialog.open) dialog.close();
  }
  mqMobile.addEventListener("change", syncMode);
  syncMode();

  box.addEventListener("click", () => {
    if (mqMobile.matches) {
      // 375: 박스를 아트보드 6 상태로 바꾼 뒤 모달 열기
      setLocked(true);
      setTimeout(() => {
        if (!dialog.open) dialog.showModal();
      }, token("----c-bg-base"));
    } else {
      // 1440 / 768: 클릭하면 전환 상태 고정 / 해제(hover로도 전환됨)
      setLocked(box.getAttribute("aria-pressed") !== "true");
    }
  });

  // 모달이 닫히면 박스도 원래 상태로
  dialog.addEventListener("close", () => {
    setLocked(false);
    box.focus({ preventScroll: true });
  });

  // 모달 바깥(배경) 클릭 시 닫기
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });

  /* ---------- 폰트 로딩이 끝나면 시작 ---------- */
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(play);
})();
