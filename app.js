(() => {
"use strict";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(pointer: fine)").matches;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ---------- tiny synth: every sound is made in code ---------- */
let ac = null, muted = localStorage.getItem("zc-muted") === "1";
const soundBtn = $("#soundBtn");
const drawSound = () => { soundBtn.classList.toggle("muted", muted); soundBtn.setAttribute("aria-label", muted ? "Sound off" : "Sound on"); };
drawSound();
soundBtn.onclick = () => { muted = !muted; localStorage.setItem("zc-muted", muted ? "1" : "0"); drawSound(); if (!muted) sfx.pop(); };
function tone(freq, at, len, type = "sine", vol = .06, slide = 1) {
  if (muted) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * slide, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02);
}
const sfx = {
  pop(n = 0) { tone(520 + n * 40, 0, .12, "triangle", .07, 1.9); },
  pick() { tone(660, 0, .08, "triangle", .05); },
  pour(n) { for (let k = 0; k < n * 3; k++) tone(rand(330, 520), k * .06, .06, "sine", .04, 1.5); },
  nope() { tone(200, 0, .12, "triangle", .06, .8); tone(160, .07, .12, "triangle", .05, .8); },
  seal() { tone(1046, 0, .4, "sine", .05); tone(1568, .06, .5, "sine", .04); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * .1, .5, "sine", .06)); },
  meow() { tone(700, 0, .22, "sine", .05, .6); tone(900, .05, .18, "triangle", .03, .7); },
};

/* ---------- little effects ---------- */
function sparks(x, y, colors, n = 12) {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i"); s.className = "spark"; s.style.background = pick(colors);
    s.style.left = x + "px"; s.style.top = y + "px"; document.body.appendChild(s);
    const a = rand(0, Math.PI * 2), d = rand(40, 95);
    s.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 30}px)) scale(.2)`, opacity: 0 }],
      { duration: rand(500, 850), easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => s.remove();
  }
}
function floatText(x, y, text, cls = "plus") {
  const p = document.createElement("span"); p.className = cls; p.textContent = text;
  p.style.left = x + "px"; p.style.top = y + "px"; document.body.appendChild(p);
  p.animate([{ transform: "translate(-50%,-50%) scale(.4)", opacity: 0 }, { transform: "translate(-50%,-90%) scale(1.1)", opacity: 1, offset: .25 },
    { transform: "translate(-50%,-220%) scale(1)", opacity: 0 }], { duration: 900, easing: "ease-out" }).onfinish = () => p.remove();
}
let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2600); }
let bubbleEl;
function say(el, lines) {
  if (bubbleEl) bubbleEl.remove();
  const r = el.getBoundingClientRect(), b = document.createElement("span");
  b.className = "bubble"; b.textContent = pick(lines);
  b.style.left = r.left + r.width / 2 + "px"; b.style.top = r.top + 6 + "px";
  document.body.appendChild(b); bubbleEl = b; setTimeout(() => b.remove(), 1650);
}

/* ---------- characters react ---------- */
const LINES = {
  pamuk: ["Miyav!", "Wanna play?", "Level 9 is my favourite", "Psst, try the mini-game", "I sorted that one!"],
  lokum: ["Tests are passing!", "Fixing a bug…", "Bip bop, it compiles", "One more feature?"],
  marti: ["Got mail?", "I deliver fast!", "Hire Zaid, get sherbet", "Squawk!"],
  hero: ["Çay?", "Ship it!", "One more level…", "Miyav!", "Fresh lokum!", "Afiyet olsun!"],
};
function hook(el, lines, onTap) {
  if (!el) return;
  let last = 0;
  const go = () => { const now = Date.now(); if (now - last < 900) return; last = now; say(el, lines); };
  if (finePointer) el.addEventListener("mouseenter", go);
  el.addEventListener("click", e => { last = 0; go(); sfx.meow(); onTap && onTap(e); });
}
hook($(".peek"), LINES.pamuk);
hook($(".wobble-on-hover"), LINES.lokum);
hook($(".contact__bird"), LINES.marti, () => {
  const b = $(".contact__bird");
  b.animate([{ transform: "translateY(0)" }, { transform: "translateY(-40px) rotate(-10deg)" }, { transform: "translateY(0)" }], { duration: 600, easing: "cubic-bezier(.3,1.6,.5,1)" });
});
const frame = $("#heroFrame");
frame.addEventListener("click", e => {
  for (let i = 0; i < 5; i++) {
    const h = document.createElement("span"); h.className = "heart"; h.textContent = pick(["♥", "♥", "✿", "★"]);
    h.style.color = pick(["#e9709f", "#d6453d", "#ffcf5a", "#4fae8c"]);
    h.style.left = e.clientX + "px"; h.style.top = e.clientY + "px"; document.body.appendChild(h);
    const dx = rand(-60, 60), dy = rand(-110, -60);
    h.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.1) rotate(${rand(-30, 30)}deg)`, opacity: 0 }],
      { duration: rand(700, 1100), easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => h.remove();
  }
  sfx.meow();
  const b = document.createElement("span"); b.className = "bubble"; b.textContent = pick(LINES.hero);
  b.style.left = e.clientX + "px"; b.style.top = e.clientY - 20 + "px"; if (bubbleEl) bubbleEl.remove(); bubbleEl = b;
  document.body.appendChild(b); setTimeout(() => b.remove(), 1650);
});

/* ---------- poppable tiles in the hero ---------- */
const TILE_COLORS = [["#ef8fb4", "#fde6ef"], ["#4f7fd9", "#bfe3f2"], ["#f39a3c", "#ffd9a8"], ["#d6453d", "#ffb3a8"], ["#f6c445", "#fff1cc"], ["#6fcf97", "#d8f5e6"]];
const SPOTS = [[4, 93], [16, 97], [30, 92], [74, 95], [86, 90], [97, 97], [98, 14], [46, 12]];
const floaters = $("#floaters");
let popped = 0;
const scoreEl = $("#score");
function spawn(spot, kind, fresh) {
  const b = document.createElement("button");
  b.className = "tile" + (fresh ? " in" : ""); b.type = "button"; b.setAttribute("aria-label", "Pop tile");
  b.style.left = `calc(${spot[0]}% - 31px)`; b.style.top = `calc(${spot[1]}% - 31px)`;
  b.style.setProperty("--d", rand(3.8, 6.2).toFixed(2) + "s");
  b.style.animationDelay = fresh ? "0s, .5s" : -rand(0, 5).toFixed(2) + "s";
  b.innerHTML = `<img src="assets/tiles/t${kind}.webp" alt="" draggable="false">`;
  b.addEventListener("click", e => {
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    b.classList.add("pop"); sparks(x, y, TILE_COLORS[kind]); sfx.pop(popped % 8);
    popped++; floatText(x, y, "+10");
    scoreEl.classList.add("on"); scoreEl.querySelector("b").textContent = popped * 10;
    scoreEl.classList.remove("bump"); void scoreEl.offsetWidth; scoreEl.classList.add("bump");
    if (popped === 3) toast("Nice! You'd do well in Pati Café ↓");
    if (popped === 12) toast("Combo! Okay, you've earned a real game. Try the menu ↓");
    if (popped === 30) toast("120 KB of tiles popped. Pamuk is impressed.");
    setTimeout(() => { b.remove(); spawn(pick(SPOTS.filter(s => s !== spot)), Math.floor(Math.random() * 6), true); }, 2200);
  });
  floaters.appendChild(b);
}
SPOTS.slice(0, 7).forEach((s, i) => spawn(s, i % 6, false));

/* ---------- paw prints follow the mouse ---------- */
if (finePointer && !calm) {
  let lx = 0, ly = 0, side = 1;
  addEventListener("pointermove", e => {
    const dx = e.clientX - lx, dy = e.clientY - ly;
    if (dx * dx + dy * dy < 90 * 90) return;
    const ang = Math.atan2(dy, dx) * 180 / Math.PI + 90; side = -side;
    const ox = Math.cos((ang) * Math.PI / 180) * 8 * side, oy = Math.sin((ang) * Math.PI / 180) * 8 * side;
    lx = e.clientX; ly = e.clientY;
    const p = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    p.setAttribute("viewBox", "0 0 24 24"); p.classList.add("pawprint"); p.innerHTML = '<use href="#paw"/>';
    p.style.left = e.clientX + ox - 8 + "px"; p.style.top = e.clientY + oy - 8 + "px"; p.style.setProperty("--r", ang + "deg");
    document.body.appendChild(p); setTimeout(() => p.remove(), 1650);
  }, { passive: true });
}

/* ---------- phones tilt toward the pointer ---------- */
if (finePointer && !calm) $$(".tilt").forEach(t => {
  const ph = t.querySelector(".phone");
  t.addEventListener("pointermove", e => {
    const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    ph.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
  });
  t.addEventListener("pointerleave", () => { ph.style.transform = ""; });
});

/* ---------- clips play only while on screen ---------- */
const vio = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!calm) v.play().catch(() => {}); }
  else v.pause();
}), { threshold: .35 });
$$("video[data-src]").forEach(v => vio.observe(v));

/* ---------- reveal on scroll ---------- */
$$(".section__head, .dish, .side, .card, .step, .sip__counter, .contact").forEach(el => el.classList.add("reveal"));
const rio = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); }
}), { threshold: .18, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach((el, i) => { el.style.transitionDelay = (el.classList.contains("card") || el.classList.contains("step") ? (i % 4) * 90 : 0) + "ms"; rio.observe(el); });
setTimeout(() => $("#ticket").classList.add("stamped"), 300);

/* ---------- nav: hides on the way down, returns on the way up ---------- */
const nav = $("#nav"); let lastY = scrollY;
addEventListener("scroll", () => {
  const y = scrollY; nav.classList.toggle("hide", y > 300 && y > lastY + 4); if (y < lastY - 4 || y < 300) nav.classList.remove("hide"); lastY = y;
}, { passive: true });
const links = $$(".nav__links a");
const sio = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
$$("section[id]").forEach(s => sio.observe(s));

/* ---------- Try a sip: a pocket-size Pati Şerbet ---------- */
const CAP = 4, FLAVOURS = ["#ef8fb4", "#6fcf97", "#ffd84a"], GLASSES = 5;
const board = $("#sipBoard");
let glasses = [], hist = [], moves = 0, sel = -1, won = false;
const done = g => g.length === CAP && g.every(c => c === g[0]);
const solvedNow = () => glasses.every(g => !g.length || done(g));
const runOf = g => { let n = 1; while (n < g.length && g[g.length - 1 - n] === g[g.length - 1]) n++; return n; };
function canPour(a, b) {
  const A = glasses[a], B = glasses[b];
  if (a === b || !A.length || B.length >= CAP || done(A)) return 0;
  if (B.length && B[B.length - 1] !== A[A.length - 1]) return 0;
  return Math.min(runOf(A), CAP - B.length);
}
function solvable(start) { // small breadth-first search so every round can be finished
  const key = s => s.map(g => g.join("")).sort().join("|"), seen = new Set([key(start)]), q = [start];
  while (q.length) {
    const s = q.shift();
    if (s.every(g => !g.length || (g.length === CAP && g.every(c => c === g[0])))) return true;
    for (let a = 0; a < s.length; a++) for (let b = 0; b < s.length; b++) {
      const A = s[a], B = s[b]; if (a === b || !A.length || B.length >= CAP) continue;
      if (B.length && B[B.length - 1] !== A[A.length - 1]) continue;
      let n = 1; while (n < A.length && A[A.length - 1 - n] === A[A.length - 1]) n++;
      n = Math.min(n, CAP - B.length); const nx = s.map(g => g.slice());
      for (let k = 0; k < n; k++) nx[b].push(nx[a].pop());
      const k2 = key(nx); if (!seen.has(k2)) { seen.add(k2); q.push(nx); }
    }
  }
  return false;
}
function newRound() {
  let g;
  do {
    const pool = []; FLAVOURS.forEach((_, i) => { for (let k = 0; k < CAP; k++) pool.push(i); });
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    g = []; for (let i = 0; i < FLAVOURS.length; i++) g.push(pool.slice(i * CAP, i * CAP + CAP));
    while (g.length < GLASSES) g.push([]);
  } while (g.some(x => x.length && done(x)) || !solvable(g));
  glasses = g; hist = []; moves = 0; sel = -1; won = false;
  $("#sipWin").hidden = true; render();
}
function render(fresh = {}) {
  board.innerHTML = "";
  glasses.forEach((g, i) => {
    const b = document.createElement("button");
    b.className = "glass" + (i === sel ? " sel" : "") + (done(g) ? " done-still" : ""); b.type = "button";
    b.setAttribute("aria-label", `Glass ${i + 1}: ${g.length ? g.length + " layers" : "empty"}`);
    g.forEach((c, k) => {
      const l = document.createElement("span"); l.className = "layer" + (fresh[i] && k >= g.length - fresh[i] ? " new" : "");
      l.style.setProperty("--c", FLAVOURS[c]); b.appendChild(l);
    });
    const straw = document.createElement("span"); straw.className = "straw"; b.appendChild(straw);
    if (done(g)) b.classList.add("done");
    b.onclick = () => tap(i);
    board.appendChild(b);
  });
  const mv = $("#sipMoves");
  if (mv.textContent !== String(moves)) { mv.textContent = moves; mv.classList.remove("tick"); void mv.offsetWidth; mv.classList.add("tick"); }
  $("#sipUndo").disabled = !hist.length;
}
function tap(i) {
  if (won) return;
  if (sel < 0) { if (!glasses[i].length || done(glasses[i])) return nudge(i); sel = i; sfx.pick(); return render(); }
  if (sel === i) { sel = -1; return render(); }
  const n = canPour(sel, i);
  if (!n) { const s = sel; sel = -1; render(); return nudge(s); }
  hist.push(glasses.map(g => g.slice()));
  for (let k = 0; k < n; k++) glasses[i].push(glasses[sel].pop());
  moves++; sel = -1; sfx.pour(n);
  const finished = done(glasses[i]);
  render({ [i]: n });
  if (finished) {
    setTimeout(sfx.seal, 250);
    const r = board.children[i].getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + 20, [FLAVOURS[glasses[i][0]], "#ffcf5a", "#fff"], 14);
  }
  if (solvedNow()) win();
}
function nudge(i) { sfx.nope(); const el = board.children[i]; el.classList.remove("nope"); void el.offsetWidth; el.classList.add("nope"); }
function win() {
  won = true; sfx.win();
  const r = board.getBoundingClientRect();
  for (let k = 0; k < 4; k++) setTimeout(() => sparks(rand(r.left, r.right), rand(r.top, r.top + r.height / 2), [...FLAVOURS, "#ffcf5a", "#4fae8c"], 18), k * 160);
  $("#sipWinMoves").textContent = moves;
  setTimeout(() => { $("#sipWin").hidden = false; }, 500);
}
$("#sipUndo").onclick = () => { if (!hist.length || won) return; glasses = hist.pop(); moves = Math.max(0, moves - 1); sel = -1; sfx.pick(); render(); };
$("#sipNew").onclick = () => { sfx.pop(3); newRound(); };
newRound();
})();
