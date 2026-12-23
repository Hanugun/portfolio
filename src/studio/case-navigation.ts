// Switching language on a case page keeps the reader in the same part of it.
// The two languages have different headings, so any place inside the notes
// leads to the start of the notes.
function preserveSection() {
  const target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  document.querySelectorAll<HTMLAnchorElement>('[data-case-locale]').forEach(link => {
    const url = new URL(link.href);
    url.hash = target?.closest('#notes') ? '#notes' : '';
    link.href = url.href;
  });
}
preserveSection();
window.addEventListener('hashchange', preserveSection);
