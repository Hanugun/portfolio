// The home page moves one screen at a time with a wheel, a trackpad or the keyboard.
// Touch screens use the browser's own snapping (panels.css). A wheel can't: browsers pull
// a small turn of it back to where it began.

/** Where the page may rest: a single position, or a range when a part is taller than the window. */
export type Rest = { from: number; to: number };
type Box = { top: number; bottom: number; end?: boolean };

export function restsFor(boxes: Box[], view: number, limit: number): Rest[] {
  const clamp = (y: number) => Math.max(0, Math.min(limit, Math.round(y)));
  return boxes.map(box => {
    const last = clamp(box.bottom - view);
    if (box.end) return { from: last, to: last };
    const from = clamp(box.top);
    // A few pixels over the edge are only the space under a part: not worth a turn of the wheel.
    return { from, to: last - from > 10 ? last : from };
  }).sort((a, b) => a.from - b.from);
}

/** The next place to stop, or null when the current part still has something to read. */
export function nextRest(rests: Rest[], y: number, down: boolean, slack = 2): number | null {
  const here = rests.find(rest => y >= rest.from - slack && y <= rest.to + slack);
  if (here && (down ? y < here.to - slack : y > here.from + slack)) return null;
  const stop = down ? rests.find(rest => rest.from > y + slack)?.from : rests.findLast(rest => rest.to < y - slack)?.to;
  return stop ?? y;
}

export function nearestRest(rests: Rest[], y: number): number {
  let best = y, distance = Infinity;
  for (const rest of rests) {
    const stop = Math.max(rest.from, Math.min(rest.to, y)), away = Math.abs(stop - y);
    if (away < distance) { best = stop; distance = away; }
  }
  return best;
}

/** Tells a new push from the tail of the last one: a trackpad keeps sending ever smaller steps. */
export function isNewPush(delta: number, last: number, quiet: number): boolean {
  return quiet > 120 || Math.sign(delta) !== Math.sign(last) || (Math.abs(delta) >= 40 && Math.abs(delta) >= Math.abs(last));
}

export function startPanels() {
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), touch = matchMedia('(pointer:coarse)');
  const parts = [...document.querySelectorAll<HTMLElement>('.opening,.rule-board,.orta-real,.two-fixes,.street,.about,.site-footer')];
  const off = () => calm.matches || touch.matches || (visualViewport?.scale ?? 1) > 1.01 || !!document.querySelector('dialog[open]');
  const limit = () => document.documentElement.scrollHeight - innerHeight;
  const rests = () => restsFor(parts.map((part, i) => {
    const box = part.getBoundingClientRect();
    return { top: i ? box.top + scrollY : 0, bottom: box.bottom + scrollY, end: part.matches('.site-footer') };
  }), innerHeight, limit());

  let frame = 0, pushed = 0, lastDelta = 0, lastTime = 0, spent = false;
  const stop = () => { cancelAnimationFrame(frame); frame = 0; };
  const glide = (to: number) => {
    stop();
    const from = scrollY, way = to - from, time = Math.min(760, 420 + Math.abs(way) * .32);
    if (Math.abs(way) < 1) return;
    const start = performance.now(); let gone = 0, before = start;
    const step = (now: number) => {
      // If drawing holds up a frame, carry on from there instead of jumping ahead,
      // but never end more than 300 ms late: a slow computer shouldn't get a slow page.
      gone = Math.max(gone + Math.min(34, Math.max(0, now - before)), now - start - 300); before = now;
      const t = Math.min(1, gone / time), eased = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      scrollTo({ top: from + way * eased, behavior: 'instant' });
      frame = t < 1 ? requestAnimationFrame(step) : 0;
    };
    frame = requestAnimationFrame(step);
  };
  // After the scroll bar, a tab stop or a search, line the page up again.
  const settle = () => {
    if (frame || off()) return;
    const to = nearestRest(rests(), scrollY);
    if (Math.abs(to - scrollY) > 2) glide(to);
  };
  let settling = 0;
  // Something under the pointer that scrolls by itself keeps the wheel.
  const scrollsItself = (target: EventTarget | null, down: boolean) => {
    for (let el = target instanceof Element ? target : null; el && el !== document.body; el = el.parentElement) {
      if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY) && (down ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0)) return true;
    }
    return false;
  };

  // Pictures further down are made ready while nothing else is going on, so a glide never waits for one.
  const prepare = async () => {
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    for (const image of document.querySelectorAll<HTMLImageElement>('main img[loading=lazy]')) {
      while (frame) await new Promise(done => setTimeout(done, 200));
      image.loading = 'eager';
      try { await image.decode(); } catch { /* it will load when it is reached */ }
    }
  };
  const later = () => setTimeout(() => void prepare(), 600);
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });

  addEventListener('wheel', event => {
    if (off() || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
    const down = event.deltaY > 0;
    if (scrollsItself(event.target, down)) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 34 : event.deltaMode === 2 ? innerHeight : 1);
    const fresh = isNewPush(delta, lastDelta, event.timeStamp - lastTime);
    if (event.timeStamp - lastTime > 200 || Math.sign(delta) !== Math.sign(lastDelta)) pushed = 0;
    lastDelta = delta; lastTime = event.timeStamp;
    if (frame) { event.preventDefault(); return; }
    if (spent && !fresh) { event.preventDefault(); return; }
    spent = false;
    const all = rests(), y = scrollY, to = nextRest(all, y, down);
    if (to === null) {
      // Reading a tall part: scroll as usual, but don't run past its edge.
      const here = all.find(rest => y >= rest.from - 2 && y <= rest.to + 2)!, edge = down ? here.to : here.from;
      if (Math.abs(edge - y) <= Math.abs(delta)) { event.preventDefault(); spent = true; glide(edge); }
      return;
    }
    event.preventDefault();
    pushed += delta;
    if (Math.abs(pushed) < 12) return;
    pushed = 0; spent = true; glide(to);
  }, { passive: false });

  addEventListener('keydown', event => {
    if (off() || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement, space = event.key === ' ';
    if (target.closest('input,textarea,select,[contenteditable],[role=slider]') || (space && target.closest('button,a,summary,[role=button]'))) return;
    const down = event.key === 'ArrowDown' || event.key === 'PageDown' || (space && !event.shiftKey);
    if (!down && event.key !== 'ArrowUp' && event.key !== 'PageUp' && !space) {
      // The browser brings the next tab stop into view; the page lines up around it.
      if (event.key === 'Tab') { stop(); clearTimeout(settling); settling = window.setTimeout(settle, 200); }
      return;
    }
    if (frame) { event.preventDefault(); return; }
    const all = rests(), y = scrollY, to = nextRest(all, y, down);
    if (to !== null) { event.preventDefault(); glide(to); return; }
    if (event.key.startsWith('Arrow')) return;
    // A page down inside a tall part stops at its edge. The browser would run past it and leave its last lines unread.
    const here = all.find(rest => y >= rest.from - 2 && y <= rest.to + 2)!, page = innerHeight * .875;
    event.preventDefault();
    glide(down ? Math.min(here.to, y + page) : Math.max(here.from, y - page));
  });
  addEventListener('pointerdown', stop); addEventListener('touchstart', stop, { passive: true });
  addEventListener('touchstart', () => document.documentElement.classList.add('is-touched'), { once: true, passive: true });

  // Safari before version 26 doesn’t say when scrolling has ended. A short quiet after the last step means the same.
  const whenStill = (run: () => void) => {
    if (Reflect.has(window, 'onscrollend')) { addEventListener('scrollend', run); return; }
    let quiet = 0;
    addEventListener('scroll', () => { clearTimeout(quiet); quiet = window.setTimeout(run, 200); }, { passive: true });
  };
  whenStill(settle);
  // A resized window keeps the same part in place.
  let part = 0;
  const remember = () => { const middle = innerHeight / 2; part = Math.max(0, parts.findIndex(item => { const box = item.getBoundingClientRect(); return box.top <= middle && box.bottom > middle; })); };
  whenStill(remember); remember();
  let wide = innerWidth;
  addEventListener('resize', () => {
    // On a touch screen only the address bar has come or gone, unless the width has changed too.
    const turned = innerWidth !== wide;
    wide = innerWidth;
    if (off() || !scrollY || (!turned && navigator.maxTouchPoints)) return;
    stop();
    const box = parts[part]!.getBoundingClientRect();
    // In a part taller than the window the reader stays where they were, as long as that is still in the same part.
    const reading = box.height > innerHeight + 2 && box.top <= 2 && box.bottom >= innerHeight - 2;
    if (!reading) scrollTo({ top: part ? box.top + scrollY : 0, behavior: 'instant' });
  });
}
