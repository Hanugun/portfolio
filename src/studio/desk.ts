import { deskAssets } from './desk-markup';
import { startNoteReplays } from './notes-replay';
import { deskKey, deskKeys, deskPath, projectsForDesk, roomKey, type DeskKey, type InspectionKey } from './desk-copy';
import type { Lang } from '../ink/content';
import { createRoomCamera } from './room-camera';
import { walkthroughs } from './project-walkthrough';

// This is an explicitly local demonstration, never a live product connection.
// A sale is appended once by command ID; reconnecting only acknowledges IDs.
interface Sale { id: string; amount: number; created: string }
document.querySelectorAll<HTMLElement>('.desk-experience').forEach(root => {
  const lang = root.dataset.lang as Lang;
  const ko = lang === 'ko';
  const embedded = root.dataset.embedded === 'true';
  const projects = projectsForDesk(lang);
  const stories = walkthroughs(lang);
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`#${id}`)!;
  const all = <T extends HTMLElement = HTMLElement>(selector: string) => [...root.querySelectorAll<T>(selector)];
  const say = (en: string, kr: string) => ko ? kr : en;
  const notes = root.querySelector<HTMLDialogElement>('.field-notes')!;
  const notesContent = root.querySelector<HTMLElement>('.notes-content')!;
  const storageKey = 'leo-desk-sales-v1';
  let active: InspectionKey = root.dataset.initial as DeskKey;
  let chapter = 0;
  let online = false;
  let sales: Sale[] = [];
  let synced = new Set<string>();
  let toastTimer: number;
  let previousNotesFocus: HTMLElement | null = null;
  let stopNoteReplays = () => {};
  function mergeSaved() { try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    if (Array.isArray(saved.sales)) {
      const ids = new Set(sales.map(s => s.id));
      sales = [...sales, ...saved.sales.filter((s: Sale) => s && typeof s.id === 'string' && s.amount === 1960000 && typeof s.created === 'string' && !ids.has(s.id) && !!ids.add(s.id))];
    }
    if (Array.isArray(saved.synced)) saved.synced.forEach((id: unknown) => { if (typeof id === 'string' && sales.some(s => s.id === id)) synced.add(id); });
  } catch { /* The desk also works without browser storage. */ } }
  mergeSaved();
  function persist() {
    mergeSaved();
    try { localStorage.setItem(storageKey, JSON.stringify({ sales, synced: [...synced] })); return true; }
    catch { return false; }
  }
  window.addEventListener('storage', event => { if (event.key === storageKey) { mergeSaved(); renderLedger(); } });
  const camera = createRoomCamera(root);
  function toast(title: string, description: string) {
    $('toast-title').textContent = title;
    $('toast-description').textContent = description;
    $('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => $('toast').classList.remove('show'), 3800);
  }
  function renderLedger() {
    $('new-entries').replaceChildren();
    if (sales.length > 3) {
      const earlier = document.createElement('div'); earlier.className = 'ledger-row';
      earlier.textContent = say(`… ${sales.length - 3} earlier demo records`, `… 이전 데모 기록 ${sales.length - 3}건`);
      $('new-entries').append(earlier);
    }
    sales.slice(-3).forEach((sale, i) => {
      const row = document.createElement('div'); row.className = 'ledger-row new';
      const label = document.createElement('span'); label.textContent = `${String(sales.length - Math.min(sales.length, 3) + i + 4).padStart(4, '0')} ${say('SALE','판매')}`;
      const amount = document.createElement('b'); amount.textContent = '+ 1,960,000'; row.append(label, amount); $('new-entries').append(row);
    });
    const count = String(sales.length + 3).padStart(3, '0');
    $('record-count').textContent = `${count} / ${count} ${say('KEPT','보존')}`;
    const pending = sales.filter(s => !synced.has(s.id)).length;
    $('receipt-foot').textContent = sales.length ? (pending ? say(`${pending} demo sales queued on this device.`, `이 기기에서 데모 판매 ${pending}건이 대기 중입니다.`) : say('All demo sales acknowledged. Every entry kept.', '모든 데모 판매 확인 완료. 원본은 그대로 보존됩니다.')) : say('A correction is a new line. Never an erased one.', '정정은 새 기록으로. 기존 기록은 지우지 않습니다.');
    if (active === 'orta') $('signal-sticker').innerHTML = online ? say('<strong>CONNECTED.</strong>Simulated connection.', '<strong>연결됨.</strong>시뮬레이션입니다.') : `<strong>${say('NO SIGNAL.','오프라인.')}</strong>${pending ? say(`${pending} sales safe.`, `${pending}건 보관 중.`) : say('Still open.','영업은 계속됩니다.')}`;
  }
  function appendSale(sale: Sale) {
    if (sales.some(s => s.id === sale.id)) return false;
    sales = [...sales, Object.freeze(sale)];
    return true;
  }
  $('checkout').addEventListener('click', () => {
    const sale = { id: crypto.randomUUID(), amount: 1960000, created: new Date().toISOString() };
    appendSale(sale); if (online) synced.add(sale.id);
    const stored = persist(); renderLedger();
    toast(say(online ? 'Sale recorded · demo' : 'Sale saved. Still offline.', online ? '판매 기록 완료 · 데모' : '판매를 저장했어요. 오프라인 상태입니다.'), stored ? say('1,960,000 UZS · a new line, not an overwritten total.', '1,960,000 UZS · 합계를 덮어쓰지 않고 새 기록을 추가합니다.') : say('Browser storage unavailable: this sale lasts until you leave.', '브라우저 저장소를 사용할 수 없어 이 판매는 페이지를 떠날 때까지 유지됩니다.'));
  });
  $('retry').addEventListener('click', () => {
    if (!sales.length) { $('retry-result').textContent = say('Ring a sale on the phone first.', '먼저 휴대폰에서 판매를 등록해 보세요.'); return; }
    appendSale(sales[sales.length - 1]); persist(); renderLedger();
    $('retry-result').textContent = say(`Same key → ${sales.length} demo entries. No duplicate.`, `같은 키 → 데모 ${sales.length}건. 중복 없음.`);
    toast(say('One request. One sale.','요청 하나, 판매 하나.'), say('The repeated command ID was already recorded.','같은 명령 ID가 이미 기록되어 있습니다.'));
  });
  $('connect').addEventListener('click', () => {
    mergeSaved();
    online = !online;
    if (online) sales.forEach(s => synced.add(s.id));
    persist(); renderLedger();
    $('connect').classList.toggle('online', online);
    $('connect').setAttribute('aria-pressed', String(online));
    $('connection-label').textContent = online ? say('ONLINE','온라인') : say('OFFLINE','오프라인');
    $('connect').setAttribute('aria-label', online ? say('Simulate losing the Orta connection','Orta 연결 끊김 시뮬레이션') : say('Simulate reconnecting the Orta phone','Orta 휴대폰 재연결 시뮬레이션'));
    toast(online ? say('Connection restored · simulated','연결 복원 · 시뮬레이션') : say('Offline again.','다시 오프라인.'), say('Every original ledger entry stays. No duplicate sales.','기존 장부 기록은 그대로입니다. 중복 판매도 없습니다.'));
  });
  function openNotes(key: string = active) {
    const template = root.querySelector<HTMLTemplateElement>(`template[data-field-notes="${key}"]`);
    if (!template) return;
    previousNotesFocus = document.activeElement as HTMLElement;
    stopNoteReplays();
    notesContent.replaceChildren(template.content.cloneNode(true));
    stopNoteReplays = startNoteReplays(notesContent);
    if (ko && ['orta','film','codehelper','pattern-table','vsya-korea'].includes(key)) {
      const notice = document.createElement('p'); notice.className = 'notes-language';
      notice.textContent = '아래는 사실과 기술 세부 사항을 그대로 보존한 영어 원문입니다. 책상 위 설계 노트와 제품 설명은 한국어로 제공됩니다.';
      notesContent.prepend(notice);
    }
    if (!notes.open) notes.showModal();
    notes.scrollTop = 0;
  }
  root.querySelector('[data-close-notes]')!.addEventListener('click', () => notes.close());
  notes.addEventListener('close', () => { stopNoteReplays(); if (previousNotesFocus?.isConnected) previousNotesFocus.focus({ preventScroll:true }); });
  notes.addEventListener('click', event => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (link && link.origin === location.origin && link.pathname === location.pathname && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) notes.close();
    if (event.target === notes) { const r = notes.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) notes.close(); }
  });
  $('receipt').addEventListener('click', () => openNotes());
  $('receipt').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openNotes(); } });
  all('[data-notes-key]').forEach(b => b.addEventListener('click', () => openNotes(b.dataset.notesKey)));
  all('[data-open-field-notes]').forEach(b => b.addEventListener('click', () => openNotes()));
  function selectChapter(index: number, scroll = true) {
    if (active === 'bio') return;
    chapter = index;
    const story = stories[active], step = story.steps[index];
    for (const [id,value] of Object.entries({'story-purpose':story.purpose,'story-proof':story.proof,'story-ownership':story.ownership,'story-relevance':story.relevance,'story-stack':story.stack,'story-chapter-title':step.title,'story-chapter-body':step.body,'story-progress':`${String(index+1).padStart(2,'0')} / 04`})) $(id).textContent=value;
    all('[data-story-step]').forEach(button => {
      const selected=Number(button.dataset.storyStep)===index;
      if(selected) button.setAttribute('aria-current','step'); else button.removeAttribute('aria-current');
      button.setAttribute('aria-label',stories[active as DeskKey].steps[Number(button.dataset.storyStep)].title);
    });
    $('story-next').textContent = index===3?say('Back to start ↶','처음으로 ↶'):say('Next chapter →','다음 장 →');
    if(step.screen) {
      if(step.screen.startsWith('orta-')) showOrta(step.screen.slice(5));
      else if(step.screen.startsWith('curizm-')) root.querySelector<HTMLButtonElement>(`[data-curizm="${curizm.indexOf(step.screen)}"]`)?.click();
      else if(step.screen.startsWith('mind-')) root.querySelector<HTMLButtonElement>(`[data-mind="${mind.indexOf(step.screen)}"]`)?.click();
      else if(step.screen.startsWith('patron-')) patron(step.screen==='patron-home'?0:1);
    }
    const reader=root.querySelector<HTMLElement>('.story-reading')!;
    reader.scrollTop=scroll?root.querySelector<HTMLElement>('.story-chapter')!.offsetTop-reader.offsetTop:0;
  }
  all('[data-story-step]').forEach(button=>button.addEventListener('click',()=>selectChapter(Number(button.dataset.storyStep))));
  $('story-next').addEventListener('click',()=>selectChapter((chapter+1)%4));
  ['note-one','note-two'].forEach(id => $(id).addEventListener('click', () => { const flipped = $(id).classList.toggle('flipped'); $(id).setAttribute('aria-pressed', String(flipped)); }));
  function selectProject(key: InspectionKey, updateHistory = false) {
    root.scrollTop = 0;
    active = key;
    root.querySelector<HTMLElement>('.inspection-story')!.hidden=key==='bio';
    root.querySelector<HTMLElement>('.inspection-journal')!.hidden=key==='bio';
    root.querySelector<HTMLElement>('.inspection-controls')!.hidden=key==='bio';
    root.querySelector<HTMLElement>('.inspection-bio')!.hidden=key!=='bio';
    root.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(el=>el.open=false);
    all('.project-object').forEach(el => { const selected = el.id === `object-${key}` || (key === 'film' && el.id === 'film-strip'); el.classList.toggle('active', selected); el.hidden = !selected; });
    all('[data-desk-project]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.deskProject === key)); if (b.dataset.deskProject === key) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
    if(key==='bio') {
      $('project-number').textContent=say('THE PERSON','작업실의 주인');
      $('project-org').textContent='SEOUL · KR';
      $('project-name').textContent=ko?'레오니드 최':'Leonid Tsoy';
      $('inspection-location').textContent=say('On the desk · the portrait','책상 위 · 사진 액자');
      root.querySelector<HTMLElement>('.inspection-bio')!.scrollTop=0;
      camera.select(key);
      root.querySelector<HTMLAnchorElement>('.desk-language')!.href=ko?'/#bio':'/ko/#bio';
      if(updateHistory) history.replaceState(null,'','#bio');
      root.dispatchEvent(new CustomEvent('desk:selection',{detail:{key},bubbles:true}));
      return;
    }
    const p = projects[key];
    for (const [id, value] of Object.entries({ 'project-number':`${p.n} / 06`, 'mat-label':`${p.n} / ${p.label}`, 'project-org':p.org, 'project-name':p.name, 'project-role':p.role, 'device-caption':p.caption, 'note-rear':p.rear, 'detail-rear':p.detailRear, 'annotation-small':p.small, 'receipt-brand':p.name })) $(id).textContent = value;
    for (const [id, value] of Object.entries({ 'note-front':p.front,'detail-front':p.detail,'annotation-text':p.annotation,'receipt-context':p.receipt ?? '' })) $(id).innerHTML = value;
    const locations: Record<DeskKey,[string,string]> = {orta:['On the desk · the shop phone','책상 위 · 매장의 휴대폰'],curizm:['On the wall · the audio-guide frame','벽 위 · 오디오 가이드 액자'],patron:['On the wall · the gallery display','벽 위 · 갤러리 디스플레이'],mindsight:['On the desk · a quiet check-in','책상 위 · 잠깐의 감정 기록'],codehelper:['At the desk · the local workstation','책상 앞 · 로컬 워크스테이션'],film:['On the shelf · the documentary','선반 위 · 다큐멘터리']};
    $('inspection-location').textContent = say(...locations[key]);
    root.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(el=>el.open=false);
    ['note-one','note-two'].forEach(id => { $(id).classList.remove('flipped'); $(id).setAttribute('aria-pressed','false'); });
    $('connect').hidden = key !== 'orta'; $('retry').hidden = key !== 'orta'; $('retry-result').hidden = key !== 'orta';
    $('receipt').classList.toggle('context', key !== 'orta');
    $('receipt-sub').innerHTML = key === 'orta' ? say('TASHKENT · FIELD NOTES<br>DEMO REGISTER / NO. 01','타슈켄트 · 현장 노트<br>데모 장부 / NO. 01') : say(`LEO’S BUILD NOTES<br>PROJECT / NO. ${p.n}`, `LEO의 개발 노트<br>프로젝트 / NO. ${p.n}`);
    $('signal-sticker').innerHTML = `<strong>${say('TAKE A LOOK.','살펴보세요.')}</strong>${say('Made to be used.','직접 사용해 보세요.')}`;
    $('toast').classList.remove('show'); renderLedger();
    selectChapter(0,false);
    camera.select(key);
    root.querySelector<HTMLAnchorElement>('.desk-language')!.href = deskPath(key, ko ? 'en' : 'ko');
    if (updateHistory) {
      if (embedded) history.replaceState(null, '', `#${roomKey(key)}`);
      else history.pushState(null, '', deskPath(key, lang));
    }
    if (!embedded) document.title = `${p.name} — ${say('At Leo’s desk','Leo의 작업대')}`;
    root.dispatchEvent(new CustomEvent('desk:selection', { detail:{key}, bubbles:true }));
  }
  root.addEventListener('click', event => {
    const link = (event.target as Element).closest<HTMLElement>('[data-desk-project]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); event.stopPropagation(); selectProject(link.dataset.deskProject as InspectionKey, true);
  });
  root.addEventListener('desk:open', ((event: CustomEvent<{key: InspectionKey}>) => selectProject(event.detail.key)) as EventListener);
  const decisions=root.querySelector<HTMLDetailsElement>('.decision-folder')!;
  const decisionToggle=decisions.querySelector<HTMLElement>('summary')!;
  decisions.addEventListener('toggle',()=>{
    root.querySelector<HTMLElement>('.inspection-console')!.inert=decisions.open;
    $('receipt').inert=decisions.open;
    root.querySelector<HTMLElement>('.inspection-story')!.inert=decisions.open;
    decisionToggle.tabIndex=decisions.open?-1:0;
    if(decisions.open) $('close-decisions').focus();
  });
  function closeDecisions(){decisions.open=false;decisionToggle.focus();}
  $('close-decisions').addEventListener('click',closeDecisions);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&decisions.open&&root.getClientRects().length){
      const focusedDialog=document.activeElement?.closest('dialog');
      if(focusedDialog&&focusedDialog!==root.closest('dialog')) return;
      event.preventDefault();event.stopImmediatePropagation();closeDecisions();
    }
  },true);
  $('step-back').addEventListener('click', () => {
    if (embedded) root.dispatchEvent(new CustomEvent('desk:back', { bubbles:true }));
    else {
      try { sessionStorage.setItem('desk-return', roomKey(active)); } catch {}
      location.assign(ko ? '/ko/' : '/');
    }
  });
  if (!embedded) window.addEventListener('popstate', () => { if (notes.open) notes.close(); selectProject(deskKey(location.pathname.split('/').filter(Boolean).at(-1) ?? 'orta')); });
  // Real supplied screenshots are browsable; no cloud service is impersonated.
  function showOrta(screen: string) { $('orta-screen').setAttribute('src', deskAssets[`orta-${screen}`]); $('object-orta').dataset.screen = screen; $('orta-screen').setAttribute('alt', say(`Original Orta ${screen} product screen`, `실제 Orta ${screen} 제품 화면`)); all('[data-orta]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.orta===screen))); }
  all('[data-orta]').forEach(b => b.addEventListener('click', () => showOrta(b.dataset.orta!)));
  const curizm = ['curizm-player','curizm-subtitles','curizm-curi'];
  all('[data-curizm]').forEach(b => b.addEventListener('click', () => { const index=Number(b.dataset.curizm); $('curizm-screen').setAttribute('src', deskAssets[curizm[index]]); $('curizm-screen').setAttribute('alt',say(['Original Curizm artwork audio-guide player','Original Curizm timed artwork narration subtitles','Original Curizm contextual Curi conversation screen'][index],['실제 Curizm 작품 오디오 가이드 플레이어','실제 Curizm 타임코드 작품 해설 자막','실제 Curizm 맥락 기반 Curi 대화 화면'][index])); all('[data-curizm]').forEach(other => other.setAttribute('aria-pressed', String(b === other))); }));
  let tvIndex = 0, tvOn = true;
  function patron(index: number) { tvIndex = (index + 2) % 2; tvOn = true; $('patron-screen').style.opacity = '1'; $('patron-screen').setAttribute('src', deskAssets[tvIndex ? 'patron-collection' : 'patron-home']); $('patron-screen').setAttribute('alt',tvIndex?say('Original Patron TV artwork collection screen','실제 Patron TV 작품 컬렉션 화면'):say('Original Patron TV home screen with featured artwork and collections','추천 작품과 컬렉션이 있는 실제 Patron TV 홈 화면')); $('tv-power').setAttribute('aria-pressed','true'); }
  $('tv-prev').addEventListener('click', () => patron(tvIndex - 1)); $('tv-next').addEventListener('click', () => patron(tvIndex + 1)); $('tv-home').addEventListener('click', () => patron(0));
  $('tv-power').addEventListener('click', () => { tvOn = !tvOn; $('patron-screen').style.opacity = tvOn ? '1' : '0'; $('tv-power').setAttribute('aria-pressed', String(tvOn)); });
  const mind = ['mind-mood','mind-chat','mind-insight'];
  all('[data-mind]').forEach(b => b.addEventListener('click', () => { const index=Number(b.dataset.mind); $('mind-screen').setAttribute('src', deskAssets[mind[index]]); $('mind-screen').setAttribute('alt',say(['Original Mindsight two-axis mood wheel','Original Mindsight conversation with Jia','Original Mindsight Insight activity journal'][index],['실제 Mindsight 두 축 감정 휠','실제 Mindsight Jia 대화','실제 Mindsight Insight 활동 일지'][index])); all('[data-mind]').forEach(other=>other.setAttribute('aria-pressed',String(b===other))); }));
  $('run-tests').addEventListener('click', () => { $('terminal-result').classList.add('visible'); $('terminal-result').textContent = say('✓ 3 / 3 illustrative checks passed. Demo output; no code executed.', '✓ 예시 검사 3 / 3 통과. 데모 출력이며 실제 코드 실행은 아닙니다.'); });
  let stage = 0;
  const stages = ko ? ['리서치','대본','내레이션','편집','사람의 검토'] : ['RESEARCH','SCRIPT','NARRATION','EDIT','HUMAN REVIEW'];
  function clap() { stage = (stage + 1) % stages.length; $('object-film').classList.add('closed'); window.setTimeout(() => $('object-film').classList.remove('closed'), 260); $('film-take').textContent = `TAKE ${String(stage + 1).padStart(2,'0')} / ${stages[stage]}`; $('film-strip').textContent = stages.map((s,i) => i === stage ? `[ ${s} ]` : s).join(' → '); }
  $('clap').addEventListener('click', clap); $('film-step').addEventListener('click', clap);
  if (ko) {
    const labels: Record<string,string> = { 'back-text':'작업실로 돌아가기', 'note-tag':'설계 결정 № 01','detail-tag':'실제 현장에서','retry':'↻ 마지막 판매 요청 재전송' };
    Object.entries(labels).forEach(([id,text]) => $(id).textContent = text);
    $('receipt-stamp').textContent = '덮어쓰지 않는 기록';
    $('receipt').setAttribute('aria-label','전체 엔지니어링 현장 노트 읽기');
    $('note-one').setAttribute('aria-label','설계 결정 노트 뒤집기'); $('note-two').setAttribute('aria-label','프로젝트 상세 노트 뒤집기');
    all('.corner').forEach(el => el.textContent = '↶ 뒤집기');
    all('[data-curizm]').forEach((b,i) => b.textContent = ['가이드','자막','CURI 질문'][i]); $('tv-home').textContent = '홈';
  }
  selectProject(active);
  if (root.dataset.initialNotes) openNotes(root.dataset.initialNotes);
});
