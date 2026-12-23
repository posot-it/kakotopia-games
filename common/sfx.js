/* 카코토피아 게임 공통 소리
   - 소리 파일 없이 브라우저(Web Audio)에서 바로 만들어요.
   - 처음에는 꺼져 있고, 오른쪽 아래 🔈 버튼으로 켜요. 켠 상태는 기억해요.
   - 쓰는 법: <script src="../common/sfx.js" data-ambience="rain"></script>
     ambience: rain(빗소리) · radio(무전 잡음) · office(사무실 웅웅) · basement(지하 물방울) */
(function () {
  const me = document.currentScript;
  const AMB = (me && me.dataset.ambience) || 'rain';
  const PREF = 'kakotopia-sound';
  let ctx = null, master = null, amb = null, on = false, timers = [];

  function pref() { try { return localStorage.getItem(PREF) === 'on'; } catch (e) { return false; } }
  function savePref(v) { try { localStorage.setItem(PREF, v ? 'on' : 'off'); } catch (e) {} }

  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    return true;
  }

  function noiseBuffer(sec) {
    const len = Math.floor(ctx.sampleRate * sec);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02; // 갈색 잡음 쪽으로 부드럽게
      d[i] = w * 0.35 + last * 3.2;
    }
    return buf;
  }

  function loopNoise(type, freq, q, gain) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(3);
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = gain;
    src.connect(f); f.connect(g); g.connect(amb);
    src.start();
    return { src, f, g };
  }

  function tone(freq, dur, type, vol, when, dest) {
    const t = (when || ctx.currentTime);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function every(minMs, maxMs, fn) {
    let id;
    const tick = () => { if (on) fn(); id = setTimeout(tick, minMs + Math.random() * (maxMs - minMs)); timers.push(id); };
    id = setTimeout(tick, minMs); timers.push(id);
  }

  function startAmbience() {
    amb = ctx.createGain(); amb.gain.value = 1; amb.connect(master);
    if (AMB === 'rain') {
      loopNoise('bandpass', 1800, 0.6, 0.22);
      loopNoise('lowpass', 400, 0.5, 0.18);
      every(9000, 20000, () => { // 먼 천둥
        const n = loopNoise('lowpass', 120, 0.7, 0);
        const t = ctx.currentTime;
        n.g.gain.linearRampToValueAtTime(0.5, t + 0.4);
        n.g.gain.linearRampToValueAtTime(0, t + 3.5);
        setTimeout(() => n.src.stop(), 4000);
      });
    } else if (AMB === 'radio') {
      const s = loopNoise('bandpass', 2600, 1.4, 0.07);
      every(5000, 12000, () => { // 무전 버튼 딸깍 + 잡음 파도
        const t = ctx.currentTime;
        s.g.gain.setValueAtTime(0.22, t);
        s.g.gain.linearRampToValueAtTime(0.07, t + 0.9);
        tone(1200, 0.06, 'square', 0.05, t, amb);
      });
      loopNoise('lowpass', 180, 0.5, 0.08);
    } else if (AMB === 'office') {
      const hum = ctx.createOscillator(); hum.frequency.value = 60; hum.type = 'sine';
      const hg = ctx.createGain(); hg.gain.value = 0.035; hum.connect(hg); hg.connect(amb); hum.start();
      loopNoise('lowpass', 700, 0.4, 0.09); // 공조기
      every(2500, 7000, () => { // 먼 키보드
        const t = ctx.currentTime, k = 2 + Math.floor(Math.random() * 5);
        for (let i = 0; i < k; i++) tone(2400 + Math.random() * 800, 0.025, 'square', 0.012, t + i * (0.08 + Math.random() * 0.07), amb);
      });
    } else if (AMB === 'basement') {
      const dr = ctx.createOscillator(); dr.frequency.value = 55; dr.type = 'triangle';
      const dg = ctx.createGain(); dg.gain.value = 0.04; dr.connect(dg); dg.connect(amb); dr.start();
      loopNoise('lowpass', 260, 0.6, 0.1);
      every(1800, 5500, () => { // 물방울
        const t = ctx.currentTime, f = 900 + Math.random() * 700;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.45, t + 0.12);
        g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        o.connect(g); g.connect(amb); o.start(t); o.stop(t + 0.2);
      });
    }
  }

  function setOn(v) {
    on = v; savePref(v); paint();
    if (v) {
      if (!ensure()) return;
      if (ctx.state === 'suspended') ctx.resume();
      if (!amb) startAmbience();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 1.2);
    } else if (ctx) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
    }
  }

  // 버튼 누를 때 짧은 딸깍
  document.addEventListener('click', (e) => {
    if (!on || !ctx) return;
    const el = e.target.closest && e.target.closest('button, a, [role="button"], .choice, .opt');
    if (!el || el.id === 'kk-sound') return;
    tone(AMB === 'basement' ? 520 : 880, 0.05, 'triangle', 0.05);
  }, true);

  let btn;
  function paint() {
    if (!btn) return;
    btn.textContent = on ? '🔊' : '🔈';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? '소리 끄기' : '소리 켜기';
  }
  function mount() {
    btn = document.createElement('button');
    btn.id = 'kk-sound'; btn.type = 'button';
    btn.setAttribute('aria-label', '소리 켜고 끄기');
    btn.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:9999;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(15,18,26,.78);color:#fff;font-size:20px;line-height:1;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35);backdrop-filter:blur(4px)';
    btn.addEventListener('click', () => setOn(!on));
    document.body.appendChild(btn);
    paint();
    // 예전에 켜 두었다면, 브라우저 정책상 첫 터치 때 다시 켜요
    if (pref()) {
      on = true; paint();
      const wake = () => { setOn(true); document.removeEventListener('pointerdown', wake, true); document.removeEventListener('keydown', wake, true); };
      document.addEventListener('pointerdown', wake, true);
      document.addEventListener('keydown', wake, true);
    }
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
