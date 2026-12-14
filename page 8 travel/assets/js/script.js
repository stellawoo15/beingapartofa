document.addEventListener("DOMContentLoaded", () => {
    const canvas = document.querySelector(".canvas");
    const track = document.querySelector(".custom-scrollbar__track");
    const thumb = document.querySelector(".custom-scrollbar__thumb");
    const bird = document.querySelector(".bird");
    const code = document.querySelector(".code");
    const codeto = document.querySelector(".codeto");
    const word = document.querySelector(".word");

    // ===== 팝업 창 제어 =====
    const nextPopup = document.getElementById("nextPagePopup");
    const nextPopupFrame = nextPopup ? nextPopup.querySelector(".next-popup__frame") : null;
    const nextPopupClose = nextPopup ? nextPopup.querySelector(".next-popup__close") : null;
    const nextPopupBackdrop = nextPopup ? nextPopup.querySelector(".next-popup__backdrop") : null;
    const NEXT_PAGE_URL = "../../page9popup/index.html";

    let nextPageTimer = null;




function openNextPopup(url) {
    console.log("openNextPopup 호출됨:", url, nextPopup, nextPopupFrame);
    if (!nextPopup || !nextPopupFrame) return;
    nextPopupFrame.src = url;
    nextPopup.classList.add("is-open");
    nextPopup.setAttribute("aria-hidden", "false");
}





    function closeNextPopup() {
        if (!nextPopup || !nextPopupFrame) return;
        nextPopup.classList.remove("is-open");
        nextPopup.setAttribute("aria-hidden", "true");
        nextPopupFrame.src = "";
    }

    if (nextPopupClose) {
        nextPopupClose.addEventListener("click", closeNextPopup);
    }
    if (nextPopupBackdrop) {
        nextPopupBackdrop.addEventListener("click", closeNextPopup);
    }

    // ===== 화면 끝에 도달하면 0.25초 뒤 word가 bird 오른쪽에 등장 =====
    if (word && bird && track && thumb) {
        const WORD_DELAY = 250;   // 0.25초
        const END_TOLERANCE = 6;  // 끝에서 몇 px 이내면 "끝"으로 볼지
        const WORD_GAP = 30;      // bird와 word 사이 간격(px)

        let wordTimer = null;
        let wordShown = false;

        function isAtEnd() {
            const t = track.getBoundingClientRect();
            const h = thumb.getBoundingClientRect();
            return t.right - h.right <= END_TOLERANCE;
        }

        function placeWord() {
            const b = bird.getBoundingClientRect();
            const parent = word.offsetParent || document.body;
            const p = parent.getBoundingClientRect();
            word.style.left = (b.right - p.left + parent.scrollLeft + WORD_GAP) + "px";
            word.style.top = (b.top - p.top + parent.scrollTop - 20) + "px";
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
                if (wordShown) placeWord();
            } else {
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

    // ===== 코드(플러그) 드래그 → 콘센트에 꽂기 =====
    let connected = false;

    if (code && codeto) {
        const codeImg = code.querySelector("img");

        // ★ 이미지에 맞게 조절: 각 이미지 안에서의 위치 (0~1 비율)
        const PLUG_TIP = { x: 0.9, y: 0.1 };     // 줄 이미지에서 플러그 끝
        const SOCKET = { x: 0.05, y: 0.7 };     // 콘센트 이미지에서 꽂히는 구멍
        const SNAP_DISTANCE = 100;                // 이 거리 안에서 놓으면 꽂힘(px)
        const SNAP_ANGLE = -15;                   // 꽂혔을 때 각도
        const SNAP_OFFSET_X = 6;                  // 꽂혔을 때 가로 미세 보정(px)
        const SNAP_OFFSET_Y = 0;                  // 꽂혔을 때 세로 미세 보정(px)

        let plugDragging = false;
        let startPX = 0, startPY = 0;
        let baseX = 0, baseY = 0;
        let posX = 0, posY = 0;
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
            if (connected) {
                code.style.transform = `translate3d(${posX + SNAP_OFFSET_X}px, ${posY + SNAP_OFFSET_Y}px, 0) rotate(${SNAP_ANGLE}deg)`;
            } else {
                code.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
            }
        }

        code.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            e.stopPropagation();
            code.setPointerCapture(e.pointerId);

            plugDragging = true;
            connected = false;
            clearTimeout(nextPageTimer);
            nextPageTimer = null;

            codeto.classList.remove("is-connected");
            document.body.classList.remove("is-powered");
            code.classList.add("is-dragging");

            startPX = e.clientX;
            startPY = e.clientY;
            baseX = posX;
            baseY = posY;
            lastPX = e.clientX;
        });

        code.addEventListener("mousedown", (e) => e.stopPropagation());

        code.addEventListener("pointermove", (e) => {
            if (!plugDragging) return;

            posX = baseX + (e.clientX - startPX);
            posY = baseY + (e.clientY - startPY);
            applyPos();

            const tilt = Math.max(-14, Math.min(14, (e.clientX - lastPX) * 1.5));
            if (codeImg) codeImg.style.transform = `rotate(${tilt}deg)`;
            lastPX = e.clientX;

            codeto.classList.toggle("is-near", getGap().dist < SNAP_DISTANCE * 1.5);
        });

        function endDrag(e) {
            if (!plugDragging) return;
            plugDragging = false;
            code.classList.remove("is-dragging");
            if (codeImg) codeImg.style.transform = "rotate(0deg)";
            codeto.classList.remove("is-near");

            const gap = getGap();
            if (gap.dist < SNAP_DISTANCE) {
                // 꽂힘: 남은 거리만큼 이동해서 딱 맞춤
                posX += gap.dx;
                posY += gap.dy;
                connected = true;
                codeto.classList.add("is-connected");
                document.body.classList.add("is-powered");
                applyPos();

                clearTimeout(nextPageTimer);
                nextPageTimer = setTimeout(() => {
                    openNextPopup(NEXT_PAGE_URL);
                }, 850);
            } else {
                // 실패: 원위치로 튕겨 돌아감
                posX = 0;
                posY = 0;
                connected = false;
                applyPos();
            }
        }

        code.addEventListener("pointerup", endDrag);
        code.addEventListener("pointercancel", endDrag);
    }

    // ===== 가로 스크롤 & 새(.bird) 모션 =====
    if (!canvas || !track || !thumb) return;

    const BIRD_REVEAL_RATIO = 0.06;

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
        const isAtEnd = maxScroll > 0 && currentScroll >= maxScroll - 1;

        const followX = currentScroll * 0.75;
        const endGlideX = isAtEnd ? 10 : 0;
        const floatY = bird.classList.contains("is-visible")
            ? Math.sin(ratio * Math.PI * 6) * 10
            : 10;

        bird.style.transform = `translate3d(${followX + endGlideX}px, ${floatY}px, 0)`;
    }

    function setScrollPosition(nextScroll) {
        const maxScroll = getMaxScroll();
        currentScroll = Math.max(0, Math.min(maxScroll, nextScroll));
        canvas.style.transform = `translate3d(${-currentScroll}px, 0, 0)`;
        updateThumbPosition();
        updateBirdVisibility(maxScroll);
        updateBirdMotion(maxScroll);
    }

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