// Native anchors and document navigation own history; locale links retain the
// current article/section instead of silently returning to a workbench.
function preserveSection() {
  document.querySelectorAll<HTMLAnchorElement>('[data-case-locale]').forEach(link=>{
    const target=new URL(link.href);
    target.hash=location.hash || (link.closest('.reading-notes')?'#notes':'');
    link.href=target.href;
  });
}
preserveSection();
window.addEventListener('hashchange',preserveSection);
