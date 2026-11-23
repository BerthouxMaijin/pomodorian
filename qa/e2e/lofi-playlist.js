// Lofi playlist hand-off: each track plays to its own end (the files carry
// their fade-out), the next one starts right after at the mix volume, and two
// tracks never play at once. Run from the repo root, against a production build
// on port 3100 (see run-all.sh): NODE_PATH=<dir with playwright> node qa/e2e/lofi-playlist.js
const { chromium } = require('playwright');
const BASE = 'http://localhost:3100';
const results = [];
const check = (name, ok, detail = '') => results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  [' + detail + ']' : ''}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Injected before any page script: tag every Audio element, log play / ended,
// and sample every element's state every 50 ms.
const INSTRUMENT = () => {
  const log = (window.__log = []);
  const els = (window.__els = []);
  const now = () => Math.round(performance.timeOrigin + performance.now());
  const Orig = window.Audio;
  let n = 0;
  function Wrapped(src) {
    const a = src === undefined ? new Orig() : new Orig(src);
    a.__id = ++n;
    els.push(a);
    a.addEventListener('ended', () => log.push({ t: now(), ev: 'ended', id: a.__id, ct: a.currentTime, dur: a.duration }));
    return a;
  }
  Wrapped.prototype = Orig.prototype;
  window.Audio = Wrapped;
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    log.push({ t: now(), ev: 'play', id: this.__id, src: this.src, vol: this.volume });
    return play.call(this);
  };
  window.__snap = () => els.map((a) => ({ id: a.__id, src: a.src, vol: a.volume, paused: a.paused, ct: a.currentTime, dur: a.duration }));
  window.__samples = [];
  setInterval(() => window.__samples.push({ t: now(), s: window.__snap() }), 50);
};

const lofiOnly = (s) => s.filter((x) => /\/sounds\/lofi/.test(x.src));

async function sHandOff(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(INSTRUMENT);
  await ctx.addInitScript(() => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    localStorage.setItem('ga-consent', 'denied');
    localStorage.setItem('pomodorian-feedback-prompt-v1-dismissed', 'true');
    localStorage.setItem('pomodorian_ambients', JSON.stringify({ lofi: { active: true, volume: 0.5 } }));
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });

  // A stored mix joins on the first gesture.
  await page.mouse.click(8, 400);
  await sleep(1500);
  let playing = lofiOnly(await page.evaluate(() => window.__snap())).filter((x) => !x.paused);
  check('the stored lofi mix starts on the first gesture', playing.length === 1 && Math.abs(playing[0].vol - 0.5) < 1e-6, JSON.stringify(playing));
  const firstId = playing[0] && playing[0].id;

  // 22 s from the end lets the next track buffer, then jump close to the end.
  await page.evaluate((id) => { const a = window.__els.find((x) => x.__id === id); a.currentTime = a.duration - 22; }, firstId);
  await sleep(2500);
  await page.evaluate((id) => { const a = window.__els.find((x) => x.__id === id); a.currentTime = a.duration - 3; }, firstId);
  const tSeek = Date.now();
  await sleep(6000);

  const log = await page.evaluate(() => window.__log);
  const samples = (await page.evaluate(() => window.__samples)).filter((s) => s.t >= tSeek + 100);
  const ended = log.find((e) => e.ev === 'ended' && e.id === firstId);
  check('the outgoing track plays to its own end', !!ended && ended.dur - ended.ct < 0.3, ended ? `ct=${ended.ct.toFixed(2)} dur=${ended.dur.toFixed(2)}` : 'no ended event');

  const outgoing = samples.flatMap((s) => s.s.filter((x) => x.id === firstId && !x.paused));
  const minOut = Math.min(...outgoing.map((x) => x.vol));
  check('no extra fade-out on top of the track', outgoing.length > 0 && Math.abs(minOut - 0.5) < 1e-6, `min vol=${minOut}`);

  const nextPlay = ended && log.find((e) => e.ev === 'play' && e.id !== firstId && /\/sounds\/lofi/.test(e.src) && e.t >= ended.t - 50);
  check('the next track starts right after, at the mix volume', !!nextPlay && nextPlay.t - ended.t < 600 && Math.abs(nextPlay.vol - 0.5) < 1e-6, nextPlay ? `gap=${nextPlay.t - ended.t}ms vol=${nextPlay.vol} src=${nextPlay.src.split('/').pop()}` : 'no next play');

  const incoming = nextPlay ? samples.flatMap((s) => s.s.filter((x) => x.id === nextPlay.id && !x.paused)) : [];
  const minIn = Math.min(...incoming.map((x) => x.vol));
  check('no fade-in from silence on the next track', incoming.length > 0 && Math.abs(minIn - 0.5) < 1e-6, `min vol=${minIn}`);

  const overlap = samples.filter((s) => lofiOnly(s.s).filter((x) => !x.paused).length > 1);
  check('two lofi tracks never play at once', overlap.length === 0, `${overlap.length} overlapping samples`);

  playing = lofiOnly(await page.evaluate(() => window.__snap())).filter((x) => !x.paused);
  check('one lofi track playing afterwards', playing.length === 1 && playing[0].id !== firstId, JSON.stringify(playing.map((x) => x.src.split('/').pop())));
  check('[hand-off] no uncaught page errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    await sHandOff(browser);
  } finally {
    await browser.close();
  }
  console.log(results.join('\n'));
  process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
