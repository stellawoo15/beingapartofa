document.addEventListener("DOMContentLoaded", () => {
    const targetEl = document.querySelector(".type-target");
    if (!targetEl) return;

    const rawHTML = targetEl.innerHTML.trim();
    targetEl.innerHTML = "";

    const cursorEl = document.createElement("span");
    cursorEl.className = "typing-cursor";
    cursorEl.textContent = "|";
    targetEl.appendChild(cursorEl);

    // <br>, <span ...>, </span> 태그와 일반 텍스트 분리
    const parts = rawHTML
        .replace(/\r\n|\n|\r/g, "")
        .replace(/>\s+</g, "><")
        .split(/(<br\s*\/?>|<span\b[^>]*>|<\/span>)/gi)
        .filter((part) => part !== "");

    const tokens = [];
    let currentSpan = null;

    parts.forEach((part) => {
        if (/^<br\s*\/?>$/i.test(part)) {
            tokens.push({ type: "br", parent: currentSpan });
        } else if (/^<span\b([^>]*)>/i.test(part)) {
            const match = part.match(/^<span\b([^>]*)>/i);
            const spanEl = document.createElement("span");

            if (match && match[1]) {
                const classMatch = match[1].match(/class=["']([^"']+)["']/i);
                const styleMatch = match[1].match(/style=["']([^"']+)["']/i);
                if (classMatch) spanEl.className = classMatch[1];
                if (styleMatch) spanEl.setAttribute("style", styleMatch[1]);
            }

            tokens.push({ type: "openSpan", el: spanEl });
            currentSpan = spanEl;
        } else if (/^<\/span>$/i.test(part)) {
            currentSpan = null;
        } else {
            for (const ch of [...part]) {
                tokens.push({ type: "char", char: ch, parent: currentSpan });
            }
        }
    });

    let index = 0;
    const typingSpeed = 65;

    function typeNext() {
        if (index >= tokens.length) {
            return;
        }

        const token = tokens[index];

        if (token.type === "openSpan") {
            targetEl.insertBefore(token.el, cursorEl);
            index++;
            typeNext();
            return;
        }

        if (token.type === "br") {
            const brEl = document.createElement("br");
            const container = token.parent || targetEl;
            container.appendChild(brEl);
            if (!token.parent) {
                targetEl.insertBefore(brEl, cursorEl);
            }
        } else if (token.type === "char") {
            const textNode = document.createTextNode(token.char);
            if (token.parent) {
                token.parent.appendChild(textNode);
            } else {
                targetEl.insertBefore(textNode, cursorEl);
            }
        }

        index++;
        const delay = token.type === "br" ? 260 : typingSpeed;
        setTimeout(typeNext, delay);
    }

    setTimeout(typeNext, 400);
});

/*
document.addEventListener("DOMContentLoaded", () => {
    const items = document.querySelectorAll(".drift-item");
    if (!items.length) return;

    const rand = (min, max) => Math.random() * (max - min) + min;

    items.forEach((el) => {
        if (el.classList.contains("small-item")) {
            el.style.width = "42px";
        } else {
            el.style.width = `${rand(55, 110).toFixed(0)}px`;
        }

        const fixedRot = el.classList.contains("small-item")
            ? "0deg"
            : `${rand(-18, 18).toFixed(1)}deg`;
        const fixedScale = el.classList.contains("small-item")
            ? "1"
            : rand(0.75, 1.25).toFixed(2);

        let moveTimer = null;
        let isDragging = false;
        let isPinned = false;
        let offsetX = 0;
        let offsetY = 0;

        function clearMoveTimer() {
            if (moveTimer) {
                clearTimeout(moveTimer);
                moveTimer = null;
            }
        }

        function moveSmoothly(isInitial = false) {
            if (isDragging || isPinned) return;

            const x = rand(8, 92).toFixed(1) + "%";
            const y = rand(10, 90).toFixed(1) + "%";
            const rot = rand(-18, 18).toFixed(1) + "deg";
            const scale = el.classList.contains("small-item")
                ? "1"
                : rand(0.75, 1.25).toFixed(2);

            const durSec = rand(5.5, 10.5);
            const moveDur = durSec.toFixed(2) + "s";

            if (isInitial) {
                el.style.transition = "none";
                el.style.left = x;
                el.style.top = y;
                el.style.transform = `translate(-50%, -50%) rotate(${rot}) scale(${scale})`;

                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        if (!isDragging && !isPinned) {
                            moveSmoothly(false);
                        }
                    });
                });
                return;
            }

            el.style.transition = `left ${moveDur} cubic-bezier(0.37, 0, 0.63, 1), top ${moveDur} cubic-bezier(0.37, 0, 0.63, 1), transform ${moveDur} cubic-bezier(0.37, 0, 0.63, 1)`;
            el.style.left = x;
            el.style.top = y;
            el.style.transform = `translate(-50%, -50%) rotate(${rot}) scale(${scale})`;

            clearMoveTimer();
            moveTimer = setTimeout(() => {
                if (!isDragging && !isPinned) {
                    moveSmoothly(false);
                }
            }, durSec * 1000 * 0.88);
        }
let startClientX = 0;
let startClientY = 0;
let startLeftPx = 0;
let startTopPx = 0;

        el.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            clearMoveTimer();

            isDragging = true;
            isPinned = false;
            el.classList.remove("is-pinned");
            el.classList.add("is-dragging");

            const rect = el.getBoundingClientRect();
            startLeftPx = rect.left + rect.width / 2;
            startTopPx = rect.top + rect.height / 2;

            startClientX = e.clientX;
            startClientY = e.clientY;

            el.style.transitionProperty = "none";
            el.style.transitionDuration = "0s";
            el.style.left = `${startLeftPx}px`;
            el.style.top = `${startTopPx}px`;
            el.style.transform = `translate(-50%, -50%) rotate(${fixedRot}) scale(${fixedScale})`;

            el.setPointerCapture(e.pointerId);
        });

        el.addEventListener("pointermove", (e) => {
            if (!isDragging) return;

            const deltaX = e.clientX - startClientX;
            const deltaY = e.clientY - startClientY;

            el.style.left = `${startLeftPx + deltaX}px`;
            el.style.top = `${startTopPx + deltaY}px`;
        });

        function finishDrag(e) {
            if (!isDragging) return;
            isDragging = false;
            isPinned = true;

            el.classList.remove("is-dragging");
            el.classList.add("is-pinned");
            el.style.transition = "none";
            clearMoveTimer();

            if (e && el.hasPointerCapture(e.pointerId)) {
                el.releasePointerCapture(e.pointerId);
            }
        }

        el.addEventListener("pointerup", finishDrag);
        el.addEventListener("pointercancel", finishDrag);

        el.addEventListener("dblclick", () => {
            if (!isPinned) return;
            isPinned = false;
            el.classList.remove("is-pinned");
            moveSmoothly(false);
        });

        moveSmoothly(true);
    });
});
*/

document.addEventListener("DOMContentLoaded", () => {
    const items = document.querySelectorAll(".drift-item");
    if (!items.length) return;


    const NEXT_PAGE_URL = "../page 7 box/index.html";
    const REQUIRED_PIN_COUNT = 5;

    let hasNavigated = false;
    let navTimer = null;

    const rand = (min, max) => Math.random() * (max - min) + min;

    function checkCompletion() {
        if (hasNavigated) return;

        const pinnedCount = document.querySelectorAll(".drift-item.is-pinned").length;

        if (pinnedCount >= REQUIRED_PIN_COUNT) {
            if (!navTimer) {
                navTimer = setTimeout(() => {
                    const currentPinned = document.querySelectorAll(".drift-item.is-pinned").length;
                    if (currentPinned >= REQUIRED_PIN_COUNT && !hasNavigated) {
                        hasNavigated = true;
                        window.location.href = NEXT_PAGE_URL;
                    }
                }, 600);
            }
        } else if (navTimer) {
            clearTimeout(navTimer);
            navTimer = null;
        }
    }

    items.forEach((el) => {
        if (el.classList.contains("small-item")) {
            el.style.width = "42px";
        } else {
            el.style.width = `${rand(55, 110).toFixed(0)}px`;
        }

        const fixedRot = el.classList.contains("small-item")
            ? "0deg"
            : `${rand(-18, 18).toFixed(1)}deg`;
        const fixedScale = el.classList.contains("small-item")
            ? "1"
            : rand(0.75, 1.25).toFixed(2);

        let moveTimer = null;
        let isDragging = false;
        let isPinned = false;
        let grabOffsetX = 0;
        let grabOffsetY = 0;

        function clearMoveTimer() {
            if (moveTimer) {
                clearTimeout(moveTimer);
                moveTimer = null;
            }
        }

        function moveSmoothly(isInitial = false) {
            if (isDragging || isPinned || hasNavigated) return;

            const x = rand(8, 92).toFixed(1) + "%";
            const y = rand(10, 90).toFixed(1) + "%";
            const rot = rand(-18, 18).toFixed(1) + "deg";
            const scale = el.classList.contains("small-item")
                ? "1"
                : rand(0.75, 1.25).toFixed(2);

            const durSec = rand(5.5, 10.5);
            const moveDur = durSec.toFixed(2) + "s";

            if (isInitial) {
                el.style.transition = "none";
                el.style.left = x;
                el.style.top = y;
                el.style.transform = `translate(-50%, -50%) rotate(${rot}) scale(${scale})`;

                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        if (!isDragging && !isPinned && !hasNavigated) {
                            moveSmoothly(false);
                        }
                    });
                });
                return;
            }

            el.style.transition = `left ${moveDur} cubic-bezier(0.37, 0, 0.63, 1), top ${moveDur} cubic-bezier(0.37, 0, 0.63, 1), transform ${moveDur} cubic-bezier(0.37, 0, 0.63, 1)`;
            el.style.left = x;
            el.style.top = y;
            el.style.transform = `translate(-50%, -50%) rotate(${rot}) scale(${scale})`;

            clearMoveTimer();
            moveTimer = setTimeout(() => {
                if (!isDragging && !isPinned && !hasNavigated) {
                    moveSmoothly(false);
                }
            }, durSec * 1000 * 0.88);
        }

        el.addEventListener("pointerdown", (e) => {
            if (hasNavigated) return;
            if (e.button !== 0 && e.pointerType === "mouse") return;
            e.preventDefault();
            clearMoveTimer();

            isDragging = true;
            isPinned = false;
            el.classList.remove("is-pinned");
            el.classList.add("is-dragging");
            checkCompletion();

            const rect = el.getBoundingClientRect();
            const currentCenterX = rect.left + rect.width / 2;
            const currentCenterY = rect.top + rect.height / 2;

            grabOffsetX = e.clientX - currentCenterX;
            grabOffsetY = e.clientY - currentCenterY;

            el.style.transition = "none";
            el.style.left = `${currentCenterX}px`;
            el.style.top = `${currentCenterY}px`;
            el.style.transform = `translate(-50%, -50%) rotate(${fixedRot}) scale(${fixedScale})`;

            el.setPointerCapture(e.pointerId);
        });

        el.addEventListener("pointermove", (e) => {
            if (!isDragging || hasNavigated) return;

            const targetX = e.clientX - grabOffsetX;
            const targetY = e.clientY - grabOffsetY;

            el.style.left = `${targetX}px`;
            el.style.top = `${targetY}px`;
        });

        function finishDrag(e) {
            if (!isDragging) return;
            isDragging = false;
            isPinned = true;

            el.classList.remove("is-dragging");
            el.classList.add("is-pinned");
            el.style.transition = "none";
            clearMoveTimer();

            if (e && el.hasPointerCapture(e.pointerId)) {
                el.releasePointerCapture(e.pointerId);
            }

            checkCompletion();
        }

        el.addEventListener("pointerup", finishDrag);
        el.addEventListener("pointercancel", finishDrag);

        el.addEventListener("dblclick", () => {
            if (!isPinned || hasNavigated) return;
            isPinned = false;
            el.classList.remove("is-pinned");
            checkCompletion();
            moveSmoothly(false);
        });

        moveSmoothly(true);
    });
});




