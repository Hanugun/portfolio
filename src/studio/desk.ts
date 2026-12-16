import { startNoteReplays } from './notes-replay';
import { deskKey, deskPath, projectsForDesk, roomKey, type DeskKey, type InspectionKey } from './desk-copy';
import type { Lang } from '../ink/content';
import { createRoomCamera } from './room-camera';
import { createProjectDemos } from './project-demos';
import { revealProfileSection } from './profile-navigation';

document.querySelectorAll<HTMLElement>('.desk-experience').forEach(root => {
  const lang = root.dataset.lang as Lang, ko = lang === 'ko';
  const embedded = root.dataset.embedded === 'true', projects = projectsForDesk(lang);
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`#${id}`)!;
  const say = (en: string, kr: string) => ko ? kr : en;
  const notes = root.querySelector<HTMLDialogElement>('.field-notes')!;
  const notesContent = root.querySelector<HTMLElement>('.notes-content')!;
  const notesIndex = root.querySelector<HTMLElement>('.notes-index')!;
  let noteHeadings:HTMLElement[]=[];
  let active: InspectionKey = root.dataset.initial as DeskKey;
  let previousNotesFocus: HTMLElement | null = null, stopNoteReplays = () => {};
  const camera = createRoomCamera(root), demos = createProjectDemos(root, ko);

  function openNotes(key: string = active) {
    const template = root.querySelector<HTMLTemplateElement>(`template[data-field-notes="${key}"]`);
    if (!template) return;
    previousNotesFocus = document.activeElement as HTMLElement;
    stopNoteReplays(); notesContent.replaceChildren(template.content.cloneNode(true));
    stopNoteReplays = startNoteReplays(notesContent);
    if (!notes.open) notes.showModal();
    notes.scrollTop = 0;
    noteHeadings=[...notesContent.querySelectorAll<HTMLElement>('h2')];
    notesIndex.hidden=noteHeadings.length===0;
    notesIndex.querySelector('details')!.open=matchMedia('(min-width:701px)').matches;
    const contents=notesIndex.querySelector('ol')!;
    contents.replaceChildren(...noteHeadings.map((heading,i)=>{
      const row=document.createElement('li'), button=document.createElement('button');
      button.type='button';button.dataset.notesSection=String(i);
      button.textContent=heading.textContent;
      button.setAttribute('aria-current',i===0?'location':'false');
      row.append(button);return row;
    }));
  }
  notesIndex.addEventListener('click',event=>{
    const button=(event.target as Element).closest<HTMLElement>('[data-notes-section]');
    if(!button)return;
    const heading=noteHeadings[Number(button.dataset.notesSection)];
    if(!heading)return;
    if(matchMedia('(max-width:700px)').matches)notesIndex.querySelector('details')!.open=false;
    heading.tabIndex=-1;heading.focus({preventScroll:true});
    const inset=parseFloat(getComputedStyle(notes).scrollPaddingTop)||90;
    notes.scrollTo({top:notes.scrollTop+heading.getBoundingClientRect().top-notes.getBoundingClientRect().top-inset,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
  notes.addEventListener('scroll',()=>{
    const readingTop=notes.getBoundingClientRect().top+(parseFloat(getComputedStyle(notes).scrollPaddingTop)||90)+3;
    let current=0;
    noteHeadings.forEach((heading,i)=>{if(heading.getBoundingClientRect().top<=readingTop)current=i;});
    if(notes.scrollTop+notes.clientHeight>=notes.scrollHeight-2)current=Math.max(0,noteHeadings.length-1);
    notesIndex.querySelectorAll<HTMLElement>('[data-notes-section]').forEach((button,i)=>button.setAttribute('aria-current',i===current?'location':'false'));
  },{passive:true});
  root.querySelector('[data-close-notes]')!.addEventListener('click', () => notes.close());
  notes.addEventListener('close', () => { stopNoteReplays(); if (previousNotesFocus?.isConnected) previousNotesFocus.focus({preventScroll:true}); });
  notes.addEventListener('click', event => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (link && link.origin === location.origin && link.pathname === location.pathname && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) notes.close();
    if (event.target === notes) { const r = notes.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) notes.close(); }
  });
  root.querySelectorAll<HTMLElement>('[data-notes-key]').forEach(b => b.addEventListener('click', () => openNotes(b.dataset.notesKey)));
  root.querySelectorAll('[data-open-field-notes]').forEach(b => b.addEventListener('click', () => openNotes()));
  root.querySelectorAll<HTMLElement>('[data-profile-section]').forEach(button=>button.addEventListener('click',()=>{
    revealProfileSection(root,button.dataset.profileSection!,true);
  }));
  ['note-one','note-two'].forEach(id => $(id).addEventListener('click', () => {
    const flipped = $(id).classList.toggle('flipped'); $(id).setAttribute('aria-pressed', String(flipped));
  }));

  function selectProject(key: InspectionKey, updateHistory = false) {
    root.scrollTop = 0; active = key;
    root.querySelector<HTMLElement>('.project-lab')!.hidden=key==='bio';
    root.querySelector<HTMLElement>('.inspection-bio')!.hidden=key!=='bio';
    root.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(el=>el.open=false);
    root.querySelectorAll<HTMLElement>('[data-desk-project]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.deskProject === key));
      if (b.dataset.deskProject === key) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current');
    });
    if(key==='bio') {
      $('project-number').textContent=say('THE PERSON','작업실의 주인'); $('project-org').textContent='SEOUL · KR';
      $('project-name').textContent=ko?'레오니드 최':'Leonid Tsoy';
      $('inspection-location').textContent=say('On the desk · the portrait','책상 위 · 사진 액자');
      root.querySelector<HTMLElement>('.inspection-bio')!.scrollTop=0;
      root.querySelector<HTMLAnchorElement>('.desk-language')!.href=ko?'/#bio':'/ko/#bio';
      if(updateHistory) history.replaceState(null,'','#bio');
    } else {
      const p = projects[key];
      for (const [id, value] of Object.entries({'project-number':`${p.n} / 06`,'project-org':p.org,'project-name':p.name,'note-rear':p.rear,'detail-rear':p.detailRear})) $(id).textContent=value;
      $('note-front').innerHTML=p.front; $('detail-front').innerHTML=p.detail;
      $('inspection-location').textContent=p.role;
      ['note-one','note-two'].forEach(id => { $(id).classList.remove('flipped'); $(id).setAttribute('aria-pressed','false'); });
      root.querySelector<HTMLAnchorElement>('.desk-language')!.href=deskPath(key,ko?'en':'ko');
      if(updateHistory) {
        if(embedded) history.replaceState(null,'',`#${roomKey(key)}`);
        else history.pushState(null,'',deskPath(key,lang));
      }
      if(!embedded) {
        const slug=location.pathname.split('/').filter(Boolean).at(-1);
        const archiveName=slug==='pattern-table'?'Pattern Table':slug==='vsya-korea'?'Vsya Korea':undefined;
        if(archiveName)root.querySelector<HTMLAnchorElement>('.desk-language')!.href=`${ko?'/':'/ko/'}work/${slug}/`;
        document.title=`${archiveName??p.name} — Leonid Tsoy`;
        const heading=document.querySelector<HTMLElement>('.desk-page > h1');
        if(heading)heading.textContent=document.title;
      }
    }
    camera.select(key); demos.select(key);
    root.dispatchEvent(new CustomEvent('desk:selection',{detail:{key},bubbles:true}));
  }
  root.addEventListener('click', event => {
    const link = (event.target as Element).closest<HTMLElement>('[data-desk-project]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); event.stopPropagation(); selectProject(link.dataset.deskProject as InspectionKey,true);
    $('project-name').focus({preventScroll:true});
  });
  root.addEventListener('desk:open', ((event: CustomEvent<{key: InspectionKey}>) => selectProject(event.detail.key)) as EventListener);
  $('step-back').addEventListener('click', () => {
    demos.pause();
    if(embedded) root.dispatchEvent(new CustomEvent('desk:back',{bubbles:true}));
    else { try { sessionStorage.setItem('desk-return',roomKey(active)); } catch {} location.assign(ko?'/ko/':'/'); }
  });
  if(!embedded) window.addEventListener('popstate',()=>{ if(notes.open) notes.close(); selectProject(deskKey(location.pathname.split('/').filter(Boolean).at(-1)??'orta')); });
  selectProject(active);
  if(root.dataset.initialNotes) openNotes(root.dataset.initialNotes);
  else if(!embedded&&location.hash==='#notes')openNotes();
});
