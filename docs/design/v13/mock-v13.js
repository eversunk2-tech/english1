/*
 * v13 시안 흉내(Plan, 2026-12-02) — 지금 빌드에 v13.css와 함께 덧씌운다(Playwright addInitScript, 또는 demo.html).
 * 앱 코드가 아니다. Build는 같은 일을 src/ui/motion.ts·screens.ts에서 한다(spec-draft 22.6).
 *  - 시작 화면: 제목 글자 나눔(textContent 그대로, h1 aria-label), 장식 카드 4장, 첫 진입 = intro-full / 두 번째부터 = intro-short
 *  - 움직임 창: 들어올 때와 누를 때마다 5초 동안 data-live, 그 뒤 data-rest(반복 움직임 멈춤, WCAG 2.2.2)
 *  - 누름: pointerdown 순간 .is-pressed, 놓으면 .is-released(튕김)
 *  - 고른 칸 바뀜: aria-pressed가 true가 되면 .just-picked(노란 고리 퍼짐), 한 줄 설명 바뀌면 .changed
 *  - 움직임 줄이기: 위 클래스를 붙이지 않는다(CSS도 모두 끔)
 */
(() => {
  if (window.__v13) return;
  const LIVE_MS = 5000;
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const st = { visits: 0, timer: 0, forceIntro: null };

  function splitTitle(h1) {
    if (!h1 || h1.dataset.v13) return;
    const text = h1.textContent;
    h1.dataset.v13 = '1';
    h1.setAttribute('aria-label', text);
    h1.replaceChildren();
    const words = text.split(' ');
    let i = 0;
    words.forEach((w, wi) => {
      const accent = wi === words.length - 1;
      const tw = document.createElement('span');
      tw.className = 'tw';
      tw.setAttribute('aria-hidden', 'true');
      let k = 0;
      for (const c of w) {
        const ch = document.createElement('span');
        ch.className = 'ch';
        ch.style.setProperty('--i', String(accent ? k : i));
        ch.textContent = c;
        tw.append(ch);
        i++;
        k++;
      }
      if (accent) {
        const a = document.createElement('span');
        a.className = 'accent';
        a.append(tw);
        h1.append(a);
      } else {
        h1.append(tw, document.createTextNode(' '));
      }
    });
  }

  function addDeco(sc) {
    if (sc.querySelector('.start-deco')) return;
    const d = document.createElement('div');
    d.className = 'start-deco';
    d.setAttribute('aria-hidden', 'true');
    for (const cls of ['dc dc1 y', 'dc dc2 c', 'dc dc3', 'dc dc4 g']) {
      const c = document.createElement('i');
      c.className = cls;
      if (cls.endsWith(' g')) c.append(document.createElement('b'));
      d.append(c);
    }
    sc.prepend(d);
  }

  function live(sc) {
    if (reduce()) return;
    clearTimeout(st.timer);
    sc.removeAttribute('data-rest');
    sc.setAttribute('data-live', '');
    st.timer = setTimeout(() => {
      sc.setAttribute('data-rest', '');
    }, LIVE_MS);
  }

  function restartClass(el, cls, ms) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el.__t);
    el.__t = setTimeout(() => el.classList.remove(cls), ms);
  }

  function setupStart(sc) {
    if (sc.dataset.v13) return;
    sc.dataset.v13 = '1';
    st.visits++;
    splitTitle(sc.querySelector('h1.title'));
    addDeco(sc);
    if (!reduce()) {
      const kind = st.forceIntro || (st.visits === 1 ? 'intro-full' : 'intro-short');
      sc.classList.add(kind);
      live(sc);
    }
    sc.addEventListener('pointerdown', () => live(sc), true);
    sc.addEventListener('keydown', () => live(sc), true);
    new MutationObserver((ms) => {
      if (reduce()) return;
      for (const m of ms) {
        const t = m.target;
        if (m.type === 'attributes' && t.getAttribute('aria-pressed') === 'true' && m.oldValue !== 'true') restartClass(t, 'just-picked', 420);
        if (m.type === 'childList' && t.id === 'difficulty-desc') restartClass(t, 'changed', 240);
      }
    }).observe(sc, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'], attributeOldValue: true, childList: true });
  }

  function setupResult(sc) {
    sc.querySelectorAll('.review tbody tr').forEach((tr, i) => tr.style.setProperty('--ri', String(Math.min(i, 9))));
  }

  // 누름: 손가락이 닿는 순간(iOS Safari는 :active가 터치에서 믿을 만하지 않음)
  document.addEventListener('pointerdown', (e) => {
    const b = e.target instanceof Element ? e.target.closest('.btn, .seg, .pause-btn') : null;
    if (b) {
      b.classList.remove('is-released');
      b.classList.add('is-pressed');
    }
  }, true);
  const up = () => {
    for (const b of document.querySelectorAll('.is-pressed')) {
      b.classList.remove('is-pressed');
      if (b.classList.contains('btn') && !reduce()) restartClass(b, 'is-released', 300);
    }
  };
  window.addEventListener('pointerup', up, true);
  window.addEventListener('pointercancel', up, true);

  const scan = (root) => {
    if (!(root instanceof Element)) return;
    for (const sc of root.matches('.screen-start') ? [root] : root.querySelectorAll('.screen-start')) setupStart(sc);
    for (const sc of root.matches('.screen-result') ? [root] : root.querySelectorAll('.screen-result')) setupResult(sc);
  };
  new MutationObserver((ms) => {
    for (const m of ms) for (const n of m.addedNodes) scan(n);
  }).observe(document, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => scan(document.body));

  window.__v13 = {
    st,
    /** 등장 연출 다시 재생(kind: 'intro-full' | 'intro-short') */
    replay(kind = 'intro-full') {
      const sc = document.querySelector('.screen-start');
      if (!sc) return;
      sc.classList.remove('intro-full', 'intro-short');
      sc.removeAttribute('data-live');
      sc.removeAttribute('data-rest');
      void sc.offsetWidth;
      if (reduce()) return;
      sc.classList.add(kind);
      live(sc);
    },
    /** 모든 애니메이션을 t(ms)에 세운다(시안 프레임 찍기) */
    freeze(t) {
      for (const a of document.getAnimations()) {
        a.pause();
        a.currentTime = t;
      }
    },
    rest() {
      const sc = document.querySelector('.screen-start');
      clearTimeout(st.timer);
      sc && sc.setAttribute('data-rest', '');
    },
  };
})();
