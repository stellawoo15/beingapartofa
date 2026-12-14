const stage = document.querySelector(".motion-stage");
const caption = document.querySelector(".motion-caption");
const plug = document.querySelector(".plug2");
const light = document.querySelector(".light");
const cordSvg = document.querySelector(".cord-svg");
const cordPath = document.getElementById("cordPath");
const cordTip = document.getElementById("cordTip");

const CAPTION_OFF = ": 너무 어두워 .. 불을 켜볼까?";
const CAPTION_ON = "좋아! 이제 주변을 둘러볼 수 있어";

const SNAP_DISTANCE = 45;

let isDragging = false;
let isPlugged = false;
let tipX = null;
let tipY = null;
let initialized = false;

function getPlugTargetPoint() {
  const stageRect = stage.getBoundingClientRect();
  const plugRect = plug.getBoundingClientRect();
  return {
    x: plugRect.left + plugRect.width * 0.5 - stageRect.left,
    y: plugRect.top + plugRect.height * 0.5 - stageRect.top
  };
}

function initTipPosition() {
  if (!stage || !plug || initialized) return;
  const stageRect = stage.getBoundingClientRect();
  if (stageRect.width === 0 || stageRect.height === 0) return;

  const plugRect = plug.getBoundingClientRect();
  const lightRect = light.getBoundingClientRect();

  // 초기 가로 위치: plug2 오른쪽에서 얼마나 떨어질지 (숫자 키우면 오른쪽으로 이동)
  tipX = plugRect.right - stageRect.left + 36;

  // 초기 세로 위치: 조명 하단 높이에 맞추려면 아래처럼, 바닥 쪽이면 stageRect.height * 0.79 유지
  tipY = lightRect.bottom - stageRect.top - 6;

  initialized = true;
}


function renderTipAndCord() {
  if (!stage || !plug || !light || !cordPath || !cordTip) return;
  if (!initialized) initTipPosition();

  const stageRect = stage.getBoundingClientRect();
  if (stageRect.width === 0 || stageRect.height === 0) return;

  // SVG 좌표계와 스타일을 JS에서도 확실히 지정
  if (cordSvg) {
    cordSvg.setAttribute("viewBox", `0 0 ${stageRect.width} ${stageRect.height}`);
  }
  cordPath.setAttribute("fill", "none");
  cordPath.setAttribute("stroke", "#ffffff"); // 원하는 줄 색으로 변경 가능
  cordPath.setAttribute("stroke-width", "4");

  // 핸들 위치 반영
  cordTip.style.left = `${tipX}px`;
  cordTip.style.top = `${tipY}px`;
  cordTip.style.bottom = "auto";

  const lightRect = light.getBoundingClientRect();

  // 전선 시작점: 조명 하단 받침대 부근
  const startX = lightRect.left + lightRect.width * 0.42 - stageRect.left;
  const startY = lightRect.bottom - stageRect.top - 6;

  // 전선 끝점: 드래그 중인 줄의 맨 왼쪽 끝
const tipRect = cordTip.getBoundingClientRect();

  // 전선 끝점: 핸들 이미지의 오른쪽/중심 부근에 선이 연결되도록 오프셋 조절
  const endX = tipRect.right - stageRect.left - 4; // 좌/우 미세조절 (-10 ~ +10)
  const endY = tipRect.top + tipRect.height * 0.5 - stageRect.top; // 위/아래 미세조절

  const dx = endX - startX;
  const dy = endY - startY;

  const cp1x = startX + dx * 0.32;
  const cp1y = Math.max(startY, endY) + 75;

  const cp2x = startX + dx * 0.72;
  const cp2y = endY + Math.min(-25, dy * 0.2 - 25);

  const d = `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`;
  cordPath.setAttribute("d", d);
}

function setPluggedState(plugged) {
  isPlugged = plugged;
  stage?.classList.toggle("is-powered", plugged);
  cordTip?.classList.toggle("is-plugged", plugged);

  if (caption) {
    caption.textContent = plugged ? CAPTION_ON : CAPTION_OFF;
  }
}



function onPointerDown(e) {
  if (!cordTip || !stage) return;
  isDragging = true;
  cordTip.classList.add("is-dragging");
  cordTip.setPointerCapture?.(e.pointerId);
}

function onPointerMove(e) {
  if (!isDragging || !stage || !plug) return;

  const stageRect = stage.getBoundingClientRect();
  let nextX = e.clientX - stageRect.left;
  let nextY = e.clientY - stageRect.top;

  nextX = Math.max(12, Math.min(nextX, stageRect.width - 12));
  nextY = Math.max(12, Math.min(nextY, stageRect.height - 12));

  const target = getPlugTargetPoint();
  const dist = Math.hypot(nextX - target.x, nextY - target.y);

  if (dist <= SNAP_DISTANCE) {
    tipX = target.x;
    tipY = target.y;
    setPluggedState(true);
  } else {
    tipX = nextX;
    tipY = nextY;
    setPluggedState(false);
  }

  renderTipAndCord();
}

function onPointerUp(e) {
  if (!isDragging || !cordTip) return;
  isDragging = false;
  cordTip.classList.remove("is-dragging");
  cordTip.releasePointerCapture?.(e.pointerId);
}

cordTip?.addEventListener("pointerdown", onPointerDown);
window.addEventListener("pointermove", onPointerMove);
window.addEventListener("pointerup", onPointerUp);
window.addEventListener("resize", renderTipAndCord);

window.addEventListener("DOMContentLoaded", () => {
  initTipPosition();
  renderTipAndCord();
});
window.addEventListener("load", () => {
  initTipPosition();
  renderTipAndCord();
});


function setPluggedState(plugged) {
  isPlugged = plugged;
  stage?.classList.toggle("is-powered", plugged);
  document.body.classList.toggle("is-powered", plugged);
  cordTip?.classList.toggle("is-plugged", plugged);

  if (caption) {
    caption.textContent = plugged ? CAPTION_ON : CAPTION_OFF;
  }
}


