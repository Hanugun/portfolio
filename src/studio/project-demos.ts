import type { DeskKey, InspectionKey } from './desk-copy';
import { workflows, type Capture, type Copy, type Region } from './project-workflows';
import { createWorkflowState, cropGeometry } from './workflow-state';
import { createCodeStudy } from './code-study';

const anchors: Record<DeskKey, number[]> = {
  orta:[335,571,100,189.5], curizm:[1302,141,82.5,180], patron:[1235,379,324,182],
  mindsight:[1226,675,54,117.8], codehelper:[598,494,406,224], film:[29,496,176,99],
};
const stateImages: Partial<Record<DeskKey,string>> = {orta:'orta-screen',curizm:'curizm-screen',patron:'patron-screen',mindsight:'mind-screen'};
const esc = (v: unknown) => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

export function createProjectDemos(root: HTMLElement, ko: boolean) {
  const s = (en: string, kr: string) => ko ? kr : en;
  const text = (copy: Copy) => copy[ko ? 1 : 0];
  const imageSrc = (shot: Capture) => ko && shot.imageKo ? shot.imageKo : shot.image;
  const $ = (id: string) => root.querySelector<HTMLElement>(`#${id}`)!;
  const controls = root.querySelector<HTMLElement>('.lab-controls')!;
  const surface = root.querySelector<HTMLElement>('.product-surface')!;
  const viewer = root.querySelector<HTMLDialogElement>('.source-viewer')!;
  const body = viewer.querySelector<HTMLElement>('.source-viewer-body')!;
  const selection = createWorkflowState(workflows), current = selection.current;
  const study = createCodeStudy(root, ko);
  let active: InspectionKey = 'orta', previousFocus: HTMLElement | null = null, showWhole = false, tracking = false;
  const step = () => workflows[active as DeskKey].steps.find(item => item.id === current[active as DeskKey])!;

  function syncPosition() {
    if (active === 'bio') { surface.hidden = true; return; }
    const matrix = root.querySelector<SVGSVGElement>('.inspection-artwork>svg')?.getScreenCTM();
    if (!matrix) return;
    const [x,y,w,h] = anchors[active], p = new DOMPoint(x,y).matrixTransform(matrix), box = root.getBoundingClientRect();
    surface.hidden = false;
    Object.assign(surface.style,{left:`${p.x-box.left+root.scrollLeft}px`,top:`${p.y-box.top+root.scrollTop}px`,width:`${w*matrix.a}px`,height:`${h*matrix.d}px`});
  }
  function track() {
    if (tracking) return;
    tracking = true;
    const frame = () => { syncPosition(); if (root.dataset.moving === 'true') requestAnimationFrame(frame); else tracking = false; };
    requestAnimationFrame(frame);
  }
  new MutationObserver(track).observe(root,{attributes:true,attributeFilter:['data-moving','data-project']});
  new MutationObserver(() => { syncRoomCapture(); track(); }).observe(root.querySelector('.inspection-artwork')!,{childList:true});
  new ResizeObserver(() => { syncPosition(); requestAnimationFrame(syncPosition); }).observe(root);
  window.addEventListener('resize', () => requestAnimationFrame(syncPosition));
  function syncRoomCapture() {
    if (active === 'bio') return;
    const shot = step().capture, id = stateImages[active];
    if (id) { const img=root.querySelector<HTMLImageElement>(`#${id}`)!; img.src=imageSrc(shot); img.alt=text(shot.alt); img.style.opacity='1'; }
    const project = active === 'codehelper' ? 'code' : active === 'curizm' ? 'art' : active;
    for (const room of [root.querySelector('.inspection-artwork>svg'),root.dataset.embedded==='true'?document.querySelector('#world #room'):null]) {
      room?.querySelector<SVGImageElement>(`.object[data-project="${project}"] > image`)?.setAttribute('href',imageSrc(shot));
    }
    $('screen-description').textContent = text(shot.alt);
  }
  const image = (shot: Capture, extra = '') => `<img src="${esc(imageSrc(shot))}" alt="${esc(text(shot.alt))}" draggable="false" ${extra}>`;
  const provenance = (shot: Capture) => shot.sourceUrl ? `<a href="${esc(shot.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(shot.source)} ↗</a>` : esc(shot.source);
  function nextButton() {
    if (active==='bio'||!step().next) return '';
    const next=workflows[active].steps.find(item=>item.id===step().next)!;
    return `<button type="button" class="workflow-next" data-workflow-step="${next.id}" aria-controls="product-output">${s('Next','다음')}: ${esc(text(next.label))} <span aria-hidden="true">→</span></button>`;
  }
  function render() {
    if (active==='bio') return;
    const flow=workflows[active], item=step(), design=item.capture.sourceUrl??flow.design;
    const focused=controls.contains(document.activeElement)?document.activeElement as HTMLElement:null;
    const focusedStep=focused?.closest<HTMLElement>('[data-workflow-step]')?.dataset.workflowStep;
    $('lab-title').textContent=text(flow.title); $('lab-mission').textContent=text(flow.mission);
    $('lab-ownership').textContent=text(flow.ownership); $('workflow-source').textContent=text(flow.source);
    $('lab-result-title').textContent=text(item.title); $('lab-result-detail').textContent=text(item.why);
    const steps=`<ol class="workflow-steps">${flow.steps.map((v,i)=>`<li><button type="button" data-workflow-step="${v.id}" aria-controls="product-output" ${v.id===current[active]?'aria-current="step"':''}><small>${String(i+1).padStart(2,'0')}</small><span>${esc(text(v.label))}</span></button></li>`).join('')}</ol>`;
    const studyControls=active==='codehelper'?`<button type='button' class='study-open' data-study-action='open'>${s('Draw a real question','실제 문제 뽑기')} <span aria-hidden='true'>↗</span></button><p class='study-open-note'>${s('75 built-in problems · 16 topics · no repeats this visit','내장 문제 75개 · 주제 16개 · 이번 방문에서 중복 없이')}</p><small class='study-original-label'>${s('OR EXPLORE THE ORIGINAL APP CAPTURE','또는 앱 원본 캡처 살펴보기')}</small>`:'';
    controls.innerHTML=`${studyControls}${steps}<div class="workflow-caption"><small>${s('ON THE SCREEN','화면에서 볼 수 있는 것')}</small><p>${esc(text(item.caption))}</p></div>${item.companion?`<figure class="workflow-companion">${image(item.companion)}<figcaption>${s('The original phone screen','휴대폰 원본 화면')}</figcaption></figure>`:''}${nextButton()}<button type="button" class="workflow-inspect" data-workflow="inspect">${item.video?s('Watch the real film','실제 영화 보기'):s('View larger','크게 보기')} ↗</button>${design?`<a class="workflow-design" href="${esc(design)}" target="_blank" rel="noopener noreferrer">${s('Open this frame in Figma','이 프레임을 Figma에서 열기')} ↗</a>`:''}`;
    const r=item.hotspot, a=item.advance;
    const linkButton = (target: string, region: Region) => {
      const destination=flow.steps.find(v=>v.id===target)!;
      return `<button type="button" class="workflow-hotspot" data-workflow-step="${esc(target)}" aria-controls="product-output" style="left:${region[0]}%;top:${region[1]}%;width:${region[2]}%;height:${region[3]}%" aria-label="${esc(s('Show screen: ','화면 보기: ')+text(destination.label))}"></button>`;
    };
    const screenControls=flow.screenLinks
      ? (flow.screenLinks[item.id]??[]).map(link=>linkButton(link.target,link.region)).join('')
      : `${r?`<button type="button" class="workflow-hotspot" data-workflow="inspect" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%" aria-label="${esc(s('Inspect original screen: ','원본 화면 자세히 보기: ')+text(item.label))}"></button>`:`<button type="button" class="workflow-play" data-workflow="inspect" aria-label="${esc(s('Watch the actual film','실제 영화 보기'))}"><span aria-hidden="true">▶</span></button>`}${a?linkButton(item.next!,a):''}`;
    surface.innerHTML=`<div class="workflow-original">${image(item.capture)}${screenControls}</div>`;
    syncRoomCapture(); syncPosition();
    if(focusedStep) controls.querySelector<HTMLElement>(`[data-workflow-step="${focusedStep}"]`)?.focus();
    if(viewer.open)renderViewer();
  }
  function renderViewer() {
    if(active==='bio')return;
    const item=step(), crop=item.focus&&!showWhole?item.focus:null;
    $('source-viewer-title').textContent=text(item.title);
    if(item.video)body.innerHTML=`<iframe class="workflow-film" title="${esc(text(item.title))}" src="https://www.youtube-nocookie.com/embed/${item.video}?rel=0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    else{
      const figure=(shot: Capture)=>`<figure class="source-capture ${shot.portrait?'is-portrait':''}">${image(shot)}<figcaption>${provenance(shot)}</figcaption></figure>`;
      const geometry=crop?cropGeometry(crop,1600,1025):null;
      const detail=geometry?`<figure class="source-detail"><div style="aspect-ratio:${geometry.aspect}">${image(item.capture,`style="position:absolute;width:${geometry.width}%;max-width:none;left:${geometry.left}%;top:${geometry.top}%"`)}</div><figcaption>${provenance(item.capture)}</figcaption></figure>`:figure(item.capture);
      body.innerHTML=`<div class="source-captures ${item.companion?'is-paired':''}">${detail}${item.companion?figure(item.companion):''}</div>`;
    }
    viewer.querySelector<HTMLElement>('.source-viewer-caption')!.textContent=text(item.caption);
    viewer.querySelector<HTMLElement>('.source-viewer-actions')!.innerHTML=`${item.focus?`<button type="button" data-workflow="whole">${showWhole?s('Magnify this detail','이 부분 확대'):s('Show the whole original','전체 원본 보기')}</button>`:''}${nextButton()}`;
    body.scrollTop=0;
  }
  function inspect(){
    if(active==='bio')return;
    previousFocus=document.activeElement as HTMLElement;showWhole=false;renderViewer();
    if(!viewer.open)viewer.showModal();
  }
  function pause(){if(viewer.open)viewer.close();study.close();}
  viewer.addEventListener('close',()=>{body.replaceChildren();const target=previousFocus?.isConnected?previousFocus:active==='bio'?$('step-back'):controls.querySelector<HTMLElement>('[data-workflow="inspect"]');target?.focus({preventScroll:true});});
  viewer.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
  viewer.addEventListener('click',e=>{if(e.target===viewer){const b=viewer.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)viewer.close();}});
  root.addEventListener('click',e=>{
    if(active==='bio')return;
    const target=(e.target as Element).closest<HTMLElement>('[data-workflow],[data-workflow-step]');
    if(!target||!root.contains(target))return;
    const next=target.dataset.workflowStep, action=target.dataset.workflow;
    if(next&&selection.select(active,next)){
      const fromSurface=surface.contains(target);
      showWhole=false;render();
      if(viewer.open)viewer.querySelector<HTMLElement>('[data-workflow="close"]')?.focus({preventScroll:true});
      else if(fromSurface){
        // A device action must keep its replacement capture in view, not jump
        // down to the (potentially much longer) mobile chapter list.
        const nextSurface=surface.querySelector<HTMLElement>('[data-workflow-step]')??surface.querySelector<HTMLElement>('[data-workflow="inspect"]');
        nextSurface?.focus({preventScroll:true});
      }
    }else if(action==='inspect')inspect();
    else if(action==='close')viewer.close();
    else if(action==='whole'){showWhole=!showWhole;renderViewer();viewer.querySelector<HTMLElement>('[data-workflow="whole"]')?.focus({preventScroll:true});}
    else if(action==='restart'){selection.reset(active);render();}
  });
  root.closest('dialog')?.addEventListener('close',pause);
  return {select(next: InspectionKey){if(next!==active)pause();active=next;if(active==='bio')surface.hidden=true;else render();},pause};
}
