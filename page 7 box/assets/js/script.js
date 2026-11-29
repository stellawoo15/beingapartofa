/*document.addEventListener("DOMContentLoaded", () => {
    const closedBox = document.querySelector(".closedbox");
    const openedBox = document.querySelector(".openedbox");
    const bird = document.querySelector(".bird");
    const galleryImgs = document.querySelectorAll(".gallery-img");
    const Note = document.querySelector(".note");

    if (!closedBox || !openedBox || !bird) return;

    let isOpened = false;

    closedBox.addEventListener("click", () => {
        if (isOpened) return;
        isOpened = true;

        closedBox.classList.add("is-hidden");
        openedBox.classList.add("is-visible");
        bird.classList.add("is-visible");

        const delays = [300, 500, 1200, 1800, 2000]; // 1~5번 이미지 각각의 등장 시간(ms)

        galleryImgs.forEach((img, idx) => {
            setTimeout(() => {
                img.classList.add("is-visible");
            }, delays[idx] ?? idx * 400);
        });

        if (Note) {
            const lastDelay = delays[galleryImgs.length - 1] ?? 2000;
            setTimeout(() => {
                Note.classList.add("is-visible");
            }, lastDelay + 350); // image5(2000ms) 등장 후 0.35초(350ms) 뒤 텍스트 등장
        }
    });
});
*/

document.addEventListener("DOMContentLoaded", () => {
    const closedBox = document.querySelector(".closedbox");
    const openedBox = document.querySelector(".openedbox");
    const bird = document.querySelector(".bird");
    const galleryImgs = document.querySelectorAll(".gallery-img");
    const noteEl = document.querySelector(".note");

    if (!closedBox || !openedBox || !bird) return;

    let isOpened = false;
    let isTypingStarted = false;

    function startNoteTyping() {
        if (!noteEl || isTypingStarted) return;
        isTypingStarted = true;

        noteEl.classList.add("is-visible");

        const markEl = noteEl.querySelector("mark");
        const sourceContainer = markEl || noteEl;
        const rawHTML = sourceContainer.innerHTML.trim();

        noteEl.innerHTML = "";

        let targetContainer = noteEl;
        if (markEl) {
            const freshMark = document.createElement("mark");
            freshMark.className = markEl.className;
            noteEl.appendChild(freshMark);
            targetContainer = freshMark;
        }

        // 커서 요소 생성 (page 5 moon 방식)
        const cursorEl = document.createElement("span");
        cursorEl.className = "typing-cursor";
        cursorEl.textContent = "|";
        targetContainer.appendChild(cursorEl);

        const tokens = rawHTML
            .replace(/\n\s*/g, "")
            .split(/(<br\s*\/?>)/gi)
            .flatMap((part) => {
                if (/^<br\s*\/?>$/i.test(part)) return ["<br>"];
                return [...part];
            });

        let index = 0;
        const typingSpeed = 120;

        function typeNext() {
            if (index >= tokens.length) {
                // 타이핑 완료 후 커서를 남기려면 그대로 두고, 사라지게 하려면 아래 주석 해제
                // cursorEl.remove();
                return;
            }

            const current = tokens[index];

            if (current === "<br>") {
                const brEl = document.createElement("br");
                targetContainer.insertBefore(brEl, cursorEl);
            } else {
                const textNode = document.createTextNode(current);
                targetContainer.insertBefore(textNode, cursorEl);
            }

            index++;
            const delay = current === "<br>" ? 400 : typingSpeed;
            setTimeout(typeNext, delay);
        }

        setTimeout(typeNext, 200);
    }

    closedBox.addEventListener("click", () => {
        if (isOpened) return;
        isOpened = true;

        closedBox.classList.add("is-hidden");
        openedBox.classList.add("is-visible");
        bird.classList.add("is-visible");

        const delays = [300, 500, 1200, 1800, 2000]; // 1~5번 이미지 각각의 등장 시간(ms)

        galleryImgs.forEach((img, idx) => {
            setTimeout(() => {
                img.classList.add("is-visible");
            }, delays[idx] ?? idx * 400);
        });

        if (noteEl) {
            const lastDelay = delays[galleryImgs.length - 1] ?? 2000;
            setTimeout(() => {
                startNoteTyping();
            }, lastDelay + 350); // image5 등장 후 0.35초 뒤 타이핑 시작
        }
    });
});