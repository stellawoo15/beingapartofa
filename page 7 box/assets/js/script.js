document.addEventListener("DOMContentLoaded", () => {
    const closedBox = document.querySelector(".closedbox");
    const openedBox = document.querySelector(".openedbox");
    const bird = document.querySelector(".bird");

    if (!closedBox || !openedBox || !bird) return;

    closedBox.addEventListener("click", () => {
        closedBox.classList.add("is-hidden");
        openedBox.classList.add("is-visible");
        bird.classList.add("is-visible");
    });
});