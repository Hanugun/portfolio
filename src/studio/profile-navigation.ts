/** Scroll only the visible About reader, never its hidden modal ancestors. */
export function revealProfileSection(root:HTMLElement,id:string,smooth=false){
  const heading=root.querySelector<HTMLElement>(`#${id}`);
  const profile=heading?.closest<HTMLElement>('.inspection-bio');
  if(!heading||!profile)return;
  const scroller=getComputedStyle(profile).overflowY==='visible'?root:profile;
  const inset=scroller===profile?26:82;
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  scroller.scrollTo({
    top:scroller.scrollTop+heading.getBoundingClientRect().top-scroller.getBoundingClientRect().top-inset,
    behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant',
  });
}
