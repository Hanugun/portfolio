import type { InspectionKey } from './desk-copy';

// These are the actual objects' bounds in timber.svg's 1600 × 1000 room.
// Only the camera moves: neither the object nor any surrounding furniture does.
export const objectFrames: Record<InspectionKey,{x:number;y:number;width:number;height:number}> = {
  orta:{x:324,y:554,width:124,height:246},
  curizm:{x:1281,y:124,width:232,height:220},
  patron:{x:1219,y:365,width:356,height:220},
  mindsight:{x:1209,y:668,width:88,height:146},
  codehelper:{x:586,y:482,width:430,height:248},
  film:{x:22,y:489,width:190,height:140},
  bio:{x:58,y:638,width:124,height:164},
};
const cameras = new WeakMap<HTMLElement,ReturnType<typeof createRoomCamera>>();
export const cameraFor = (root:HTMLElement) => cameras.get(root)!;
export function createRoomCamera(root:HTMLElement) {
  const artwork=root.querySelector<HTMLElement>('.inspection-artwork')!;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let key=root.dataset.initial as InspectionKey, animation:Animation|undefined;
  const svg=()=>artwork.querySelector<SVGSVGElement>('svg')!;
  const matrix=(m:DOMMatrix)=>`matrix(${m.a},${m.b},${m.c},${m.d},${m.e},${m.f})`;
  function destination() {
    const roomProject:Record<InspectionKey,string>={orta:'orta',curizm:'art',patron:'patron',mindsight:'mindsight',codehelper:'code',film:'film',bio:'bio'};
    const frame=svg().querySelector<SVGElement>(`.object[data-project="${roomProject[key]}"]`)?.dataset.cameraFrame?.split(',').map(Number);
    const b=frame?{x:frame[0],y:frame[1],width:frame[2],height:frame[3]}:objectFrames[key], w=root.clientWidth, h=root.clientHeight;
    if(key!=='bio') {
      // Reserve a readable control card, not a chapter reader. The object's
      // centre is still the centre of the viewport; its room coordinates never
      // change. Compact layouts put controls below the object, not over it.
      const desktop=w>=1100&&h>800;
      const title=root.querySelector<HTMLElement>('.inspection-title')!;
      const titleBottom=title.getBoundingClientRect().bottom-root.getBoundingClientRect().top;
      const top=desktop?Math.max(155,Math.ceil(titleBottom)+16):h<700?110:130;
      const cue=root.querySelector<HTMLElement>('.journey-cue')!;
      const stage=desktop?Math.max(100,h-top-cue.offsetHeight-160):h<700?Math.max(120,Math.min(190,h-300)):250;
      const scale=Math.min(w*(desktop?.55:.82)/b.width,stage/b.height);
      return `matrix(${scale},0,0,${scale},${w*.5-(b.x+b.width/2)*scale},${top+stage/2-(b.y+b.height/2)*scale})`;
    }
    // About is a text-first composition. Move the camera, not the portrait:
    // the original frame stays on its desk, to the side of the central profile.
    const mobile=w<=700, compact=h<=600;
    const portraitWidth=mobile?(compact?66:92):Math.min(220,w*.15);
    const scale=portraitWidth/b.width;
    const centerX=w*(mobile?.2:.12), centerY=mobile?(compact?139:166):Math.max(155,h*.43);
    return `matrix(${scale},0,0,${scale},${centerX-(b.x+b.width/2)*scale},${centerY-(b.y+b.height/2)*scale})`;
  }
  async function travel(to:string,duration:number,from?:string) {
    const scene=svg(), start=from??getComputedStyle(scene).transform;
    animation?.cancel(); animation=undefined; scene.style.transform=to;
    if(reduced.matches||!duration) { delete root.dataset.moving; return; }
    root.dataset.moving='true';
    const current=scene.animate([{transform:start},{transform:to}],{duration,easing:'cubic-bezier(.22,.7,.18,1)'});
    animation=current;
    await current.finished.catch(()=>{});
    if(animation===current) { delete root.dataset.moving; animation=undefined; }
  }
  function syncScreens() {
    const map:Record<string,string>={'orta-screen':'orta','curizm-screen':'art','patron-screen':'patron','mind-screen':'mindsight'};
    Object.entries(map).forEach(([id,project])=>{
      const state=root.querySelector<HTMLImageElement>(`#${id}`);
      const selector=`:scope .object[data-project="${project}"] > image`;
      const image=artwork.querySelector<SVGImageElement>(selector);
      const roomImages=root.dataset.embedded==='true'?[...document.querySelectorAll<SVGImageElement>(`#world ${selector.replace(':scope ','')}`)]:[];
      if(state?.hasAttribute('src')) for(const target of [image,...roomImages]) if(target) { target.setAttribute('href',state.src); target.style.opacity=state.style.opacity; }
    });
    const stateId:Partial<Record<InspectionKey,string>>={orta:'orta-screen',curizm:'curizm-screen',patron:'patron-screen',mindsight:'mind-screen'};
    const state=root.querySelector<HTMLImageElement>(`#${stateId[key]}`);
    const ko=root.dataset.lang==='ko';
    root.querySelector('#screen-description')!.textContent=state
      ? (state.style.opacity==='0'?(ko?'Patron TV 전원이 꺼져 있습니다.':'Patron TV is switched off.'):state.alt)
      : key==='bio'?(ko?'작업실 책상 위 액자 속 레오니드 최의 사진.':'Leonid Tsoy’s portrait, in its original frame on the studio desk.')
      : key==='codehelper'?(ko?'Python 편집기, 테스트, 힌트 비용이 있는 실제 CodeHelper 화면.':'Original CodeHelper screen with a Python editor, tests, and hint costs.')
      : (ko?'선반 위에 놓인 공개 다큐멘터리 The Story of TenZ의 표지.':'The Story of TenZ documentary artwork, standing on the room’s shelf.');
  }
  function select(next:InspectionKey,animate=true) {
    key=next; root.dataset.project=next;
    if(root.clientWidth) void travel(destination(),animate?850:0).then(()=>{
      // Task controls may change size while the camera is travelling.
      if(key===next&&!animation){void travel(destination(),0);root.dispatchEvent(new Event('camera:layout'));}
    });
    syncScreens();
  }
  async function enter(source:SVGSVGElement,instant=false) {
    const start=source.getScreenCTM();
    const clone=source.cloneNode(true) as SVGSVGElement;
    clone.querySelectorAll('.systems-overlay,.room-tooltip,.pin').forEach(el=>el.remove());
    clone.querySelectorAll('.highlighted,.selected').forEach(el=>el.classList.remove('highlighted','selected'));
    clone.querySelectorAll('[id]').forEach(el=>el.id=`inspect-${el.id}`);
    clone.id='inspect-room';
    clone.querySelectorAll('*').forEach(el=>{
      for(const attr of [...el.attributes]) if(attr.value.includes('url(#')) el.setAttribute(attr.name,attr.value.replaceAll('url(#','url(#inspect-'));
      el.removeAttribute('tabindex');
    });
    clone.removeAttribute('aria-labelledby'); clone.setAttribute('aria-hidden','true');
    artwork.replaceChildren(clone);
    const world=source.closest<HTMLElement>('.timber-world')!;
    for(const name of ['evening','lamp-off','is-raining','vinyl-playing']) artwork.classList.toggle(name,world.classList.contains(name));
    syncScreens();
    await travel(destination(),instant?0:1050,start?matrix(start):undefined);
    if(!animation){void travel(destination(),0);root.dispatchEvent(new Event('camera:layout'));}
  }
  async function exit(source:SVGSVGElement) {
    if(source.dataset.roomLayout!==svg().dataset.roomLayout)return;
    const end=source.getScreenCTM();
    if(end) await travel(matrix(end),800);
  }
  new MutationObserver(syncScreens).observe(root.querySelector('#orta-screen')!.parentElement!,{subtree:true,attributes:true,attributeFilter:['src','style','alt']});
  const layout=new ResizeObserver(()=>{if(root.clientWidth&&!animation){void travel(destination(),0);root.dispatchEvent(new Event('camera:layout'));}});
  layout.observe(root);
  layout.observe(root.querySelector('.journey-cue')!);
  layout.observe(root.querySelector('.inspection-title')!);
  reduced.addEventListener('change',()=>{if(reduced.matches){animation?.cancel();animation=undefined;delete root.dataset.moving;void travel(destination(),0);}});
  const camera={select,enter,exit}; cameras.set(root,camera);
  select(key,false);
  return camera;
}
