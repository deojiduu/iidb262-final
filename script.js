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

  // css 토큰값 불러옵니다
  const token = (name) =>
    parseFloat(getComputedStyle(root).getPropertyValue(name)) || 0;
  // 스타일 바로 계산되도록
  const reflow = () => void poster.offsetWidth;

  // 시작에는 모든 요소들을 전체 숨김
  if (!mqReduce.matches) poster.classList.add("is-pre");

  /* ---------- 인트로 ---------- */
  function play() {
    poster.classList.add("is-pre"); // 애니메이션이 시작 되기 전의 초기 세팅값으로 즉시 변경되도록 하였슴
    reflow();
    poster.classList.remove("is-resizing");
    reflow();
    if (mqReduce.matches) {
      poster.classList.remove("is-pre");
      return;
    }
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        poster.classList.remove("is-pre"); // 모션 토큰 기반 트랜지션 재생: is-pre 추가해서 초기 상태 적용하고 reflow를 통해 초기 상태를 브라우저가 계산하도록 함.is-resizing을 제거해서 리사이징 상태 해제한 후 reflow를 사용해서 변경된 상태를 다시 계산하도록 함.
      }),
    );
  }

  /* ---------- 창 크기 조절에 따른 변화: 조절 중엔 정지, 끝나면 다시 재생 ---------- */
  let lastW = innerWidth;
  let lastH = innerHeight;
  let timer = 0;
  const SETTLE_MS = 260; // 이 시간 동안 변화가 없으면 조절이 끝난 것으로 판단

  addEventListener("resize", () => {
    const wChanged = innerWidth !== lastW;
    const hChanged = innerHeight !== lastH;
    // 높이변화는 무시
    if (!wChanged && !(hChanged && mqFine.matches)) return;
    lastW = innerWidth;
    lastH = innerHeight;

    poster.classList.add("is-resizing"); // 최종 레이아웃을 모션 없이 표시
    poster.classList.remove("is-pre");
    clearTimeout(timer);
    timer = setTimeout(play, SETTLE_MS);
  });

  /* ---------- 1번 박스 ---------- */
  // 전환 상태 켜기 / 끄기
  function setLocked(on) {
    box.classList.toggle("is-flipped", on);
  }

  // 768 이상으로 넓어지면 열려 있던 모달 닫기
  function syncMode() {
    if (!mqMobile.matches && dialog.open) dialog.close();
  }
  mqMobile.addEventListener("change", syncMode);

  box.addEventListener("click", () => {
    if (mqMobile.matches) {
      // 375: 박스를 아트보드 6 상태로 바꾼 뒤 모달 열기
      setLocked(true);
      setTimeout(
        () => {
          if (!dialog.open) dialog.showModal();
        },
        token("--dur-base") || 360,
      );
    } else {
      // 1440 / 768: 클릭하면 전환 상태 고정 / 해제(hover로도 전환됨)
      setLocked(!box.classList.contains("is-flipped"));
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
