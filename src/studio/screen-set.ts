// Shows one app screen at a time, picked from a row of tabs. Without this
// script every screen is simply listed.
document.querySelectorAll<HTMLElement>('[data-screen-set]').forEach((set, n) => {
  const screens = [...set.querySelectorAll<HTMLElement>(':scope > figure')];
  if (screens.length < 2) return;
  const tabs = document.createElement('div'); tabs.className = 'screen-tabs'; tabs.role = 'tablist'; tabs.ariaLabel = set.ariaLabel; set.removeAttribute('aria-label');
  const buttons = screens.map((screen, i) => {
    const button = document.createElement('button'); button.type = 'button'; button.role = 'tab';
    button.id = `screen-tab-${n}-${i}`; screen.id ||= `screen-${n}-${i}`; screen.role = 'tabpanel';
    button.setAttribute('aria-controls', screen.id); screen.setAttribute('aria-labelledby', button.id);
    button.textContent = screen.querySelector('h3')!.textContent; tabs.append(button); return button;
  });
  const show = (index: number, focus = false) => {
    buttons.forEach((button, i) => { button.ariaSelected = String(i === index); button.tabIndex = i === index ? 0 : -1; screens[i].hidden = i !== index; });
    if (focus) buttons[index].focus();
  };
  buttons.forEach((button, i) => {
    button.addEventListener('click', () => show(i));
    button.addEventListener('keydown', event => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]; if (!step) return;
      event.preventDefault(); show((i + step + buttons.length) % buttons.length, true);
    });
  });
  // The tab carries the title now, but its height should not change between screens.
  set.classList.add('is-set'); set.prepend(tabs); show(0);
  screens.forEach(screen => screen.querySelectorAll('img').forEach(image => image.loading = 'eager'));
});
