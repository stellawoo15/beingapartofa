document.addEventListener("DOMContentLoaded", () => {
    const mask = document.querySelector(".eye-lineup-mask");
    const lineup = document.querySelector(".eye-lineup");
    const moon = document.querySelector(".eye-item--2");
    const eyeText = document.querySelector(".eye-text");
    const eyeTextAfter = document.querySelector(".eye-text-after");
    if (!mask || !lineup) return;

    const stepPx = 40; // 한 번에 이동할 거리
    const stepInterval = 400; // 각 이동 간격(ms)

    const rawStartX = -window.innerWidth;
    const totalSteps = Math.max(1, Math.ceil(Math.abs(rawStartX) / stepPx));
    const startX = -(totalSteps * stepPx);

    let currentStep = 0;
    lineup.style.transform = `translateX(${startX}px)`;

    requestAnimationFrame(() => {
        lineup.classList.add("is-visible");
    });

    const timer = setInterval(() => {
        currentStep += 1;
        const nextX = Math.min(0, startX + currentStep * stepPx);
        lineup.style.transform = `translateX(${nextX}px)`;

        if (nextX >= 0 || currentStep >= totalSteps) {
            lineup.style.transform = "translateX(0px)";
            clearInterval(timer);

            setTimeout(() => {
                mask.classList.add("is-dropping");

                // eye-item들의 낙하/이동이 완료된 뒤 텍스트 교체
                setTimeout(() => {
                    if (eyeText) eyeText.classList.add("is-fading-out");
                    if (eyeTextAfter) eyeTextAfter.classList.add("is-visible");
                }, 5900);
            }, 350);
        }
    }, stepInterval);

   // 노란색 달(.eye-item--2) 클릭 시 새 이미지로 교체 + 화면 중앙 이동 + 10% 축소
    if (moon) {
        const nextMoonSrc = "https://d2w9rnfcy7mm78.cloudfront.net/54277581/original_955a87075897a51b20667785ac7d79a2.png?1797149975?bc=0";

        const moveToCenter = () => {
            const rect = moon.getBoundingClientRect();
            const currentCenterX = rect.left + rect.width / 2;
            const currentCenterY = rect.top + rect.height / 2;

            const viewportCenterX = window.innerWidth / 2;
            const viewportCenterY = window.innerHeight / 2;

            const deltaX = viewportCenterX - currentCenterX;
            const deltaY = viewportCenterY - currentCenterY;

            moon.style.setProperty("--fly-x", `${deltaX}px`);
            moon.style.setProperty("--fly-y", `${deltaY}px`);
            moon.classList.add("is-selected");
        };

        moon.addEventListener("click", () => {
            if (moon.src === nextMoonSrc) {
                moveToCenter();
                return;
            }

            moon.onload = () => {
                moveToCenter();
            };
            moon.src = nextMoonSrc;
        });
    }

});
