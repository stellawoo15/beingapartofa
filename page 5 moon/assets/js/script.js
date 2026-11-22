document.addEventListener("DOMContentLoaded", () => {
    const collectEl = document.querySelector(".collect");
    if (!collectEl) return;

    const rawHTML = collectEl.innerHTML.trim();
    collectEl.innerHTML = "";

    // 커서 요소 생성
    const cursorEl = document.createElement("span");
    cursorEl.className = "typing-cursor";
    cursorEl.textContent = "|";
    collectEl.appendChild(cursorEl);

    const tokens = rawHTML
        .replace(/\n\s*/g, "")
        .split(/(<br\s*\/?>)/gi)
        .flatMap(part => {
            if (/^<br\s*\/?>$/i.test(part)) return ["<br>"];
            return [...part];
        });

    let index = 0;
    const typingSpeed = 100;

    function typeNext() {
        if (index >= tokens.length) {
            // 타이핑 완료 후 커서를 남기려면 그대로 두고, 사라지게 하려면 아래 주석 해제
            // cursorEl.remove();
            return;
        }

        const current = tokens[index];

        if (current === "<br>") {
            const brEl = document.createElement("br");
            collectEl.insertBefore(brEl, cursorEl);
        } else {
            const textNode = document.createTextNode(current);
            collectEl.insertBefore(textNode, cursorEl);
        }

        index++;
        const delay = current === "<br>" ? 400 : typingSpeed;
        setTimeout(typeNext, delay);
    }

    setTimeout(typeNext, 600);
});