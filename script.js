/* ============================================================
   EDIT ME: put her photos in assets/photos/ and list them here.
   The song goes in assets/music.mp3
   ============================================================ */
const PHOTOS = [
  { src: "assets/photos/5.jpg", caption: "Beautiful since day one" },
  { src: "assets/photos/7.jpg", caption: "That smile undoes me every time" },
  { src: "assets/photos/8.jpg", caption: "Prettier than every flower" },
  { src: "assets/photos/4.jpg", caption: "Side by side, always" },
  { src: "assets/photos/2.jpg", caption: "One hour and forty-one minutes with you" },
  { src: "assets/photos/1.jpg", caption: "Your words, kept forever" },
];
const PLACEHOLDERS = [
  "Your prettiest photo goes here",
  "And another favourite moment",
  "Every picture of you is my favourite",
  "One more memory with you",
  "Forever to go, my love",
];
const TYPEWRITER_LINES = [
  "To the girl who makes every day feel like a celebration...",
  "I love you more than yesterday, and less than tomorrow.",
  "This little corner of the internet belongs to you, Nehal.",
];

/* ---------- floating hearts ---------- */
const canvas = document.getElementById("hearts-canvas");
const ctx = canvas.getContext("2d");
let hearts = [];
function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener("resize", resize); resize();

function spawnHeart(x, y, burst) {
  hearts.push({
    x: x ?? Math.random() * canvas.width,
    y: y ?? canvas.height + 30,
    size: burst ? 12 + Math.random() * 20 : 8 + Math.random() * 16,
    speed: burst ? -(1.6 + Math.random() * 2.6) : -(0.35 + Math.random() * 0.8),
    drift: (Math.random() - 0.5) * (burst ? 3.4 : 0.7),
    sway: Math.random() * Math.PI * 2,
    alpha: 0.25 + Math.random() * 0.55,
    hue: 335 + Math.random() * 25,
  });
}
function drawHeart(h) {
  const s = h.size / 16;
  ctx.save();
  ctx.translate(h.x + Math.sin(h.sway) * 14, h.y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-9, -4, -4, -12, 0, -6);
  ctx.bezierCurveTo(4, -12, 9, -4, 0, 5);
  ctx.fillStyle = `hsla(${h.hue}, 90%, 72%, ${h.alpha})`;
  ctx.shadowColor = "rgba(255,92,138,.8)";
  ctx.shadowBlur = 12;
  ctx.fill();
  ctx.restore();
}
let frame = 0;
(function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (frame++ % 26 === 0 && hearts.length < 70) spawnHeart();
  hearts = hearts.filter(h => h.y > -50);
  for (const h of hearts) { h.y += h.speed; h.x += h.drift; h.sway += 0.02; drawHeart(h); }
  requestAnimationFrame(animate);
})();

/* ---------- intro + music ---------- */
const song = document.getElementById("song");
const toggle = document.getElementById("music-toggle");
let siteOpened = false;
function lightUpSite(x, y) {
  if (siteOpened) return;
  siteOpened = true;
  song.play().catch(() => {});
  const intro = document.getElementById("intro");
  intro.classList.add("lit");
  for (let i = 0; i < 90; i++)
    spawnHeart(Math.random() * canvas.width, canvas.height * (0.15 + Math.random() * 0.8), true);
  setTimeout(() => {
    intro.classList.add("fade");
    document.getElementById("site").classList.remove("hidden");
    toggle.classList.remove("hidden");
    typeLoop();
    window.scrollTo(0, 0);
  }, 1150);
}
document.getElementById("open-btn").addEventListener("click", e => lightUpSite(e.clientX, e.clientY));
toggle.addEventListener("click", () => {
  if (song.paused) { song.play(); toggle.classList.remove("muted"); }
  else { song.pause(); toggle.classList.add("muted"); }
});

/* ---------- typewriter ---------- */
const typeEl = document.getElementById("typewriter");
async function typeLoop() {
  for (let i = 0; ; i = (i + 1) % TYPEWRITER_LINES.length) {
    const line = TYPEWRITER_LINES[i];
    for (let c = 0; c <= line.length; c++) { typeEl.textContent = line.slice(0, c); await wait(42); }
    await wait(2400);
    for (let c = line.length; c >= 0; c--) { typeEl.textContent = line.slice(0, c); await wait(16); }
    await wait(350);
  }
}
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- polaroid album ---------- */
const albumImg = document.getElementById("album-img");
const albumCaption = document.getElementById("album-caption");
const polaroid = document.getElementById("polaroid");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const indicator = document.getElementById("page-indicator");
const thumbsEl = document.getElementById("thumbs");
let current = 0;
const albumMessage = document.getElementById("album-message");
function showPhoto(i) {
  current = Math.max(-1, Math.min(PHOTOS.length - 1, i));
  const isMessage = current === -1;
  albumImg.classList.toggle("hidden", isMessage);
  albumCaption.classList.toggle("hidden", isMessage);
  albumMessage.classList.toggle("hidden", !isMessage);
  if (isMessage) {
    polaroid.classList.remove("flip"); void polaroid.offsetWidth; polaroid.classList.add("flip");
    indicator.textContent = `1 / ${PHOTOS.length + 1}`;
    [...thumbsEl.children].forEach(t => t.classList.remove("active"));
    return;
  }
  polaroid.classList.remove("flip"); void polaroid.offsetWidth; polaroid.classList.add("flip");
  albumImg.src = PHOTOS[current].src;
  albumCaption.textContent = PHOTOS[current].caption;
  indicator.textContent = `${current + 2} / ${PHOTOS.length + 1}`;
  [...thumbsEl.children].forEach((t, j) => t.classList.toggle("active", j === current));
}
PHOTOS.forEach((p, i) => {
  const t = document.createElement("img");
  t.src = p.src; t.alt = p.caption;
  t.addEventListener("click", () => showPhoto(i));
  thumbsEl.appendChild(t);
});
prevBtn.addEventListener("click", () => showPhoto(current - 1));
nextBtn.addEventListener("click", () => showPhoto(current + 1));
polaroid.addEventListener("click", () => showPhoto(current + 1));
let touchX = null;
polaroid.addEventListener("touchstart", e => touchX = e.touches[0].clientX, { passive: true });
polaroid.addEventListener("touchend", e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 42) showPhoto(current + (dx < 0 ? 1 : -1));
  touchX = null;
}, { passive: true });
showPhoto(-1);


/* ---------- heart burst ---------- */
document.getElementById("burst-btn").addEventListener("click", e => {
  for (let i = 0; i < 55; i++) spawnHeart(e.clientX, e.clientY, true);
});

/* ---------- cake candles ---------- */
const candlesEl = document.getElementById("candles");
let lit = 5;
for (let i = 0; i < 5; i++) {
  const c = document.createElement("div");
  c.className = "candle";
  c.addEventListener("click", () => {
    if (c.classList.contains("out")) return;
    c.classList.add("out");
    if (--lit === 0) {
      document.getElementById("wish-msg").textContent =
        "Your wish is on its way, Nehal. Happy birthday, my love!";
      for (let j = 0; j < 80; j++)
        spawnHeart(Math.random() * canvas.width, canvas.height * (0.2 + Math.random() * 0.6), true);
    }
  });
  candlesEl.appendChild(c);
}

/* ---------- balloons ---------- */
const WISHES = [
  "A year as beautiful as your smile",
  "Every dream you whispered, coming true",
  "Health, laughter, and endless cake",
  "Adventures with me by your side",
  "Love that grows louder every day",
  "All the happiness you give, returned to you",
];
const COLORS = ["#ff5c8a", "#c9184a", "#ff8fab", "#f3c98b", "#b565d8", "#ff7096"];
const balloonsEl = document.getElementById("balloons");
WISHES.forEach((wish, i) => {
  const b = document.createElement("button");
  b.className = "balloon";
  b.textContent = "?";
  b.style.background = `radial-gradient(circle at 32% 28%, rgba(255,255,255,.55), ${COLORS[i]} 62%)`;
  b.addEventListener("click", () => {
    b.classList.add("popped");
    document.getElementById("balloon-msg").textContent = wish;
    const r = b.getBoundingClientRect();
    for (let j = 0; j < 16; j++) spawnHeart(r.left + r.width / 2, r.top + r.height / 2, true);
  });
  balloonsEl.appendChild(b);
});

/* ---------- open-when envelopes ---------- */
const LETTERS = [
  ["Open when you miss me", "Close your eyes and remember: somewhere, right now, I am thinking of you and smiling like an idiot. Distance means so little when someone means so much."],
  ["Open when you are sad", "Hey, beautiful. Bad days end, but my love for you does not. Lean on me, cry if you need to, and let me remind you how strong and loved you are."],
  ["Open when you cannot sleep", "Imagine my voice telling you about my day until your eyes get heavy. Sleep well, my love. I will be in your dreams, probably making you laugh."],
  ["Open on our next anniversary", "Another year of us. Thank you for choosing me every single day. I would find you and choose you in every lifetime, Nehal."],
];
const envEl = document.getElementById("envelopes");
LETTERS.forEach(([title, body]) => {
  const e = document.createElement("button");
  e.className = "envelope";
  e.innerHTML = `<span class="seal">&#10084;</span><h3>${title}</h3><p>${body}</p>`;
  e.addEventListener("click", () => e.classList.toggle("open"));
  envEl.appendChild(e);
});

/* ---------- falling petals mixed with hearts ---------- */
setInterval(() => { if (hearts.length < 80) spawnHeart(Math.random() * canvas.width, -20, false), hearts[hearts.length-1].speed = 0.5 + Math.random() * 0.9; }, 900);

/* ---------- love jar ---------- */
const NOTES = [
  "You are my favourite hello and my hardest goodbye.",
  "In a sea of people, my eyes will always search for you.",
  "Loving you was never a choice. It was destiny.",
  "You make my heart smile in ways words cannot explain.",
  "Every love story is beautiful, but ours is my favourite.",
  "Home is wherever you laugh, Nehal.",
];
let noteIdx = -1;
document.getElementById("jar").addEventListener("click", e => {
  let n; do { n = Math.floor(Math.random() * NOTES.length); } while (n === noteIdx);
  noteIdx = n;
  document.getElementById("jar-msg").textContent = NOTES[n];
  for (let j = 0; j < 18; j++) spawnHeart(e.clientX, e.clientY, true);
});

/* ---------- countdown to next 29 December ---------- */
const cdEl = document.getElementById("countdown");
function tickCountdown() {
  const now = new Date();
  let target = new Date(now.getFullYear(), 11, 29);
  if (target <= now) target = new Date(now.getFullYear() + 1, 11, 29);
  let diff = Math.floor((target - now) / 1000);
  const d = Math.floor(diff / 86400); diff %= 86400;
  const h = Math.floor(diff / 3600); diff %= 3600;
  const m = Math.floor(diff / 60); const s = diff % 60;
  cdEl.innerHTML = [[d,"Days"],[h,"Hours"],[m,"Minutes"],[s,"Seconds"]]
    .map(([v,l]) => `<div><b>${v}</b><span>${l}</span></div>`).join("");
}
tickCountdown(); setInterval(tickCountdown, 1000);

/* ---------- gift finale ---------- */
document.getElementById("gift").addEventListener("click", function (e) {
  this.classList.add("open");
  document.getElementById("gift-msg").textContent =
    "Inside is my heart. It has been yours all along, Nehal. Happy birthday!";
  for (let j = 0; j < 90; j++)
    spawnHeart(Math.random() * canvas.width, canvas.height * (0.25 + Math.random() * 0.65), true);
});

/* ---------- scratch card ---------- */
(function () {
  const c = document.getElementById("scratch");
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 640, 300);
  grad.addColorStop(0, "#ff8fab"); grad.addColorStop(1, "#c9184a");
  g.fillStyle = grad; g.fillRect(0, 0, 640, 300);
  g.fillStyle = "#fff"; g.font = "600 34px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("Scratch here, Nehal", 320, 158);
  g.globalCompositeOperation = "destination-out";
  let down = false;
  const scratchAt = e => {
    const r = c.getBoundingClientRect();
    const x = (e.clientX - r.left) * (640 / r.width);
    const y = (e.clientY - r.top) * (300 / r.height);
    g.beginPath(); g.arc(x, y, 42, 0, Math.PI * 2); g.fill();
  };
  c.addEventListener("pointerdown", e => { down = true; scratchAt(e); });
  c.addEventListener("pointermove", e => { if (down) scratchAt(e); });
  addEventListener("pointerup", () => down = false);
})();

/* ---------- scroll reveal ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) e.target.classList.add("shown");
}), { threshold: 0.12 });
document.querySelectorAll("section").forEach(s => io.observe(s));

/* ---------- untie the ribbon, open the album ---------- */
document.getElementById("album-cover").addEventListener("click", function (e) {
  this.classList.add("untied");
  for (let j = 0; j < 34; j++) spawnHeart(e.clientX, e.clientY, true);
  setTimeout(() => this.classList.add("open"), 650);
});


/* ---------- prize wheel ---------- */
const PRIZES = ["A big hug", "Your favourite dessert", "A movie night, your pick",
  "Breakfast in bed", "A surprise date", "One wish, anything"];
let wheelDeg = 0, spinning = false;
document.getElementById("spin-btn").addEventListener("click", () => {
  if (spinning) return;
  spinning = true;
  const pick = Math.floor(Math.random() * PRIZES.length);
  wheelDeg += 360 * 6 + (360 - pick * 60 - 30) - (wheelDeg % 360);
  document.getElementById("wheel").style.transform = `rotate(${wheelDeg}deg)`;
  document.getElementById("wheel-msg").textContent = "";
  setTimeout(() => {
    spinning = false;
    document.getElementById("wheel-msg").textContent = `You won: ${PRIZES[pick]}. Claim it from Ali!`;
    for (let j = 0; j < 50; j++)
      spawnHeart(Math.random() * canvas.width, canvas.height * (0.2 + Math.random() * 0.6), true);
  }, 4700);
});

/* ---------- stars ---------- */
(function () {
  const box = document.getElementById("stars");
  for (let i = 0; i < 220; i++) {
    const s = document.createElement("i");
    const size = Math.random() * 2.2 + 0.6;
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;` +
      `width:${size}px;height:${size}px;opacity:${0.35 + Math.random() * 0.65};` +
      `animation-delay:${(Math.random() * 2.4).toFixed(2)}s`;
    box.appendChild(s);
  }
})();
