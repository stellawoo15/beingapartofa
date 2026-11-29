document.addEventListener("DOMContentLoaded", () => {
    const canvas = document.querySelector(".canvas");
    const track = document.querySelector(".custom-scrollbar__track");
    const thumb = document.querySelector(".custom-scrollbar__thumb");
    const bird = document.querySelector(".bird");
    // ===== 코드(플러그) 드래그 → 콘센트에 꽂기 =====
    const code = document.querySelector(".code");
    const codeto = document.querySelector(".codeto");
// ===== 화면 끝에 도달하면 0.25초 뒤 word가 bird 오른쪽에 등장 =====
const word = document.querySelector(".word");

if (word && bird && track && thumb) {
  const WORD_DELAY = 500;   // 0.25초
  const END_TOLERANCE = 6;  // 끝에서 몇 px 이내면 "끝"으로 볼지
  const WORD_GAP = 30;      // bird와 word 사이 간격(px)

  let wordTimer = null;
  let wordShown = false;

  function isAtEnd() {
    const t = track.getBoundingClientRect();
    const h = thumb.getBoundingClientRect();
    return t.right - h.right <= END_TOLERANCE;
  }

  // bird의 현재 위치를 따라가도록 word 위치 계산
  function placeWord() {
    const b = bird.getBoundingClientRect();
    const parent = word.offsetParent || document.body;
    const p = parent.getBoundingClientRect();
    word.style.left = (b.right - p.left + parent.scrollLeft + WORD_GAP) + "px";
    word.style.top  = (b.top   - p.top  + parent.scrollTop -20) + "px";
  }

  function showWord() {
    placeWord();
    word.classList.add("is-visible");
    wordShown = true;
  }

  function hideWord() {
    word.classList.remove("is-visible");
    wordShown = false;
  }

  function checkEnd() {
    if (isAtEnd()) {
      if (!wordShown && wordTimer === null) {
        wordTimer = setTimeout(() => {
          wordTimer = null;
          showWord();
        }, WORD_DELAY);
      }
      if (wordShown) placeWord();   // 보이는 동안 bird 위치 따라가기
    } else {
      // 끝에서 벗어나면 취소하고 숨김
      if (wordTimer !== null) {
        clearTimeout(wordTimer);
        wordTimer = null;
      }
      if (wordShown) hideWord();
    }
    requestAnimationFrame(checkEnd);
  }

  requestAnimationFrame(checkEnd);
}





    if (code && codeto) {
        const codeImg = code.querySelector("img");

        // ★ 이미지에 맞게 조절: 각 이미지 안에서의 위치 (0~1 비율)
        const PLUG_TIP = { x: 0.9, y: 0.1 };  // 줄 이미지에서 플러그 끝
        const SOCKET   = { x: 0.5, y: 0.5 };  // 콘센트 이미지에서 꽂히는 구멍
        const SNAP_DISTANCE = 80;             // 이 거리 안에서 놓으면 꽂힘(px)

        let plugDragging = false;
        let connected = false;
        let startPX = 0, startPY = 0;
        let baseX = 0, baseY = 0;   // 드래그 시작 시점의 위치
        let posX = 0, posY = 0;     // 현재 위치
        let lastPX = 0;

        function getPoint(el, ratio) {
            const r = el.getBoundingClientRect();
            return { x: r.left + r.width * ratio.x, y: r.top + r.height * ratio.y };
        }

        function getGap() {
            const a = getPoint(code, PLUG_TIP);
            const b = getPoint(codeto, SOCKET);
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            return { dx, dy, dist: Math.hypot(dx, dy) };
        }

        function applyPos() {
            code.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
        }

        code.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            e.stopPropagation(); // 캔버스 드래그 스크롤과 충돌 방지
            code.setPointerCapture(e.pointerId);

            plugDragging = true;
            connected = false;
            codeto.classList.remove("is-connected");
            code.classList.add("is-dragging");

            startPX = e.clientX;
            startPY = e.clientY;
            baseX = posX;
            baseY = posY;
            lastPX = e.clientX;
        });

        // 기존 캔버스 드래그가 mousedown을 쓰고 있을 경우 대비
        code.addEventListener("mousedown", (e) => e.stopPropagation());

        code.addEventListener("pointermove", (e) => {
            if (!plugDragging) return;

            posX = baseX + (e.clientX - startPX);
            posY = baseY + (e.clientY - startPY);
            applyPos();

            // 움직이는 방향에 따라 줄이 살짝 기울어짐
            const tilt = Math.max(-14, Math.min(14, (e.clientX - lastPX) * 1.5));
            codeImg.style.transform = `rotate(${tilt}deg)`;
            lastPX = e.clientX;

            // 가까워지면 콘센트가 반응
            codeto.classList.toggle("is-near", getGap().dist < SNAP_DISTANCE * 1.5);
        });

        function endDrag(e) {
            if (!plugDragging) return;
            plugDragging = false;
            code.classList.remove("is-dragging");
            codeImg.style.transform = "rotate(0deg)";
            codeto.classList.remove("is-near");

            const gap = getGap();
            if (gap.dist < SNAP_DISTANCE) {
                // 꽂힘: 남은 거리만큼 이동해서 딱 맞춤
                posX += gap.dx;
                posY += gap.dy;
                connected = true;
                codeto.classList.add("is-connected");
                document.body.classList.add("is-powered"); // 이후 효과용 훅
            } else {
                // 실패: 원위치로 튕겨 돌아감
                posX = 0;
                posY = 0;
            }
            applyPos();
        }

        code.addEventListener("pointerup", endDrag);
        code.addEventListener("pointercancel", endDrag);
    }
    if (!canvas || !track || !thumb) return;

    const BIRD_REVEAL_RATIO = 0.06; // 스크롤바 약 13% 지점에서 bird 등장

    let currentScroll = 0;
    let isDragging = false;
    let dragStartX = 0;
    let startScroll = 0;

    function getMaxScroll() {
        return Math.max(0, canvas.scrollWidth - window.innerWidth);
    }

    function updateThumbPosition() {
        const maxScroll = getMaxScroll();
        const trackWidth = track.clientWidth;
        const thumbWidth = thumb.offsetWidth;
        const movableWidth = Math.max(0, trackWidth - thumbWidth);

        if (maxScroll <= 0 || movableWidth <= 0) {
            thumb.style.left = "0px";
            return;
        }

        const ratio = currentScroll / maxScroll;
        thumb.style.left = `${ratio * movableWidth}px`;
    }

    function updateBirdVisibility(maxScroll) {
        if (!bird) return;
        const ratio = maxScroll > 0 ? currentScroll / maxScroll : 0;
        if (ratio >= BIRD_REVEAL_RATIO) {
            bird.classList.add("is-visible");
        }
    }

    function updateBirdMotion(maxScroll) {
        if (!bird) return;
        const ratio = maxScroll > 0 ? currentScroll / maxScroll : 0;

        // 스크롤에 따라 bird가 함께 이동하는 정도 (필요 시 0.25 숫자 조절)
        const followX = currentScroll * 0.75;
        const floatY = bird.classList.contains("is-visible")
            ? Math.sin(ratio * Math.PI * 6) * 10
            : 10;

        bird.style.transform = `translate3d(${followX}px, ${floatY}px, 0)`;
    }

    function setScrollPosition(nextScroll) {
        const maxScroll = getMaxScroll();
        currentScroll = Math.max(0, Math.min(maxScroll, nextScroll));
        canvas.style.transform = `translate3d(${-currentScroll}px, 0, 0)`;
        updateThumbPosition();
        updateBirdVisibility(maxScroll);
        updateBirdMotion(maxScroll);
    }

    // 빨간 버튼 드래그 이동
    thumb.addEventListener("mousedown", (e) => {
        e.preventDefault();
        isDragging = true;
        dragStartX = e.clientX;
        startScroll = currentScroll;
    });

    window.addEventListener("mousemove", (e) => {
        if (!isDragging) return;

        const deltaX = e.clientX - dragStartX;
        const movableWidth = Math.max(1, track.clientWidth - thumb.offsetWidth);
        const maxScroll = getMaxScroll();

        const nextScroll = startScroll + (deltaX / movableWidth) * maxScroll;
        setScrollPosition(nextScroll);
    });

    window.addEventListener("mouseup", () => {
        isDragging = false;
    });

    // 트랙 클릭 시 해당 위치로 점프
    track.addEventListener("mousedown", (e) => {
        if (e.target === thumb) return;

        const rect = track.getBoundingClientRect();
        const thumbWidth = thumb.offsetWidth;
        const movableWidth = Math.max(1, rect.width - thumbWidth);
        const clickX = e.clientX - rect.left - thumbWidth / 2;
        const clampedX = Math.max(0, Math.min(movableWidth, clickX));
        const ratio = clampedX / movableWidth;

        setScrollPosition(ratio * getMaxScroll());
    });

    // 트랙패드 / 휠 스크롤 지원
    window.addEventListener(
        "wheel",
        (e) => {
            const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
            setScrollPosition(currentScroll + delta);
        },
        { passive: true }
    );

    window.addEventListener("resize", () => {
        setScrollPosition(currentScroll);
    });

    updateThumbPosition();
    updateBirdVisibility(getMaxScroll());
    updateBirdMotion(getMaxScroll());


});