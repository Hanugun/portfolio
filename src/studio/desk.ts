import { deskPath, projectsForDesk, roomKey, type DeskKey, type InspectionKey } from './desk-copy';
import type { Lang } from '../ink/content';
import { createRoomCamera } from './room-camera';
import { createProjectDemos } from './project-demos';
import { revealProfileSection } from './profile-navigation';

document.querySelectorAll<HTMLElement>('.desk-experience').forEach(root=>{
  const lang=root.dataset.lang as Lang,ko=lang==='ko';
  const embedded=root.dataset.embedded==='true',projects=projectsForDesk(lang);
  const $=<T extends HTMLElement=HTMLElement>(id:string)=>root.querySelector<T>('#'+id)!;
  const say=(en:string,kr:string)=>ko?kr:en;
  let active:InspectionKey=root.dataset.initial as DeskKey;
  const camera=createRoomCamera(root),demos=createProjectDemos(root,ko);
  function readNotes(key:string=active){
    const slug=key==='film'?'history-of-esports':key;
    location.assign((ko?'/ko':'')+'/work/'+slug+'/#notes');
  }
  root.querySelectorAll<HTMLElement>('[data-notes-key]').forEach(b=>b.addEventListener('click',()=>readNotes(b.dataset.notesKey)));
  root.querySelectorAll('[data-open-field-notes]').forEach(b=>b.addEventListener('click',()=>readNotes()));
  root.querySelectorAll<HTMLElement>('[data-profile-section]').forEach(b=>b.addEventListener('click',()=>revealProfileSection(root,b.dataset.profileSection!,true)));
  function selectProject(key:InspectionKey){
    root.scrollTop=0;active=key;
    root.querySelector<HTMLElement>('.project-lab')!.hidden=key==='bio';
    root.querySelector<HTMLElement>('.inspection-bio')!.hidden=key!=='bio';
    root.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(el=>el.open=false);
    const locale=root.querySelector<HTMLAnchorElement>('.desk-language')!;
    if(key==='bio'){
      $('project-number').textContent=say('THE PERSON','작업실의 주인');$('project-org').textContent='SEOUL · KR';
      $('project-name').textContent=ko?'레오니드 최':'Leonid Tsoy';
      $('inspection-location').textContent=say('On the desk · the portrait','책상 위 · 사진 액자');
      locale.href=ko?'/#bio':'/ko/#bio';
    }else{
      const p=projects[key];
      for(const [id,value] of Object.entries({'project-number':p.n+' / 06','project-org':p.org,'project-name':p.name,'note-rear':p.rear,'detail-rear':p.detailRear}))$(id).textContent=value;
      $('inspection-location').textContent=p.role;
      locale.href=embedded?(ko?'/':'/ko/')+'#'+roomKey(key):deskPath(key,ko?'en':'ko')+'walkthrough/';
    }
    camera.select(key);demos.select(key);
    root.dispatchEvent(new CustomEvent('desk:selection',{detail:{key},bubbles:true}));
  }
  // Canonical case links use native navigation, never a synthetic pushState.
  root.addEventListener('desk:open',((event:CustomEvent<{key:InspectionKey}>)=>selectProject(event.detail.key)) as EventListener);
  $('step-back').addEventListener('click',()=>{
    demos.pause();
    if(embedded)root.dispatchEvent(new CustomEvent('desk:back',{bubbles:true}));
    else location.assign(deskPath(active as DeskKey,lang));
  });
  if(!embedded) document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!root.querySelector('dialog[open]'))location.assign(deskPath(active as DeskKey,lang));
  });
  if(!embedded) $('back-text').textContent=say('Back to case study','사례 페이지로 돌아가기');
  selectProject(active);
});
