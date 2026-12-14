// Delegation also works for galleries cloned from the desk's drawer templates.
const requests = new WeakMap<HTMLElement, number>();
document.documentElement.classList.add('has-screen-gallery');
document.addEventListener('click', async event => {
  const button = (event.target as Element).closest<HTMLButtonElement>('[data-screen-src]');
  const gallery = button?.closest<HTMLElement>('[data-screen-gallery]');
  const image = gallery?.querySelector<HTMLImageElement>('[data-screen-image]');
  if (!button || !gallery || !image) return;
  const token = (requests.get(gallery) ?? 0) + 1;
  requests.set(gallery, token);
  if (button.getAttribute('aria-pressed') === 'true') return;
  const next = new Image();
  next.src = button.dataset.screenSrc!;
  try { await next.decode(); } catch { return; }
  if (requests.get(gallery) !== token || !image.isConnected) return;
  image.src = next.src;
  image.alt = button.dataset.screenAlt ?? '';
  const caption = gallery.querySelector('[data-screen-caption]');
  if (caption) caption.textContent = button.dataset.screenNote ?? '';
  gallery.querySelectorAll('[data-screen-src]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) image.animate([{ opacity: .35, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' });
});
