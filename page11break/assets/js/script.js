document.addEventListener("DOMContentLoaded", () => {
    const items = document.querySelectorAll(".sketch-row .sketch-item");
    items.forEach((item) => {
        item.style.transform = "none";
    });
});