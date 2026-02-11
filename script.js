const card = document.getElementById("card");
const noBtn = document.getElementById("noBtn");
const yesBtn = document.getElementById("yesBtn");
const question = document.getElementById("question");
const gif = document.getElementById("gif");

// Two GIFs
const waitingGif = "https://raw.githubusercontent.com/DzarelDeveloper/Img/main/gifyou.webp";
const yesGif     = "https://raw.githubusercontent.com/DzarelDeveloper/Img/main/gif.webp";
gif.src = waitingGif;

yesBtn.addEventListener("click", () => {
  question.textContent = "Aaaaa, I knew you would sa yes!";
  gif.src = yesGif;
});

// Default button placement (side-by-side at bottom, centered)
let home = { yesX: 0, yesY: 0, noX: 0, noY: 0 };

function setHomePositions() {
  const cardRect = card.getBoundingClientRect();

  const btnW = noBtn.offsetWidth;
  const btnH = noBtn.offsetHeight;

  // Card padding (match CSS clamp roughly; safe to compute dynamically instead)
  const cardStyle = getComputedStyle(card);
  const pad = parseFloat(cardStyle.paddingLeft) || 24;

  const gap = Math.max(18, Math.round(btnW * 0.18)); // responsive gap between buttons

  const groupW = btnW * 2 + gap;
  const startX = Math.round((cardRect.width - groupW) / 2);

  const y = Math.round(cardRect.height - pad - btnH);

  home.yesX = startX;
  home.yesY = y;

  home.noX = startX + btnW + gap;
  home.noY = y;

  yesBtn.style.left = home.yesX + "px";
  yesBtn.style.top  = home.yesY + "px";

  noBtn.style.left = home.noX + "px";
  noBtn.style.top  = home.noY + "px";
}

function goHome() {
  noBtn.style.left = home.noX + "px";
  noBtn.style.top  = home.noY + "px";
}

requestAnimationFrame(() => {
  setHomePositions();
  goHome();
});

window.addEventListener("resize", () => {
  setHomePositions();
  goHome();
});

// Better on phones when rotating
window.addEventListener("orientationchange", () => {
  setTimeout(() => {
    setHomePositions();
    goHome();
  }, 150);
});

// Safe movement inside the card
function moveNoSafe() {
  const cardRect = card.getBoundingClientRect();

  const btnW = noBtn.offsetWidth;
  const btnH = noBtn.offsetHeight;

  const cardStyle = getComputedStyle(card);
  const pad = parseFloat(cardStyle.paddingLeft) || 24;

  // Keep away from edges, title, and bottom button area
  const safePadding = Math.max(12, Math.round(btnW * 0.08));
  const topSafe = Math.max(70, Math.round(cardRect.height * 0.12));
  const bottomSafe = Math.max(btnH + pad + 18, Math.round(cardRect.height * 0.18));

  const minX = safePadding;
  const maxX = cardRect.width - btnW - safePadding;

  const minY = topSafe;
  const maxY = cardRect.height - btnH - bottomSafe;

  if (maxY <= minY) {
    goHome();
    return;
  }

  let x, y;
  let tries = 0;

  // Avoid landing close to Yes
  do {
    x = Math.floor(Math.random() * (maxX - minX + 1)) + minX;
    y = Math.floor(Math.random() * (maxY - minY + 1)) + minY;
    tries++;
  } while (tries < 30 && Math.hypot(x - home.yesX, y - home.yesY) < btnW * 1.1);

  noBtn.style.left = x + "px";
  noBtn.style.top  = y + "px";
}

function distToNo(e) {
  const r = noBtn.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  return Math.hypot(e.clientX - cx, e.clientY - cy);
}

// Mouse near = repel (desktop)
card.addEventListener("mousemove", (e) => {
  const repelRadius = Math.max(120, noBtn.offsetWidth * 0.75);
  if (distToNo(e) < repelRadius) moveNoSafe();
});

// Leaving the white frame/card returns No to default
card.addEventListener("mouseleave", () => {
  goHome();
});

// Mobile/touch: escape on tap, then return
noBtn.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  moveNoSafe();
  setTimeout(goHome, 450);
});
