// Initialize the original Orta outage explanation after cloning its field notes.
export function startNoteReplays(root: HTMLElement) {
  const cleanups: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>('[data-replay]').forEach(replay => {
    const steps = [...replay.querySelectorAll<HTMLElement>('[data-step-text]')];
    const dots = [...replay.querySelectorAll<HTMLButtonElement>('[data-step-go]')];
    const prev = replay.querySelector<HTMLButtonElement>('[data-step-prev]');
    const next = replay.querySelector<HTMLButtonElement>('[data-step-next]');
    const play = replay.querySelector<HTMLButtonElement>('[data-step-play]');
    let step = 0, timer = 0;
    const show = (n: number) => {
      step = Math.max(0, Math.min(steps.length - 1, n));
      replay.dataset.step = String(step);
      steps.forEach((el, i) => el.hidden = i !== step);
      replay.querySelectorAll<HTMLElement>('[data-show]').forEach(el => el.hidden = !(el.dataset.show ?? '').split(' ').includes(String(step)));
      dots.forEach((el, i) => { el.setAttribute('aria-current', i === step ? 'step' : 'false'); el.classList.toggle('is-done', i < step); });
      if (prev) prev.disabled = step === 0;
      if (next) next.disabled = step === steps.length - 1;
    };
    const stop = () => {
      clearInterval(timer); timer = 0;
      if (play) play.textContent = play.dataset.labelPlay ?? 'Play';
    };
    prev?.addEventListener('click', () => { stop(); show(step - 1); });
    next?.addEventListener('click', () => { stop(); show(step + 1); });
    dots.forEach((el, i) => el.addEventListener('click', () => { stop(); show(i); }));
    play?.addEventListener('click', () => {
      if (timer) return stop();
      if (step === steps.length - 1) show(0);
      play.textContent = play.dataset.labelPause ?? 'Pause';
      timer = window.setInterval(() => { if (step === steps.length - 1) stop(); else show(step + 1); }, 2600);
    });
    show(0); cleanups.push(stop);
  });
  return () => cleanups.forEach(stop => stop());
}
