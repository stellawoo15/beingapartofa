const NEXT_PAGE_URL = "../page10move/index.html"; // 실제 다음 페이지 경로로 변경

async function loadArenaChannel(channelSlug, targetID) {
  const target = document.getElementById(targetID);

  try {
    const response = await fetch(`https://api.are.na/v2/channels/${channelSlug}/contents?per=100`);
    const data = await response.json();

    // 이미지 블록만 골라내기
    const imageBlocks = (data.contents || []).filter(block => block.class === "Image");

    target.innerHTML = "";

    imageBlocks.forEach((block, index) => {
      const imgUrl = block.image?.display?.url || block.image?.original?.url;
      if (!imgUrl) return;

      const link = document.createElement("a");
      link.href = block.source?.url || imgUrl;
      link.target = "_blank";

      const img = document.createElement("img");
      img.src = imgUrl;
      img.alt = block.title || "Are.na image";

      // 제일 마지막 이미지만 지정 (index가 마지막 번호일 때)
      const isLastImage = index === imageBlocks.length - 1;

      if (isLastImage) {
        link.classList.add("is-next-trigger");
        link.removeAttribute("target");
        link.href = NEXT_PAGE_URL;

        const labelEl = document.createElement("span");
        labelEl.className = "next-trigger-label";
        labelEl.textContent = "[다음 섬으로 계속]";
        link.appendChild(labelEl);

        link.addEventListener("click", (e) => {
          e.preventDefault();
          if (window.top && window.top !== window.self) {
            window.top.location.href = NEXT_PAGE_URL;
          } else {
            window.location.href = NEXT_PAGE_URL;
          }
        });
      }



      link.appendChild(img);
      target.appendChild(link);
    });
  } catch (error) {
    console.error(`Failed to load channel ${channelSlug}:`, error);
    target.innerHTML = "<p>이미지를 불러오지 못했습니다.</p>";
  }
}

// 여기 slug와 컨테이너 id를 맞게 넣기
loadArenaChannel("archive-9xxv2eulc3w", "arena-01");