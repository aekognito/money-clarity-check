{
const app = document.getElementById('app');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY = 'money-clarity-check';
const POINTS = [8, 4, 0];
const LOGO = '<img class="logo" src="' + LOGO_SRC + '" alt="Heal. Plan. Invest." width="704" height="615" style="height:auto">';

let step = -1;          // -1 cover, 0-11 questions, 12 result
let ans = [];           // index of the chosen option per question
let busy = false;

/* scoring */
const pts = i => ans[i] == null ? 0 : POINTS[ans[i]];
const areaPts = a => pts(a * 2) + pts(a * 2 + 1);
const clear = a => areaPts(a) / 16;
const total = () => Math.round(QUESTIONS.reduce((s, _, i) => s + pts(i), 0) / 96 * 100);
const bandOf = s => BANDS.filter(b => s >= b.from).pop();
const level = a => areaPts(a) === 16 ? 'clear' : areaPts(a) >= 12 ? 'mostly clear' : areaPts(a) >= 8 ? 'getting clearer' : 'still foggy';
const lowest = () => AREAS.map((_, a) => a).sort((x, y) => areaPts(x) - areaPts(y))[0];

const callButton = () => `<a class="btn" href="${CALL_URL}" target="_blank" rel="noopener">Book a free discovery call</a>`;

/* the score ring: 12 pieces filled clockwise from the top, so the empty ones stay together.
   Each piece is worth 8 of the 96 points; only a perfect score fills all 12 */
const PIECES = QUESTIONS.map((_, i) => [i * 30 - 88, i * 30 - 62].map(d => d * Math.PI / 180));
const filled = () => { const raw = QUESTIONS.reduce((s, _, i) => s + pts(i), 0); return raw === 96 ? 12 : Math.min(11, Math.round(raw / 8)); };
const tone = i => i < filled() ? '#FF2FC5' : '#E9DCC6';
function ring() {
  const at = t => `${(100 + 88 * Math.cos(t)).toFixed(2)} ${(100 + 88 * Math.sin(t)).toFixed(2)}`;
  return `<svg viewBox="0 0 200 200" aria-hidden="true">${PIECES.map(([p, q], i) => `<path d="M${at(p)}A88 88 0 0 1 ${at(q)}" stroke="${tone(i)}"/>`).join('')}</svg>`;
}

/* screens */
function cover() {
  return `<div class="cover"><h1 tabindex="-1">The Money <br>Clarity Check</h1>
  <div class="intro"><p><b>You know what you earn. This is about where your money actually stands.</b></p>
  <p>Twelve quick questions, about five minutes, and you’ll get a clarity score out of 100 with one next step that fits you. Your answers stay private.</p></div>
  <img class="her" src="img/cover.webp" width="1200" height="1266" alt="Shavon Roman smiling with her hands on her hips">
  ${LOGO}<button class="btn" id="start">Start the check</button></div>`;
}

function question(i) {
  const Q = QUESTIONS[i];
  return `<div class="ask">
  <div class="bar"><button class="back" id="back">Back</button><span class="n">${i + 1} of 12</span></div>
  <div class="track" role="progressbar" aria-label="Progress" aria-valuemin="1" aria-valuemax="12" aria-valuenow="${i + 1}"><i style="width:${(i + 1) / 12 * 100}%"></i></div>
  <div class="deck">${'<div class="under"></div>'.repeat(Math.min(2, 11 - i))}<div class="q"><h2 tabindex="-1" class="${Q.q.length > 72 ? 'long' : ''}">${Q.q}</h2>
  <div class="opts">${Q.a.map((t, n) => `<button data-n="${n}" class="${ans[i] === n ? 'on' : ''}">${t}</button>`).join('')}</div></div></div></div>`;
}

function result() {
  const s = total(), b = bandOf(s), low = lowest();
  return `<div class="res"><div class="pile"><div class="under"></div><div class="under"></div>
  <div class="card main"><p class="kick">Your clarity score</p>
  <div class="ring">${ring()}<p class="score"><b data-count="${s}">${s}</b><span class="hand">out of 100</span></p></div>
  <h1 tabindex="-1">${b.title}</h1><p>${b.text}</p>${callButton()}
  <small>30 minutes. Nothing is sold on the call.</small></div></div>
  <h2>Here’s everything, out on the table.</h2>
  <div class="card areas">${AREAS.map((A, a) => `<div><p><b>${A.name}</b>${a === low && areaPts(a) < 16 ? '<span class="hand">look here first</span>' : `<span>${level(a)}</span>`}</p><div class="track"><i style="width:${Math.max(4, clear(a) * 100)}%"></i></div></div>`).join('')}</div>
  <button class="btn line" id="keep">${touch ? 'Save to photos' : 'Save as a picture'}</button>
  <div class="foot">${LOGO}<button class="back" id="again">Take the check again</button></div>
  <small>Educational content only, not personalized financial advice.</small></div>`;
}

/* saving the result: a 1080 x 1920 picture drawn on the visitor's own device. Nothing is sent anywhere */
const touch = matchMedia('(pointer: coarse)').matches;
const UA = navigator.userAgent;
const inApp = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview|LinkedInApp|Line\//.test(UA);
const apple = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && touch);
let picture = null, downloads = null;
async function paint() {
  const css = getComputedStyle(app.querySelector('h1')).fontFamily, W = 1080, H = 1920;
  const head = n => `800 ${n}px ${css}`, body = (n, w = 500) => `${w} ${n}px Poppins, sans-serif`, hand = n => `${n}px Shoegaze, cursive`;
  await Promise.all([head(60), body(30), body(30, 600), hand(40)].map(f => document.fonts.load(f).catch(() => {})));
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = W; c.height = H;
  const text = (t, X, Y, font, align = 'center', color = '#0D0D0D') => { x.font = font; x.textAlign = align; x.fillStyle = color; x.fillText(t, X, Y); };
  const box = (X, Y, w, h, rad, color) => { x.beginPath(); x.roundRect(X, Y, w, h, rad); x.fillStyle = color; x.fill(); };
  const s = total(), low = lowest(), top = 270, tall = 1400;
  x.fillStyle = '#F3E6D0'; x.fillRect(0, 0, W, H);
  text('The Money Clarity Check', W / 2, 180, head(68));
  for (const turn of [2.2, -1.6, 0]) {
    x.save();
    x.translate(W / 2, top + tall / 2); x.rotate(turn * Math.PI / 180); x.translate(-W / 2, -top - tall / 2);
    x.shadowColor = 'rgba(80,55,25,.16)'; x.shadowBlur = 40; x.shadowOffsetY = 14;
    box(80, top, W - 160, tall, 26, '#FBF2E4');
    x.restore();
  }
  x.lineWidth = 36;
  PIECES.forEach(([p, q], i) => { x.beginPath(); x.arc(W / 2, top + 310, 222, p, q); x.strokeStyle = tone(i); x.stroke(); });
  text(s, W / 2, top + 350, head(170));
  text('out of 100', W / 2, top + 412, hand(52), 'center', '#FF2FC5');
  text(bandOf(s).title, W / 2, top + 660, head(bandOf(s).title.length > 27 ? 60 : 68));
  AREAS.forEach((A, a) => {
    const Y = top + 780 + a * 100, first = a === low && areaPts(a) < 16;
    text(A.name, 150, Y, body(34, 600), 'left');
    text(first ? 'look here first' : level(a), W - 150, Y, first ? hand(44) : body(30), 'right', first ? '#FF2FC5' : '#0D0D0D');
    box(150, Y + 22, W - 300, 11, 6, '#E9DCC6');
    box(150, Y + 22, (W - 300) * Math.max(.04, clear(a)), 11, 6, '#FF2FC5');
  });
  const logo = new Image();
  logo.src = LOGO_SRC;
  await logo.decode().catch(() => {});
  try { x.drawImage(logo, 80, 1732, 126, 110); } catch {}
  text('healplaninvest.com', W - 80, 1800, body(34, 600), 'right');
  return new Promise(done => c.toBlob(done, 'image/png'));
}
/* drawn ahead of the tap, because phones only open their share sheet straight after one */
function prepare() {
  picture = null;
  const mine = ans.join();
  paint().then(blob => { if (blob && ans.join() === mine) picture = new File([blob], 'my-money-clarity-score.png', { type: 'image/png' }); }).catch(() => {});
}
async function keep() {
  if (!picture) picture = new File([await paint()], 'my-money-clarity-score.png', { type: 'image/png' });
  if (inApp) return show();
  if (apple && touch && navigator.canShare && navigator.canShare({ files: [picture] })) {
    try { return await navigator.share({ files: [picture] }); } catch (e) { if (e.name === 'AbortError') return; }
  }
  if (downloads) {
    try { return await downloads.save({ filename: picture.name, data: picture }); } catch { return show(); }
  }
  if (apple && touch || window.claude) return show();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(picture);
  a.download = picture.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
/* where a page may not save files, such as inside Instagram, show the picture so it can be held and saved */
function show() {
  const read = new FileReader();
  read.onload = () => {
    const d = document.createElement('dialog');
    d.innerHTML = `<p><b>${touch ? 'Press and hold the picture, then save it to your photos.' : 'Right-click the picture to save it.'}</b></p><img alt="Your Money Clarity Check result"><button class="btn">Done</button>`;
    d.querySelector('img').src = read.result;
    d.querySelector('button').onclick = () => d.close();
    d.onclose = () => d.remove();
    app.append(d);
    d.showModal();
  };
  read.readAsDataURL(picture);
}

/* moving between screens */
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ step, ans })); } catch {} };
function draw() {
  app.innerHTML = step < 0 ? cover() : step < 12 ? question(step) : result();
  scrollTo(0, 0);
  busy = false;
  save();
  if (step === 12) { count(); fill(); prepare(); }
}
/* each screen is a history entry, so a phone's own Back goes to the previous question */
function mark(push) { try { history[push ? 'pushState' : 'replaceState']({ mcc: step }, ''); } catch {} }
addEventListener('popstate', e => {
  if (!e.state || e.state.mcc == null) return;
  const n = Math.min(e.state.mcc, ans.length);
  if (n < step) ans.length = Math.min(ans.length, n + 1);
  if (n !== step) go(n, true);
});
const OUT = 'cubic-bezier(.22,1,.36,1)';
const play = (el, frames, ms, easing = OUT, delay = 0) => el.animate(frames, { duration: calm ? 1 : ms, delay: calm ? 0 : delay, easing, fill: 'backwards' }).finished.catch(() => {});
const rise = (el, i = 0) => play(el, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], 520, OUT, i * 70);
async function go(n, fromHistory) {
  const back = n < step, old = app.querySelector('.q'), stay = old && n >= 0 && n < 12;
  const bar = app.querySelector('.track i'), was = bar && bar.style.width;
  busy = true;
  if (!stay) await play(app.firstElementChild, [{ opacity: 1 }, { opacity: 0 }], 110, 'ease-out');
  step = n;
  if (!fromHistory) mark(true);
  draw();
  if (stay) {
    /* the answered card is thrown off the stack while the next one settles into its place */
    const card = app.querySelector('.q'), now = app.querySelector('.track i');
    const AWAY = { transform: 'translate3d(-118%,14px,0) rotate(-11deg)' }, HERE = { transform: 'none' };
    play(now, [{ width: was }, { width: now.style.width }], 420);
    if (back) play(card, [AWAY, HERE], 440);
    else {
      old.setAttribute('aria-hidden', 'true');
      old.inert = true;
      old.classList.add('off');
      card.after(old);
      play(old, [HERE, AWAY], 360, 'cubic-bezier(.5,0,.3,1)').then(() => old.remove());
      play(card, [{ transform: 'rotate(2.4deg) scale(.985)' }, HERE], 460);
    }
  } else if (step < 0) play(app.firstElementChild, [{ opacity: 0 }, { opacity: 1 }], 260);
  else if (step < 12) rise(app.querySelector('.deck'));
  else {
    app.querySelectorAll('.res>*').forEach((el, i) => rise(el, Math.min(i, 3)));
    app.querySelectorAll('.ring path').forEach((el, i) => play(el, [{ opacity: 0 }, { opacity: 1 }], 260, 'ease-out', 160 + i * 55));
  }
  (app.querySelector('h1,h2') || app).focus({ preventScroll: true });
}
/* the six bars fill once they are on screen */
function fill() {
  const box = app.querySelector('.areas');
  if (calm || !window.IntersectionObserver) return;
  const bars = [...box.querySelectorAll('.track i')];
  bars.forEach(b => { b.style.transform = 'scaleX(0)'; });
  const seen = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    seen.disconnect();
    bars.forEach((b, i) => { b.style.transform = ''; play(b, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 700, OUT, i * 60); });
  }, { threshold: .2 });
  seen.observe(box);
}
function count() {
  if (calm) return;
  for (const el of app.querySelectorAll('[data-count]')) {
    const end = +el.dataset.count, t0 = performance.now();
    const tick = t => { const p = Math.min(1, (t - t0) / 900); el.textContent = Math.round(end * (1 - (1 - p) ** 3)); if (p < 1 && el.isConnected) requestAnimationFrame(tick); };
    el.textContent = 0;
    requestAnimationFrame(tick);
  }
}
function choose(n) {
  if (busy) return;
  busy = true;
  ans[step] = n;
  app.querySelectorAll('.opts button').forEach((b, i) => { b.classList.toggle('on', i === n); b.setAttribute('aria-pressed', i === n); });
  save();
  const from = step;
  setTimeout(() => { if (step === from) go(from + 1); }, calm ? 350 : 240);
}

app.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || busy) return;
  if (b.dataset.n) choose(+b.dataset.n);
  else if (b.id === 'start') { ans = []; go(0); }
  else if (b.id === 'back') { ans.length = step; go(step - 1); }
  else if (b.id === 'keep') keep();
  else if (b.id === 'again') { ans = []; if (location.hash) history.replaceState(history.state, '', location.pathname + location.search); go(-1); }
});
addEventListener('keydown', e => { if (step >= 0 && step < 12 && '123'.includes(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) choose(+e.key - 1); });

/* review shortcuts: #result-low, #result-mid, #result-high open each result with sample answers */
const SAMPLES = { '#result-low': [1, 2, 1, 1, 1, 2, 2, 1, 2, 1, 1, 1], '#result-mid': [0, 0, 0, 1, 0, 0, 1, 2, 1, 0, 1, 0], '#result-high': [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1] };
function jump() {
  const s = SAMPLES[location.hash];
  if (s) { ans = s.slice(); step = 12; mark(); draw(); }
  return !!s;
}
addEventListener('hashchange', jump);

function boot(d) {
  if (jump()) return;
  let s = d && d.ans ? d : null;
  try { s = s || JSON.parse(sessionStorage.getItem(KEY)); } catch {}
  if (s && Array.isArray(s.ans) && s.step >= -1 && s.step <= 12 && s.ans.length >= Math.min(s.step, 12)) { step = s.step; ans = s.ans; }
  mark();
  draw();
}
if (window.claude && window.claude.use) window.claude.use('downloads').then(d => { downloads = d; }).catch(() => {});
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ step, ans }));
if (hot && hot.ready) hot.ready(boot); else boot();
}
