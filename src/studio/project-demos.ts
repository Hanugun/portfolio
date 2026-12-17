import type { DeskKey, InspectionKey } from './desk-copy';
import { workflows, type Capture, type Copy, type Region, type WorkflowStep } from './project-workflows';
import { cropGeometry } from './workflow-state';
import { journeys } from './project-journeys';
import { createJourneyState } from './journey-state';
import type { createCodeStudy } from './code-study';
import { projectBriefs } from './project-briefs';
import { setupFilmProduction } from './film-production';
import { inspectionLayout, isWideInspection } from './inspection-layout';

const anchors: Record<DeskKey, number[]> = {
  orta:[335,571,100,189.5], curizm:[1302,141,82.5,180], patron:[1235,379,324,182],
  mindsight:[1226,675,54,117.8], codehelper:[598,494,406,224], film:[29,496,176,99],
};
const stateImages: Partial<Record<DeskKey,string>> = {orta:'orta-screen',curizm:'curizm-screen',patron:'patron-screen',mindsight:'mind-screen'};
const esc = (v: unknown) => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

export function createProjectDemos(root: HTMLElement, ko: boolean) {
  setupFilmProduction(root);
  const s=(en:string,kr:string)=>ko?kr:en, text=(copy:Copy)=>copy[ko?1:0];
  const imageSrc=(shot:Capture)=>ko&&shot.imageKo?shot.imageKo:shot.image;
  const $=(id:string)=>root.querySelector<HTMLElement>(`#${id}`)!;
  const controls=root.querySelector<HTMLElement>('.lab-controls')!, surface=root.querySelector<HTMLElement>('.product-surface')!;
  const cue=root.querySelector<HTMLElement>('.journey-cue')!, viewer=root.querySelector<HTMLDialogElement>('.source-viewer')!;
  const context=root.querySelector<HTMLDialogElement>('.project-context')!;
  const briefTrigger=root.querySelector<HTMLButtonElement>('[data-open-brief]')!;
  briefTrigger.addEventListener('click',()=>{
    $('brief-project').textContent=$('project-name').textContent;
    context.showModal();
    context.querySelector<HTMLElement>('.context-body')!.scrollTop=0;
  });
  root.querySelector('[data-close-brief]')!.addEventListener('click',()=>context.close());
  context.addEventListener('close',()=>briefTrigger.focus({preventScroll:true}));
  context.addEventListener('keydown',event=>{
    if(event.key==='Escape')event.stopPropagation();
  });
  context.addEventListener('click',event=>{
    if(event.target!==context)return;
    const box=context.getBoundingClientRect();
    if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)context.close();
  });
  const body=viewer.querySelector<HTMLElement>('.source-viewer-body')!, selection=createJourneyState(journeys,workflows);
  let active:InspectionKey='orta', previousFocus:HTMLElement|null=null, showWhole=false, tracking=false;
  let sourceOverride:WorkflowStep|null=null, study:ReturnType<typeof createCodeStudy>|undefined, openingStudy=false;
  const view=()=>selection.view(active as DeskKey);
  const step=()=>workflows[active as DeskKey].steps.find(item=>item.id===view().stage.screen)!;
  const image=(shot:Capture,extra='')=>`<img src="${esc(imageSrc(shot))}" alt="${esc(text(shot.alt))}" draggable="false" ${extra}>`;
  const provenance=(shot:Capture)=>shot.sourceUrl?`<a href="${esc(shot.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(shot.source)} ↗</a>`:esc(shot.source);

  // A real, public slice lives in the laptop, not in a second dialog.
  async function prepareStudy(){
    if(study){if(active==='codehelper'){study.open();root.dataset.studyReady='true';syncPosition();}return;}
    if(openingStudy)return;
    openingStudy=true;
    try {
      const module=await import('./code-study');study=module.createCodeStudy(root,ko);
      if(active==='codehelper'){study.open();root.dataset.studyReady='true';syncPosition();}
    } catch {
      controls.textContent=s('The question bank could not load. Select CodeHelper again to retry.','문제를 불러오지 못했습니다. CodeHelper를 다시 선택해 주세요.');
    } finally {openingStudy=false;}
  }
  root.addEventListener('click',async event=>{
    const button=(event.target as Element).closest<HTMLButtonElement>('[data-study-action="open"]');
    if(!button)return;
    if(study)study.draw();else await prepareStudy();
  });
  function syncPosition(){
    if(active==='bio'){surface.hidden=true;cue.hidden=true;return;}
    // Include the portrait room's furniture placement, not just the camera.
    const project=active==='codehelper'?'code':active==='curizm'?'art':active;
    const matrix=root.querySelector<SVGGraphicsElement>(`.inspection-artwork .object[data-project="${project}"]`)?.getScreenCTM();if(!matrix)return;
    const [x,y,w,h]=anchors[active], p=new DOMPoint(x,y).matrixTransform(matrix), box=root.getBoundingClientRect();
    const left=p.x-box.left+root.scrollLeft,top=p.y-box.top+root.scrollTop,width=w*matrix.a,height=h*matrix.d;
    surface.hidden=false;cue.hidden=false;
    Object.assign(surface.style,{left:`${left}px`,top:`${top}px`,width:`${width}px`,height:`${height}px`});
    const titleBottom=root.querySelector<HTMLElement>('.inspection-title')!.getBoundingClientRect().bottom-box.top;
    const layout=inspectionLayout(root.clientWidth,root.clientHeight,titleBottom,active==='film',isWideInspection());
    let cueTop=layout.wide?layout.top:top+height+24;
    if(active==='codehelper'){
      const native=root.querySelector<HTMLElement>('.code-study')!;
      Object.assign(native.style,{left:`${left}px`,top:`${top}px`,width:`${width}px`,height:`${height}px`});
      // Keep the real desktop app layout when a fitted monitor is narrower
      // than its responsive breakpoint; do not turn it into a cropped phone UI.
      const frame=native.querySelector<HTMLIFrameElement>('iframe')!;
      const desktop=isWideInspection();
      const scale=desktop?Math.min(1,width/760):1;
      Object.assign(frame.style,{width:desktop?`${width/scale}px`:'100%',height:desktop?`${height/scale}px`:'100%',transform:`scale(${scale})`,transformOrigin:'top left'});
      root.style.setProperty('--native-content-top',`${top+height+32}px`);
      if(!desktop&&!native.hidden)cueTop=native.offsetTop+native.offsetHeight+12;
    }
    // Production chapters need a reading width independent of the small TV.
    // Tying their width to the fitted TV made them taller as the TV shrank.
    const cueWidth=layout.controlsWidth;
    const center=layout.wide?root.clientWidth-24-cueWidth/2:root.clientWidth/2;
    Object.assign(cue.style,{left:`${center}px`,top:`${cueTop}px`,width:`${cueWidth}px`});
    root.style.setProperty('--journey-content-top',`${Math.max(top+height,cueTop+cue.offsetHeight)+28}px`);
    root.style.setProperty('--native-after-controls',`${cue.offsetHeight+36}px`);
  }
  function track(){
    if(tracking)return;tracking=true;
    const frame=()=>{syncPosition();if(root.dataset.moving==='true')requestAnimationFrame(frame);else tracking=false;};requestAnimationFrame(frame);
  }
  new MutationObserver(track).observe(root,{attributes:true,attributeFilter:['data-moving','data-project']});
  new MutationObserver(()=>{syncRoomCapture();track();}).observe(root.querySelector('.inspection-artwork')!,{childList:true});
  new ResizeObserver(()=>{syncPosition();requestAnimationFrame(syncPosition);}).observe(root);
  new ResizeObserver(syncPosition).observe(cue);
  root.addEventListener('native-resize',syncPosition);
  root.addEventListener('camera:layout',syncPosition);
  window.addEventListener('resize',()=>requestAnimationFrame(syncPosition));
  function syncRoomCapture(){
    if(active==='bio')return;
    const shot=step().capture,id=stateImages[active];
    if(id){const img=root.querySelector<HTMLImageElement>(`#${id}`)!;img.src=imageSrc(shot);img.alt=text(shot.alt);img.style.opacity='1';}
    const project=active==='codehelper'?'code':active==='curizm'?'art':active;
    for(const room of [root.querySelector('.inspection-artwork>svg'),...(root.dataset.embedded==='true'?document.querySelectorAll('#world .timber-art'):[])])room?.querySelector<SVGImageElement>(`.object[data-project="${project}"] > image`)?.setAttribute('href',imageSrc(shot));
    $('screen-description').textContent=text(shot.alt);
  }
  function primaryButton(extra=''){
    const {stage,next}=view();
    if(active==='codehelper')return `<button type="button" class="workflow-next study-open ${extra}" data-study-action="open">${esc(text(stage.action!))} <span aria-hidden="true">↗</span></button>`;
    if(step().video)return `<button type="button" class="workflow-next ${extra}" data-workflow="inspect">${s('Watch the real film','실제 영화 보기')} <span aria-hidden="true">▶</span></button>`;
    if(!next)return taskButton(extra);
    return `<button type="button" class="workflow-next ${extra}" data-workflow-control="next" data-workflow-step="${next.screen}" aria-controls="product-output">${esc(text(stage.action!))} <span aria-hidden="true">→</span></button>`;
  }
  function taskButton(extra=''){
    const {following}=view();
    return `<button type="button" class="workflow-next journey-finish ${extra}" data-workflow="${following?'choices':'restart'}">${following?esc(s('Next: ','다음: ')+text(following.label)):s('Start again','다시 시작')} <span aria-hidden="true">→</span></button>`;
  }
  function render(){
    if(active==='bio')return;
    const flow=workflows[active],item=step(),brief=projectBriefs[active],{journey,index,stage,previous,next}=view(),done=!next&&journey.stages.length>1;
    root.querySelector<HTMLElement>('.film-production')!.hidden=active!=='film';
    $('journey-choices').innerHTML=journeys[active].map(task=>`<button type="button" data-journey="${task.id}" aria-pressed="${task.id===journey.id}">${esc(text(task.label))}</button>`).join('');
    $('journey-choices').hidden=journeys[active].length===1;
    $('lab-title').textContent=text(brief.headline);$('lab-org').textContent=text(brief.org);
    $('lab-stack').innerHTML=brief.stack.split(' · ').map(tool=>`<li>${esc(tool)}</li>`).join('');
    if(active==='codehelper')$('inspection-location').textContent=s('Choose topics → draw a random question','주제 선택 → 무작위 문제 뽑기');
    $('journey-progress').innerHTML=journey.stages.length===1?'':journey.stages.map((point,i)=>`<li class="${i<index?'is-past':''}"><button type="button" data-workflow-step="${point.screen}" ${i===index?'aria-current="step"':''} aria-label="${esc(`${s('Step','단계')} ${i+1}: ${text(point.label)}`)}"><span>${i<index?'✓':i+1}</span></button></li>`).join('');
    $('lab-step').textContent=done?s('TASK COMPLETE','체험 완료'):journey.stages.length===1?s('TRY IT YOURSELF','직접 체험하기'):`${s('STEP','단계')} ${String(index+1).padStart(2,'0')} / ${String(journey.stages.length).padStart(2,'0')}`;
    $('lab-result-title').textContent=done?s('The result','이 흐름의 결과'):text(stage.label);
    $('lab-result-detail').textContent=text(done?journey.result:stage.detail);root.dataset.journeyComplete=String(done);
    const back=previous?`<button type="button" class="workflow-previous" data-workflow-control="previous" data-workflow-step="${previous.screen}" aria-label="${esc(s('Back to ','이전 단계: ')+text(previous.label))}">←</button>`:'';
    const hint=stage.target?s('Use the marked screen control, or the button above.','화면에 표시된 버튼이나 위의 버튼을 눌러 보세요.'):active==='codehelper'?s('75 real problems · no personal data','실제 문제 75개 · 개인 데이터 없음'):item.video?s('Opens the published film in a real player.','실제 플레이어에서 공개 영화를 엽니다.'):next?s('Follow the supplied product screens.','실제 제품 화면으로 이어집니다.'):s('Choose another task above, or reset this one.','위에서 다른 체험을 고르거나 초기화할 수 있습니다.');
    controls.innerHTML=`<div class="workflow-navigation">${back}${primaryButton('journey-cue-action')}</div>${item.video?taskButton('journey-next-film'):`<button type="button" class="workflow-inspect" data-workflow="inspect">${s('Original screen','원본 화면 보기')} ↗</button>`}`;
    if(active==='codehelper')controls.innerHTML=`<p class="native-disclosure">${s('The supplied CodeHelper frontend, connected only to the public problem bank. No personal history, scores, solutions or hidden tests. Execution and local AI stay in the desktop app.','제공받은 실제 CodeHelper 프론트엔드와 공개 문제만 연결했습니다. 개인 이력·점수·풀이·숨겨진 테스트는 포함하지 않습니다. 실행과 로컬 AI는 실제 데스크톱 앱의 기능입니다.')}</p><p class="native-draw-status" role="status" aria-live="polite"></p><nav class="native-session-controls" aria-label="${s('Draws in this visit only','이번 방문에서 뽑은 문제만')}"><button type="button" data-native-action="home">${s('Choose topics','주제 선택')}</button><button type="button" data-native-action="previous" disabled>← ${s('Previous draw','이전 문제')}</button><button type="button" data-native-action="next" disabled>${s('Next draw','다음 문제')} →</button></nav><a class="native-original-link" href="/codehelper-preview/?lang=${ko?'ko':'en'}" target="_blank" rel="noopener noreferrer">${s('Open this frontend full size','전체 크기로 프론트엔드 열기')} ↗</a> · <button type="button" class="workflow-inspect" data-workflow="inspect">${s('Original app capture','앱 원본 캡처')} ↗</button>`;
    $('lab-mission').textContent=text(brief.purpose);$('lab-evidence').textContent=text(brief.evidence);
    $('lab-ownership').innerHTML=brief.contributions.map(part=>`<li>${esc(text(part))}</li>`).join('');
    $('workflow-source').textContent=text(flow.source);
    $('journey-built').textContent=text(journey.built);
    $('journey-pipeline').innerHTML=journey.pipeline.map((part,i)=>`<li><small>${String(i+1).padStart(2,'0')}</small><span>${esc(text(part))}</span></li>`).join('');
    $('journey-companion').innerHTML=item.companion?`<figure class="workflow-companion">${image(item.companion)}<figcaption>${s('Phone companion · original capture','휴대폰 앱 · 원본 캡처')}</figcaption></figure>`:'';
    const design=item.capture.sourceUrl??flow.design;
    $('journey-archive').innerHTML=`<ol class="workflow-steps">${flow.steps.map(source=>`<li><button type="button" data-workflow="source" data-source-screen="${source.id}">${esc(text(source.label))} <span aria-hidden="true">↗</span></button></li>`).join('')}</ol>${design?`<a class="workflow-design" href="${esc(design)}" target="_blank" rel="noopener noreferrer">${s('Open the original Figma design','Figma 원본 디자인 열기')} ↗</a>`:''}`;
    const linkButton=(target:string,region:Region,primary=false)=>{
      const destination=flow.steps.find(v=>v.id===target)!;
      return `<button type="button" class="workflow-hotspot${primary?' is-next':''}" data-workflow-step="${target}" aria-controls="product-output" style="left:${region[0]}%;top:${region[1]}%;width:${region[2]}%;height:${region[3]}%" aria-label="${esc(primary?text(stage.action!):text(destination.label))}">${primary?'<span class="journey-marker" aria-hidden="true"></span>':''}</button>`;
    };
    const links=flow.screenLinks?(flow.screenLinks[item.id]??[]).map(link=>linkButton(link.target,link.region,link.target===next?.screen)).join(''):stage.target&&next?linkButton(next.screen,stage.target,true):item.video?`<button type="button" class="workflow-play" data-workflow="inspect" aria-label="${s('Watch the real film','실제 영화 보기')}"><span aria-hidden="true">▶</span></button>`:'';
    surface.innerHTML=`<div class="workflow-original">${image(item.capture)}${links}</div>`;
    surface.setAttribute('aria-label',s('Product screen: ','제품 화면: ')+text(stage.label));syncRoomCapture();syncPosition();if(viewer.open)renderViewer();
    if(active==='codehelper')void prepareStudy();
  }
  function renderViewer(){
    if(active==='bio')return;
    const item=sourceOverride??step(),crop=item.focus&&!showWhole?item.focus:null;$('source-viewer-title').textContent=text(item.title);
    if(item.video)body.innerHTML=`<iframe class="workflow-film" title="${esc(text(item.title))}" src="https://www.youtube-nocookie.com/embed/${item.video}?rel=0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    else{
      const figure=(shot:Capture)=>`<figure class="source-capture ${shot.portrait?'is-portrait':''}">${image(shot)}<figcaption>${provenance(shot)}</figcaption></figure>`,geometry=crop?cropGeometry(crop,1600,1025):null;
      const detail=geometry?`<figure class="source-detail"><div style="aspect-ratio:${geometry.aspect}">${image(item.capture,`style="position:absolute;width:${geometry.width}%;max-width:none;left:${geometry.left}%;top:${geometry.top}%"`)}</div><figcaption>${provenance(item.capture)}</figcaption></figure>`:figure(item.capture);
      body.innerHTML=`<div class="source-captures ${item.companion?'is-paired':''}">${detail}${item.companion?figure(item.companion):''}</div>`;
    }
    viewer.querySelector<HTMLElement>('.source-viewer-caption')!.textContent=text(item.caption);
    const whole=item.focus?`<button type="button" data-workflow="whole">${showWhole?s('Magnify this detail','이 부분 확대'):s('Show the whole original','전체 원본 보기')}</button>`:'';
    viewer.querySelector<HTMLElement>('.source-viewer-actions')!.innerHTML=`${whole}${!sourceOverride&&view().next?primaryButton():''}`;body.scrollTop=0;
  }
  function inspect(source:WorkflowStep|null=null){if(active==='bio')return;previousFocus=document.activeElement as HTMLElement;sourceOverride=source;showWhole=false;renderViewer();if(!viewer.open)viewer.showModal();}
  function pause(){if(viewer.open)viewer.close();if(context.open)context.close();study?.close();}
  viewer.addEventListener('close',()=>{body.replaceChildren();sourceOverride=null;const target=previousFocus?.isConnected?previousFocus:active==='bio'?$('step-back'):controls.querySelector<HTMLElement>('[data-workflow="inspect"]');target?.focus({preventScroll:true});});
  viewer.addEventListener('keydown',event=>{if(event.key==='Escape')event.stopPropagation();});
  viewer.addEventListener('click',event=>{if(event.target===viewer){const b=viewer.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)viewer.close();}});
  function focusAfterAdvance(fromDevice:boolean,backward=false){
    if(viewer.open){viewer.querySelector<HTMLElement>('[data-workflow="close"]')?.focus({preventScroll:true});return;}
    if(backward){(controls.querySelector<HTMLElement>('[data-workflow-control="previous"]')??$('journey-progress').querySelector<HTMLElement>('[aria-current="step"]'))?.focus();return;}
    const compact=!isWideInspection();
    const target=compact&&active==='film'?surface.querySelector<HTMLElement>('.workflow-play'):compact||fromDevice?cue.querySelector<HTMLElement>('.journey-cue-action'):(controls.querySelector<HTMLElement>('[data-workflow-control="next"], [data-workflow="choices"]')??cue.querySelector<HTMLElement>('.journey-cue-action'));
    target?.focus({preventScroll:true});
    if(compact)target?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  }
  root.addEventListener('click',event=>{
    if(active==='bio')return;
    const target=(event.target as Element).closest<HTMLElement>('[data-workflow],[data-workflow-step],[data-journey]');if(!target||!root.contains(target))return;
    const next=target.dataset.workflowStep,action=target.dataset.workflow,task=target.dataset.journey;
    if(task&&selection.choose(active,task)){render();if(!isWideInspection())focusAfterAdvance(true);else $('journey-choices').querySelector<HTMLElement>(`[data-journey="${task}"]`)?.focus({preventScroll:true});}
    else if(next&&selection.select(active,next)){const fromDevice=surface.contains(target)||cue.contains(target),progress=target.closest('#journey-progress');showWhole=false;render();if(progress)$('journey-progress').querySelector<HTMLElement>('[aria-current="step"]')?.focus();else focusAfterAdvance(fromDevice,target.dataset.workflowControl==='previous');}
    else if(action==='inspect')inspect();
    else if(action==='source')inspect(workflows[active].steps.find(item=>item.id===target.dataset.sourceScreen)??null);
    else if(action==='close')viewer.close();
    else if(action==='whole'){showWhole=!showWhole;renderViewer();viewer.querySelector<HTMLElement>('[data-workflow="whole"]')?.focus({preventScroll:true});}
    else if(action==='restart'){selection.reset(active);render();focusAfterAdvance(false);}
    else if(action==='choices'){
      if(selection.advanceTask(active)){showWhole=false;render();focusAfterAdvance(true);}
    }
  });
  root.closest('dialog')?.addEventListener('close',pause);
  return {select(next:InspectionKey){if(next!==active)pause();active=next;if(active==='bio'){surface.hidden=true;cue.hidden=true;}else render();},pause};
}
