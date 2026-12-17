export function setupFilmProduction(root:HTMLElement){
  const section=root.querySelector<HTMLElement>('.film-production')!;
  const tabs=[...section.querySelectorAll<HTMLButtonElement>('[data-film-stage]')];
  const panels=[...section.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
  function select(index:number){
    tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;panels[i].hidden=i!==index;});
  }
  section.addEventListener('click',event=>{
    const tab=(event.target as Element).closest<HTMLButtonElement>('[data-film-stage]');
    if(tab)select(Number(tab.dataset.filmStage));
  });
  section.addEventListener('keydown',event=>{
    const current=tabs.indexOf(event.target as HTMLButtonElement);if(current<0)return;
    const index=event.key==='ArrowRight'?(current+1)%tabs.length:event.key==='ArrowLeft'?(current+tabs.length-1)%tabs.length:event.key==='Home'?0:event.key==='End'?tabs.length-1:-1;
    if(index<0)return;event.preventDefault();select(index);tabs[index].focus();
  });
}
