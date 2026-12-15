import type { DeskKey, InspectionKey } from './desk-copy';
import { deskAssets } from './desk-markup';
import { acceptance, appendEntry, balance, checkEdit, cutAt, newShop, prices, reconnect, reverseEntry, roughCut, sendChat, twoSum, validPair, type Shop } from './demo-models';

const anchors: Record<DeskKey, number[]> = {
  orta:[335,571,100,189.5], curizm:[1293,136,208,188], patron:[1235,379,324,182],
  mindsight:[1226,675,54,117.8], codehelper:[598,494,406,224], film:[29,496,176,99],
};
const esc = (value: unknown) => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const money = (n: number) => n.toLocaleString('en-US');
export function createProjectDemos(root: HTMLElement, ko: boolean) {
  const s = (en: string, kr: string) => ko ? kr : en;
  const $ = (id: string) => root.querySelector<HTMLElement>(`#${id}`)!;
  const controls = root.querySelector<HTMLElement>('.lab-controls')!;
  const surface = root.querySelector<HTMLElement>('.product-surface')!;
  const button = (action: string, label: string, options = '') => `<button type="button" data-demo="${action}" aria-controls="product-output" ${options}>${label}</button>`;
  const row = (label: string, value: string | number) => `<div class="demo-row"><span>${label}</span><b>${value}</b></div>`;
  const art = (index: number, extra = '') => `<div class="demo-art art-${index}" ${extra}><i></i><i></i><i></i><i></i></div>`;
  const titles = [s('Study in blue','푸른 습작'),s('Warm circles','따뜻한 원'),s('The green room','초록 방')];
  const moods = [s('Excited','설레요'),s('Tense','긴장돼요'),s('Drained','지쳤어요'),s('Calm','차분해요')];
  const jiaReplies=[s('Make a little space for that energy. What is one thing you would like to begin?','그 에너지를 위한 여유를 만들어 보세요. 시작하고 싶은 작은 일 하나가 있나요?'),s('Pause for a moment. Is there one small part of today you can make easier?','잠시 멈춰 보세요. 오늘을 조금 편하게 만들 작은 일이 있을까요?'),s('You do not have to solve the whole day. What could a short rest look like?','하루 전체를 해결하지 않아도 괜찮아요. 짧게 쉴 방법이 있을까요?'),s('Notice what made this moment feel settled. Is there something you want to keep?','이 순간이 편안했던 이유를 떠올려 보세요. 간직하고 싶은 것이 있나요?')];
  const meta: Record<DeskKey, string[]> = {
    orta:[s('The Wi-Fi left. The shop didn’t.','인터넷이 끊겨도, 영업은 계속.'),s('Sell the shirts. Then reconnect, replay, or return them. Watch stock, debt and the ledger.','셔츠를 팔고 재연결·재전송·반품해 보세요. 재고와 부채, 장부가 함께 바뀝니다.'),s('Built offline sales, inventory and customer debt. Used in two shops in Tashkent.','오프라인 판매·재고·고객 부채를 개발했습니다. 타슈켄트의 두 매장에서 사용합니다.')],
    curizm:[s('An artwork you can listen to.','듣고, 물어보는 작품.'),s('Pick a work, play its guide, switch languages, or ask about what you see.','작품을 고르고 해설을 듣거나 언어를 바꾸고, 작품에 관해 질문해 보세요.'),s('Backend + multilingual content pipeline: description → translation → voice → timed subtitles.','백엔드와 다국어 콘텐츠 파이프라인: 설명 → 번역 → 음성 → 타임코드 자막.')],
    patron:[s('The phone is the remote.','휴대폰이 리모컨이 됩니다.'),s('Put art on this wall. Disconnect the remote: the artwork keeps playing.','벽에 걸 작품을 고르세요. 리모컨 연결이 끊겨도 작품은 계속 재생됩니다.'),s('Built backend and real-time TV control with Spring Boot, OAuth2 and WebSocket. Media travels separately over CDN.','Spring Boot·OAuth2·WebSocket 기반 백엔드와 실시간 TV 제어를 개발했습니다. 미디어는 CDN으로 별도 전송합니다.')],
    mindsight:[s('A small check-in. Real boundaries.','작은 감정 기록, 분명한 경계.'),s('Save a mood, talk to Jia, and try the safety and usage limits.','감정을 기록하고 Jia와 대화하며 안전 필터와 사용량 제한을 시험해 보세요.'),s('Built the wellness backend: moderation, per-user quotas and Stripe payments.','웰니스 백엔드의 모더레이션·사용자별 한도·Stripe 결제를 개발했습니다.')],
    codehelper:[s('A green answer has to earn it.','초록불은 검증을 통과해야.'),s('Lock the tests. Run the flawed solution. Find the bug, fix it, and bring your own input.','테스트에 합의하고 잘못된 풀이를 실행하세요. 버그를 고친 뒤 나만의 입력도 넣어 보세요.'),s('My product direction + specifications; agents implemented the local Python practice tool. Tests stay authoritative.','제품 방향과 명세는 제가, 구현은 에이전트가 맡았습니다. 로컬 Python 연습 도구이며 테스트가 판정 기준입니다.')],
    film:[s('A review note becomes a tool.','검토 노트가 다음 영화의 도구로.'),s('Inspect the rough cut. A 120 ms shot slipped in. Catch it before the film goes out.','러프컷을 살펴보세요. 계획에 없던 120ms 컷이 들어갔습니다. 공개 전에 찾아내세요.'),s('Creator/director of a local AI film studio. Agents make the films; my review becomes repeatable checks.','로컬 AI 영화 스튜디오의 제작자·감독입니다. 에이전트가 제작하고 제 검토는 반복 가능한 검사로 남습니다.')],
  };
  const initial: Record<DeskKey, string[]> = {
    orta:[s('No signal. Ready to sell.','연결 없음. 그래도 판매할 수 있어요.'),s('8 shirts × 245,000 UZS. This is a local register, not a server waiting room.','셔츠 8장 × 245,000 UZS. 서버를 기다리지 않고 기기에 기록합니다.')],
    curizm:[s('One source. Several ways in.','하나의 원본, 여러 감상 방식.'),s('Sample artworks and scripted answers. Play uses browser narration and a timed transcript, not the production AI service.','예시 작품과 준비된 답변입니다. 재생은 실제 서비스가 아닌 브라우저 음성과 시간 기반 자막을 사용합니다.')],
    patron:[s('Living-room TV · connected','거실 TV · 연결됨'),s('Commands change the wall display. Slideshow media and remote connection have separate state.','명령은 벽의 TV를 바꿉니다. 작품 재생과 리모컨 연결 상태는 서로 독립적입니다.')],
    mindsight:[s('A private moment, in this tab.','이 탭 안에서만, 나만의 순간.'),s('Guided replies, not live AI. The demo starts with two messages so you can reach the quota quickly.','실제 AI가 아닌 준비된 응답입니다. 한도를 직접 확인하도록 메시지 두 개로 시작합니다.')],
    codehelper:[s('Confident-looking code. Hidden defect.','그럴듯한 코드에 숨어 있는 결함.'),s('The answer can reuse the same element twice. Will your acceptance tests catch it?','같은 원소를 두 번 사용하는 풀이입니다. 테스트가 이 문제를 잡아낼까요?')],
    film:[s('Four cuts. Only three in the plan.','컷은 네 개, 계획에는 세 개.'),s('This is an edit-plan sandbox, not an excerpt from a published film. The review rule comes from my actual viewing notes.','공개 영상 발췌가 아닌 편집 계획 샌드박스입니다. 검토 규칙은 실제 시청 노트에서 가져왔습니다.')],
  };
  const messages = Object.fromEntries(Object.entries(initial).map(([k,v])=>[k,[...v]])) as Record<DeskKey,string[]>;
  let active: InspectionKey='orta', shop = newShop(), cart=[8,0,0], credit=false, shopView='sale', storageOK=true;
  const shopKey='leo-hands-on-shop-v1';
  function readShop(): Shop | null {
    try {
      const value = JSON.parse(localStorage.getItem(shopKey) ?? 'null');
      if (!value || !Array.isArray(value.entries) || !Array.isArray(value.acknowledged)) return null;
      if (!value.entries.every((e: any) => e && typeof e.id==='string' && Array.isArray(e.quantities) && e.quantities.length===3 && e.quantities.every(Number.isInteger) && Number.isFinite(e.amount) && typeof e.credit==='boolean')) return null;
      return {online:false, entries:value.entries, acknowledged:value.acknowledged.filter((id: unknown)=>typeof id==='string')};
    } catch { return null; }
  }
  shop=readShop()??shop;
  cart=[Math.max(0,Math.min(8,balance(shop).stock[0])),0,0];
  function persist() { try { localStorage.setItem(shopKey,JSON.stringify(shop)); } catch { storageOK=false; } }
  window.addEventListener('storage',event=>{if(event.key===shopKey){shop=readShop()??newShop();if(active==='orta')render();}});
  let artwork=0, guideLang=ko?'ko':'en', guideTime=0, guidePlaying=false, guideMode='guide', answer=-1;
  let tvIndex=0, tvOn=true, socket=true, mat=true, slideshow=false, command=0;
  let mood=3, mindTab='mood', journal: number[]=[], gate={used:0,limit:2}, reply=-1;
  let locked=false, fixed=false, hinted=false, score=100, numsText='2, 7, 11, 15', targetText='9';
  let checks: {nums:number[]; target:number; pair:number[]|null; pass:boolean}[]=[];
  let cuts=roughCut.map(c=>({...c})), filmTime=0, filmPlaying=false, filmChecked=false;
  let timer=0, lastTick=0, slideTime=0;
  function result(title: string, detail: string) { if(active!=='bio') messages[active]=[title,detail]; }
  function narration() {
    return guideLang==='ko'
      ? (artwork===0?['푸른 면 사이로 붉은 선이 지나갑니다.','차분한 바탕과 강한 색이 대비를 만듭니다.','선을 따라 시선을 천천히 움직여 보세요.']:['따뜻한 원들이 서로 겹쳐 있습니다.','반복되는 형태가 리듬을 만듭니다.','빈 공간이 원들 사이에 호흡을 줍니다.'])
      : (artwork===0?['A red line crosses a field of blue.','The quiet background makes the accent feel stronger.','Let your eye follow the line across the canvas.']:['Warm circles overlap one another.','Repeated shapes build a gentle visual rhythm.','The spaces between them let the composition breathe.']);
  }
  function stopVoice() { if('speechSynthesis' in window) speechSynthesis.cancel(); }
  function voice() {
    stopVoice();
    if('speechSynthesis' in window) { const text=narration()[Math.min(2,Math.floor(guideTime/4))]; const u=new SpeechSynthesisUtterance(text);u.lang=guideLang==='ko'?'ko-KR':'en-US';u.rate=1.05;speechSynthesis.speak(u); }
  }
  function pause() { guidePlaying=false; filmPlaying=false; slideshow=false; stopVoice(); window.clearInterval(timer);timer=0; }
  function clock() {
    if(timer) return;
    lastTick=performance.now(); timer=window.setInterval(()=>{
      if(!root.getClientRects().length || document.hidden) { pause();return; }
      const now=performance.now(), delta=(now-lastTick)/1000; lastTick=now;
      if(guidePlaying) {const previous=Math.floor(guideTime/4);guideTime=Math.min(12,guideTime+delta);if(guideTime>=12){guidePlaying=false;stopVoice();render();}else if(Math.floor(guideTime/4)!==previous)voice();}
      if(slideshow&&tvOn) {slideTime+=delta;if(slideTime>=3){tvIndex=(tvIndex+1)%3;slideTime=0;}}
      if(filmPlaying) {filmTime+=delta;const duration=cuts.reduce((n,c)=>n+c.seconds,0);if(filmTime>=duration){filmTime=duration;filmPlaying=false;render();}}
      const seek=controls.querySelector<HTMLInputElement>('[data-input="seek-guide"]');
      if(seek&&!seek.matches(':active'))seek.value=String(guideTime);
      paint();
      if(!guidePlaying&&!slideshow&&!filmPlaying){window.clearInterval(timer);timer=0;}
    },100);
  }
  function syncPosition() {
    if(active==='bio'){surface.hidden=true;return;}
    const svg=root.querySelector<SVGSVGElement>('.inspection-artwork>svg'), matrix=svg?.getScreenCTM();
    if(!matrix) return;
    const [x,y,w,h]=anchors[active], point=new DOMPoint(x,y).matrixTransform(matrix), box=root.getBoundingClientRect();
    surface.hidden=false;
    surface.style.left=`${point.x-box.left+root.scrollLeft}px`;surface.style.top=`${point.y-box.top+root.scrollTop}px`;
    surface.style.width=`${w*matrix.a}px`;surface.style.height=`${h*matrix.d}px`;
  }
  let tracking=false;
  function track() { if(tracking)return;tracking=true;const frame=()=>{syncPosition();if(root.dataset.moving==='true')requestAnimationFrame(frame);else tracking=false;};requestAnimationFrame(frame); }
  new MutationObserver(track).observe(root,{attributes:true,attributeFilter:['data-moving','data-project']});
  new MutationObserver(track).observe(root.querySelector('.inspection-artwork')!,{childList:true});
  new ResizeObserver(()=>{syncPosition();requestAnimationFrame(syncPosition);}).observe(root);
  window.addEventListener('resize',()=>requestAnimationFrame(syncPosition));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else render();});
  root.closest('dialog')?.addEventListener('close',pause);

  function render() {
    if(active==='bio')return;
    // Restore only nodes we replace. Persistent chrome (especially Start over)
    // must keep its own focus rather than falling through to a different action.
    const activeControl=controls.contains(document.activeElement)?document.activeElement as HTMLElement:null;
    const focusAction=activeControl?.closest<HTMLElement>('[data-demo]')?.dataset.demo;
    const focusInput=activeControl?.dataset.input;
    $('lab-title').textContent=meta[active][0];$('lab-mission').textContent=meta[active][1];$('lab-ownership').textContent=meta[active][2];
    $('lab-result-title').textContent=messages[active][0];$('lab-result-detail').textContent=messages[active][1];
    $('screen-description').textContent=`${meta[active][0]} ${messages[active].join(' ')}`;
    if(active==='orta') {
      const b=balance(shop), total=cart.reduce((n,q,i)=>n+q*prices[i],0), count=cart.reduce((a,b)=>a+b,0);
      const names=[s('Shirt','셔츠'),s('Trousers','바지'),s('Jacket','재킷')];
      controls.innerHTML=`<div class="lab-switch">${button('connection',shop.online?s('● Online · disconnect','● 온라인 · 연결 끊기'):s('○ Offline · reconnect','○ 오프라인 · 재연결'),`aria-pressed="${shop.online}"`)}<span>${b.pending} ${s('queued','대기')}</span></div>
        <div class="shop-products">${names.map((name,i)=>`<div><span>${name}<small>${money(prices[i])} UZS · ${b.stock[i]} ${s('left','남음')}</small></span><span class="shop-stepper">${button(`remove-${i}`,'−',`aria-label="${name} ${s('remove one','한 개 빼기')}" ${cart[i]?'':'disabled'}`)}<b>${cart[i]}</b>${button(`add-${i}`,'+',`aria-label="${name} ${s('add one','한 개 추가')}" ${cart[i]>=b.stock[i]?'disabled':''}`)}</span></div>`).join('')}</div>
        <label class="lab-check"><input type="checkbox" data-input="credit" ${credit?'checked':''}/>${s('Put it on the customer’s tab','고객 외상으로 판매')}</label>
        ${button('sell',`${s('Ring sale','판매 등록')} · ${money(total)} UZS`,`${count&&!cart.some((q,i)=>q>b.stock[i])?'':'disabled'} class="lab-primary"`)}
        <div class="lab-button-row">${button('replay',s('↻ Replay request','↻ 요청 재전송'),shop.entries.length?'':'disabled')}${button('return',s('Return last sale','마지막 판매 반품'),shop.entries.some(e=>!e.reverses&&!shop.entries.some(r=>r.reverses===e.id))?'':'disabled')}</div>
        <div class="lab-metrics">${row(s('Stock · total units','전체 재고'),b.stock.reduce((n,q)=>n+q,0))}${row(s('Customer debt','고객 부채'),`${money(b.debt)} UZS`)}${row(s('Ledger · entries kept','보존한 장부 기록'),shop.entries.length)}</div>`;
    } else if(active==='curizm') {
      controls.innerHTML=`<div class="art-picks">${[0,1].map(i=>button(`art-${i}`,`${art(i)}<span>${titles[i]}</span>`,`aria-pressed="${i===artwork}"`)).join('')}</div>
        <label class="lab-field">${s('Guide language','해설 언어')}<select data-input="guide-language"><option value="en" ${guideLang==='en'?'selected':''}>English</option><option value="ko" ${guideLang==='ko'?'selected':''}>한국어</option></select></label>
        <div class="lab-button-row">${button('guide',s('Audio guide','오디오 가이드'),`aria-pressed="${guideMode==='guide'}"`)}${button('curi',s('Ask Curi','Curi에게 질문'),`aria-pressed="${guideMode==='curi'}"`)}</div>
        ${guideMode==='guide'?`${button('play-guide',guidePlaying?s('Ⅱ Pause guide','Ⅱ 해설 일시정지'):s('▶ Play guide + subtitles','▶ 해설과 자막 재생'),'class="lab-primary"')}<label class="lab-field">${s('Seek the transcript','자막 탐색')}<input type="range" min="0" max="11.9" step=".1" value="${guideTime}" data-input="seek-guide"/></label><p class="lab-micro">${s('Browser voice preview · 12-second caption track','브라우저 음성 미리듣기 · 12초 자막 트랙')}</p>`:`<p class="lab-micro">${s('Ask about the selected work · guided examples','선택한 작품에 관한 질문 · 준비된 예시')}</p>${button('ask-color',s('Why these colours?','왜 이런 색을 썼나요?'),'class="lab-question"')}${button('ask-shapes',s('Where should I look?','어디를 보면 좋을까요?'),'class="lab-question"')}`}
        <div class="lab-pipeline"><span>${s('Description','설명')}</span> → <span>${guideLang.toUpperCase()}</span> → <span>${s('Voice','음성')}</span> → <span>${s('Captions','자막')}</span></div>`;
    } else if(active==='patron') {
      controls.innerHTML=`<div class="lab-switch">${button('socket',socket?s('● Remote connected','● 리모컨 연결됨'):s('○ Remote disconnected','○ 리모컨 연결 끊김'),`aria-pressed="${socket}"`)}<span>TV 01</span></div>
        <div class="tv-remote">${button('power','⏻',`aria-label="${s('Toggle TV power','TV 전원')}" aria-pressed="${tvOn}"`)}${button('prev','←',`aria-label="${s('Previous artwork','이전 작품')}"`)}${button('next','→',`aria-label="${s('Next artwork','다음 작품')}"`)}</div>
        <div class="art-picks three">${[0,1,2].map(i=>button(`tv-art-${i}`,`${art(i)}<span>${titles[i]}</span>`,`aria-pressed="${tvIndex===i}"`)).join('')}</div>
        <div class="lab-button-row">${button('slideshow',slideshow?s('Ⅱ Pause slideshow','Ⅱ 슬라이드쇼 정지'):s('▶ Slideshow','▶ 슬라이드쇼'),`aria-pressed="${slideshow}"`)}${button('mat',mat?s('Remove mat','매트 제거'):s('Frame the art','매트 추가'),`aria-pressed="${mat}"`)}</div>
        <div class="lab-metrics">${row(s('Control · WebSocket model','제어 · WebSocket 모델'),socket?s('connected','연결됨'):s('disconnected','연결 끊김'))}${row(s('Media · independent path','미디어 · 별도 경로'),slideshow?s('playing','재생 중'):s('ready','준비됨'))}${row(s('Commands acknowledged','확인한 명령'),command)}</div>`;
    } else if(active==='mindsight') {
      controls.innerHTML=`<div class="lab-button-row mind-tabs">${['mood','chat','insight'].map((tab,i)=>button(`mind-${tab}`,[s('Mood','감정'),'Jia',s('Insight','인사이트')][i],`aria-pressed="${mindTab===tab}"`)).join('')}</div>
        ${mindTab==='mood'?`<div class="mood-picks">${moods.map((name,i)=>button(`mood-${i}`,`<i class="mood-dot mood-${i}"></i>${name}`,`aria-pressed="${mood===i}"`)).join('')}</div>${button('save-mood',s('Save this check-in','이 감정 기록하기'),'class="lab-primary"')}`:mindTab==='chat'?`${button('send-chat',s('Ask Jia for a small next step','Jia에게 작은 실천 물어보기'),'class="lab-primary"')}${button('flag-chat',s('Test a moderation flag','안전 필터 시험하기'),'class="lab-question"')}<div class="lab-switch"><span>${gate.used} / ${gate.limit} ${s('messages','메시지')}</span>${button('upgrade',gate.limit===5?s('Plus enabled · demo','Plus 적용됨 · 데모'):s('Try Plus · no charge','Plus 체험 · 결제 없음'),gate.limit===5?'disabled':'')}</div>`:`<div class="lab-metrics">${row(s('Check-ins this visit','이번 방문의 감정 기록'),journal.length)}${journal.length?journal.slice(-4).map((m,i)=>row(`${String(i+1).padStart(2,'0')} · ${s('Mood saved','감정 기록')}`,moods[m])).join(''):`<p>${s('Save your first mood to start a journal.','첫 감정을 저장하면 일지가 시작됩니다.')}</p>`}</div>${button('mind-mood',s('＋ Another check-in','＋ 새 감정 기록'),'class="lab-primary"')}`}`;
    } else if(active==='codehelper') {
      controls.innerHTML=`<div class="code-inputs"><label class="lab-field">${s('Numbers','숫자 배열')}<input data-input="numbers" value="${esc(numsText)}" maxlength="100"/></label><label class="lab-field">${s('Target','목표 합')}<input data-input="target" value="${esc(targetText)}" inputmode="numeric" maxlength="10"/></label></div>
        <p class="lab-micro">${s('Find two different indices whose values add to the target. Three fixed cases + your input.','다른 인덱스 두 개의 합이 목표 값이어야 합니다. 고정 사례 세 개와 직접 넣은 입력을 검사합니다.')}</p>
        <details class="acceptance-sheet"><summary>${s('Inspect the 3 fixed cases','고정 검사 사례 3개 보기')}</summary>${acceptance.map(c=>`<p><code>[${c.nums.join(', ')}] → ${c.target}</code></p>`).join('')}<p>${s('Return distinct indices, or null if no pair exists.','서로 다른 인덱스를 반환합니다. 짝이 없으면 null입니다.')}</p></details>
        ${button('lock-tests',locked?s('✓ Acceptance tests locked','✓ 테스트 합의 완료'):s('01 · Agree to the tests','01 · 테스트에 합의하기'),`${locked?'disabled':''} class="lab-question"`)}
        ${button('run-code',s('02 · Run actual checks','02 · 실제 검사 실행'),`${locked?'':'disabled'} class="lab-primary"`)}
        <div class="lab-button-row">${button('hint',hinted?s('Hint revealed · −10','힌트 공개됨 · −10'):s('Hint · costs 10 points','힌트 · 10점 사용'),hinted?'disabled':'')}${button('fix',fixed?s('Distinct indices ✓','다른 인덱스 ✓'):s('Fix the index bug','인덱스 버그 고치기'),`${locked&&!fixed?'':'disabled'}`)}</div>
        ${hinted?`<p class="lab-hint">${s('Look for the complement only among previously visited elements. Never match an element with itself.','이미 지나온 원소에서만 짝을 찾으세요. 자기 자신과 짝지으면 안 됩니다.')}</p>`:''}
        <div class="lab-metrics">${row(s('Practice score','연습 점수'),`${score} / 100`)}${row(s('Checks actually passed','실제로 통과한 검사'),checks.length?`${checks.filter(c=>c.pass).length} / ${checks.length}`:'—')}</div><p class="lab-micro">${s('Original: Python + Ollama. Here: executable JavaScript algorithms, no model or account.','원본은 Python + Ollama입니다. 여기서는 JavaScript 알고리즘을 실행하며 모델·계정은 사용하지 않습니다.')}</p>`;
    } else {
      const bad=checkEdit(cuts), duration=cuts.reduce((n,c)=>n+c.seconds,0);
      controls.innerHTML=`<div class="edit-timeline">${cuts.map((c,i)=>button(`cut-${i}`,`${c.planned?String(i+1).padStart(2,'0'):'!'}<small>${c.seconds}s</small>`,`class="${c.planned?'':'unplanned'}" aria-label="${s('Inspect cut','컷 살펴보기')} ${i+1}"`)).join('')}</div>
        ${button('play-film',filmPlaying?s('Ⅱ Pause preview','Ⅱ 미리보기 정지'):s('▶ Preview edit plan','▶ 편집 계획 미리보기'),'class="lab-primary"')}
        <div class="lab-button-row">${button('check-film',s('Run edit checks','편집 검사 실행'))}${button('fix-film',s('Apply my review note','검토 노트 적용'),bad.length?'':'disabled')}</div>
        <div class="lab-metrics">${row(s('Cuts in edit / plan','편집 컷 / 계획 컷'),`${cuts.length} / 3`)}${row(s('Preview duration','미리보기 길이'),`${duration.toFixed(2)}s`)}${row(s('Every cut in the plan','모든 컷이 계획에 있는가'),filmChecked?(bad.length?s('FAIL','실패'):s('PASS','통과')):'—')}</div>
        <a class="lab-film-link" href="https://youtu.be/eQlKp99p5rg" target="_blank" rel="noopener">${s('Watch the actual film: The Story of TenZ','실제 영화 보기: The Story of TenZ')} ↗</a>`;
    }
    paint();syncPosition();
    if(focusAction) (controls.querySelector<HTMLButtonElement>(`[data-demo="${CSS.escape(focusAction)}"]:not(:disabled)`)??controls.querySelector<HTMLButtonElement>('[data-demo]:not(:disabled)'))?.focus({preventScroll:true});
    else if(focusInput) controls.querySelector<HTMLElement>(`[data-input="${CSS.escape(focusInput)}"]`)?.focus({preventScroll:true});
  }

  function paint() {
    if(active==='bio')return;
    surface.className=`product-surface surface-${active}`;
    if(active==='orta') {
      const b=balance(shop), total=cart.reduce((n,q,i)=>n+q*prices[i],0);
      surface.innerHTML=`<div class="device-app shop-app"><header><b>orta<span> / ${s('sample shop','예시 매장')}</span></b><i class="device-badge ${shop.online?'good':''}">${shop.online?'ONLINE':'OFFLINE'}</i></header>
        <div class="device-main">${shopView==='sale'?`<small>${s('NEW SALE','새 판매')}</small><div class="shop-illustration">♧</div><h3>${s('A working day.','매장의 하루.')}</h3><div class="device-lines">${[s('Shirts','셔츠'),s('Trousers','바지'),s('Jackets','재킷')].map((name,i)=>cart[i]?row(`${name} × ${cart[i]}`,money(cart[i]*prices[i])):'').join('')}</div><div class="device-total">${money(total)}<small>UZS · ${credit?s('customer credit','고객 외상'):s('cash sale','현금 판매')}</small></div>`:`<small>${s('NOTHING OVERWRITTEN','덮어쓰지 않는 기록')}</small><h3>${s('The ledger.','판매 장부.')}</h3><div class="ledger-device">${shop.entries.slice(-5).map((e,i)=>`<div><span>${String(shop.entries.length-Math.min(shop.entries.length,5)+i+1).padStart(3,'0')} · ${e.reverses?s('RETURN','반품'):s('SALE','판매')}</span><b>${e.amount<0?'−':'+'}${money(Math.abs(e.amount))}</b><i>${shop.acknowledged.includes(e.id)?'✓':s('queued','대기')}</i></div>`).join('')||`<p>${s('No sales yet.','아직 판매 기록이 없어요.')}</p>`}</div><div class="device-total">${money(b.revenue)}<small>UZS · ${s('net sales','순매출')}</small></div>`}
        </div><footer>${row(s('Stock · units','재고'),b.stock.reduce((n,q)=>n+q,0))}${row(s('Customer debt','고객 부채'),money(b.debt))}<div class="device-sync ${b.pending?'':'good'}">${b.pending?`${b.pending} ${s('saved locally · waiting to sync','기기 저장 완료 · 동기화 대기')}`:s('✓ Every entry acknowledged','✓ 모든 기록 확인 완료')}</div></footer></div>`;
    } else if(active==='curizm') {
      const line=narration()[Math.min(2,Math.floor(guideTime/4))];
      const answers = guideLang==='ko'
        ? (artwork===0?['차분한 파란 바탕에 붉은 선을 더해 시선이 머무를 곳을 만들었습니다.','붉은 선을 왼쪽에서 오른쪽으로 따라가 보세요. 넓은 푸른 면과 대비됩니다.']:['노랑과 주황의 가까운 색을 겹쳐 따뜻한 깊이를 만들었습니다.','원이 겹치는 곳과 그 사이의 빈 공간을 번갈아 보세요.'])
        : (artwork===0?['The red accent gives your eye a place to land against the quiet blue field.','Follow the red line from left to right. Notice how it interrupts the larger blue planes.']:['Neighbouring yellows and oranges overlap to make a warm sense of depth.','Move between the overlapping circles and the empty spaces around them.']);
      surface.innerHTML=`<div class="device-app guide-app"><header><b>Curizm</b><span>${guideLang.toUpperCase()} / ${guideMode==='guide'?'AUDIO':'CURI'}</span></header><div class="gallery-canvas">${art(artwork)}<span class="gallery-title">${titles[artwork]}</span></div><div class="guide-caption">${guideMode==='guide'?`<span>${guidePlaying?'Ⅱ':'▶'} ${guideTime.toFixed(1)} / 12.0</span><p>${line}</p><div class="device-progress"><i style="width:${guideTime/12*100}%"></i></div>`:`<span>CURI · ${s('guided sample','예시 대화')}</span><p>${answer<0?s('What catches your eye? Ask me about this work.','눈에 들어오는 것이 있나요? 이 작품에 대해 물어보세요.'):answers[answer]}</p>`}</div><footer>${s('Sample artwork · browser narration','예시 작품 · 브라우저 음성')}</footer></div>`;
    } else if(active==='patron') {
      surface.innerHTML=tvOn?`<div class="tv-app ${mat?'with-mat':''}">${art(tvIndex)}<div class="tv-plaque"><b>${titles[tvIndex]}</b><span>PATRON · ${slideshow?'▶':'Ⅱ'} ${String(tvIndex+1).padStart(2,'0')} / 03</span></div><i class="tv-link ${socket?'good':''}" title="${socket?'Connected':'Disconnected'}"></i></div>`:`<div class="tv-off"><span>P A T R O N</span><i></i></div>`;
    } else if(active==='mindsight') {
      const replies=jiaReplies;
      surface.innerHTML=`<div class="device-app mind-app"><header><b>mindsight</b><span>${mindTab==='chat'?`${gate.used}/${gate.limit}`:'✧'}</span></header><div class="device-main">${mindTab==='mood'?`<small>${s('HOW ARE YOU, REALLY?','지금, 어떤 마음인가요?')}</small><div class="mood-wheel"><i class="mood-${mood}"></i><span>＋</span></div><h3>${moods[mood]}</h3><p>${s('Energy × feeling','에너지 × 감정')}</p><span class="mood-saved">${journal.length?`✓ ${journal.length} ${s('check-ins saved','개 감정 기록')}`:s('A moment, just for you.','나를 위한 작은 순간.')}</span>`:mindTab==='chat'?`<small>JIA · ${s('GUIDED DEMO','준비된 응답')}</small><div class="chat-bubble user">${s('I feel','지금 기분은')} ${moods[mood].toLowerCase()}.</div><div class="chat-bubble">${reply<0?s('I’m here. What is on your mind?','여기 있어요. 어떤 생각이 드나요?'):replies[reply]}</div><div class="quota-bar"><i style="width:${gate.used/gate.limit*100}%"></i></div><small>${gate.used} / ${gate.limit} ${s('messages used','메시지 사용')}</small>`:`<small>INSIGHT</small><h3>${s('Your little journal.','작은 감정 일지.')}</h3><div class="journal-stickers">${journal.slice(-6).map(m=>`<span class="mood-${m}">✧<small>${moods[m]}</small></span>`).join('')||`<p>${s('Your first check-in belongs here.','첫 감정을 이곳에 남겨보세요.')}</p>`}</div>`}</div><footer>${s('Mood → Jia → Insight','감정 → Jia → 인사이트')}</footer></div>`;
    } else if(active==='codehelper') {
      const code = fixed ? `def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n    return None` : `def two_sum(nums, target):\n    for i, n in enumerate(nums):\n        if target - n in nums:\n            # BUG: can match itself\n            return [i, nums.index(target-n)]\n    return None`;
      surface.innerHTML=`<div class="code-app"><header><b>CodeHelper</b><span>LOCAL / ${score} PT</span></header><div class="code-panes"><section><div class="code-file">two_sum.py <i>${fixed?'● PATCHED':'● DRAFT'}</i></div><pre>${esc(code)}</pre></section><section class="test-pane"><div class="code-file">${s('ACCEPTANCE TESTS','인수 테스트')} ${locked?'🔒':'○'}</div>${checks.length?checks.map(c=>`<div class="test-line ${c.pass?'pass':'fail'}"><b>${c.pass?'PASS':'FAIL'}</b><span>[${c.nums.join(', ')}] → ${c.target}</span><code>${JSON.stringify(c.pair)}</code></div>`).join(''):`<p>${s('No run yet.\nAgree to the tests, then execute.','아직 실행하지 않았습니다.\n테스트에 합의한 뒤 실행하세요.')}</p>`}</section></div><footer>${checks.length?`${checks.filter(c=>c.pass).length}/${checks.length} ${s('passed · computed here','통과 · 브라우저에서 계산')}`:s('Python original · JS browser sandbox','원본 Python · JS 브라우저 샌드박스')}<i>${fixed?'distinct indices':'index reuse bug'}</i></footer></div>`;
    } else {
      const cut=cutAt(cuts,filmTime), bad=checkEdit(cuts), duration=cuts.reduce((n,c)=>n+c.seconds,0);
      const labels: Record<string,string>={opening:s('01 · Introduce the player','01 · 선수 소개'),flash:s('UNPLANNED · 120 ms','계획에 없는 컷 · 120ms'),turn:s('02 · Raise the stakes','02 · 이야기의 전환'),ending:s('03 · Bring the story home','03 · 이야기 마무리')};
      surface.innerHTML=`<div class="film-app ${cut.planned?'':'stray-cut'}"><img src="${deskAssets.film}" alt=""/><header><span>${s('EDIT-PLAN PREVIEW','편집 계획 미리보기')}</span><b>${filmPlaying?'▶':'Ⅱ'} ${filmTime.toFixed(2)}s</b></header><div class="film-caption"><small>${cut.planned?'HISTORY OF ESPORTS':'⚠ '+s('NOT IN THE EDIT PLAN','편집 계획에 없음')}</small><h3>${labels[cut.id]}</h3></div><footer><div class="device-progress"><i style="width:${filmTime/duration*100}%"></i></div><span>${filmChecked?(bad.length?s('CHECK FAILED · stray cut','검사 실패 · 계획 밖 컷'):s('CHECK PASSED · every cut planned','검사 통과 · 모든 컷이 계획과 일치')):s('Find the cut that does not belong.','계획에 없는 컷을 찾아보세요.')}</span></footer></div>`;
    }
    surface.querySelectorAll<HTMLElement>('.mind-app .device-main').forEach(el=>{el.tabIndex=0;el.setAttribute('role','region');el.setAttribute('aria-label',s('Mindsight display · scroll to read','Mindsight 화면 · 스크롤해서 읽기'));});
  }
  function readInput(el: HTMLInputElement | HTMLSelectElement) {
    switch(el.dataset.input) {
      case 'numbers': numsText=el.value;return;
      case 'target': targetText=el.value;return;
      case 'credit': credit=(el as HTMLInputElement).checked;shopView='sale';result(s('A sale on credit.','외상 판매를 준비합니다.'),s('Stock moves now. Customer debt changes only when you ring the sale.','판매를 등록하면 재고가 줄고 고객 부채가 늘어납니다.'));break;
      case 'guide-language': guideLang=el.value;guideTime=0;if(guidePlaying)voice();result(s('One artwork. Another language.','같은 작품, 다른 언어.'),s('The description, narration and timed transcript share the selected language.','작품 설명·음성·시간 기반 자막이 선택한 언어로 함께 바뀝니다.'));break;
      case 'seek-guide': guideTime=Number(el.value);if(guidePlaying)voice();paint();return;
      default:return;
    }
    render();
  }
  controls.addEventListener('input',event=>{const el=event.target as HTMLInputElement;if(['numbers','target'].includes(el.dataset.input??''))readInput(el);if(el.dataset.input==='seek-guide'){guideTime=Number(el.value);paint();}});
  controls.addEventListener('change',event=>readInput(event.target as HTMLInputElement));
  root.addEventListener('click',event=>{
    const clicked=(event.target as Element).closest<HTMLButtonElement>('[data-demo]');
    if(!clicked||clicked.disabled||active==='bio')return;
    const action=clicked.dataset.demo!;
    if(action==='reset') {
      pause();messages[active]=[...initial[active]];
      if(active==='orta'){shop=newShop();cart=[8,0,0];credit=false;shopView='sale';persist();}
      if(active==='curizm'){artwork=0;guideTime=0;answer=-1;guideMode='guide';guideLang=ko?'ko':'en';}
      if(active==='patron'){tvIndex=0;tvOn=true;socket=true;mat=true;command=0;slideTime=0;}
      if(active==='mindsight'){mood=3;mindTab='mood';journal=[];gate={used:0,limit:2};reply=-1;}
      if(active==='codehelper'){locked=false;fixed=false;hinted=false;score=100;checks=[];numsText='2, 7, 11, 15';targetText='9';}
      if(active==='film'){cuts=roughCut.map(c=>({...c}));filmTime=0;filmChecked=false;}
    } else if(active==='orta') {
      const b=balance(shop);
      if(action.startsWith('add-')){const i=Number(action.slice(4));if(cart[i]<b.stock[i])cart[i]++;shopView='sale';result(s('Cart updated.','장바구니를 바꿨어요.'),s('The total is calculated from quantities. Stock moves only on a completed sale.','수량에 따라 합계를 계산합니다. 판매를 완료해야 재고가 줄어듭니다.'));}
      if(action.startsWith('remove-')){const i=Number(action.slice(7));if(cart[i]>0)cart[i]--;shopView='sale';result(s('Cart updated.','장바구니를 바꿨어요.'),s('No ledger entry has changed. An unfinished cart is not a sale.','장부 기록은 바뀌지 않았어요. 미완료 장바구니는 판매가 아닙니다.'));}
      if(action==='connection'){shop=reconnect(shop);persist();result(shop.online?s('Reconnected. Queue acknowledged.','재연결 완료. 대기 기록을 확인했어요.'):s('Offline. Still open for business.','오프라인. 영업은 계속됩니다.'),s('The same ledger entries remain. Sync acknowledges command IDs; it does not create another sale.','장부 원본은 그대로입니다. 동기화는 명령 ID를 확인할 뿐 판매를 새로 만들지 않습니다.'));}
      if(action==='sell'){
        if(!cart.some(Boolean)||cart.some((q,i)=>q>b.stock[i]))return;
        const entry={id:crypto.randomUUID(),quantities:[...cart],amount:cart.reduce((n,q,i)=>n+q*prices[i],0),credit};
        shop=appendEntry(shop,entry);cart=[0,0,0];shopView='ledger';persist();
        result(s(`${money(entry.amount)} UZS · sale saved${shop.online?'':' offline'}.`,`${money(entry.amount)} UZS · ${shop.online?'판매 저장 완료':'오프라인 판매 저장 완료'}.`),!storageOK?s('Browser storage unavailable. This tab still works; this sale will not survive a reload.','브라우저 저장소를 사용할 수 없습니다. 이 탭에서는 작동하지만 새로고침하면 기록을 잃습니다.'):s(`${shop.entries.length} ledger entries. Stock decreased${credit?'; customer debt increased':''}. Nothing waited for the network.`,`장부 ${shop.entries.length}건. 재고가 줄었고${credit?' 고객 부채가 늘었습니다.':'.'} 네트워크를 기다리지 않았습니다.`));
      }
      if(action==='replay'){const last=shop.entries.at(-1);if(!last)return;const before=shop.entries.length;shop=appendEntry(shop,last);persist();shopView='ledger';result(s(`Same command. Still ${before} entries.`,`같은 명령. 장부는 그대로 ${before}건.`),s('The key was already recorded. No second stock movement, debt charge or sale.','이미 기록한 키입니다. 재고 이동·부채·판매가 중복되지 않습니다.'));}
      if(action==='return'){const sale=[...shop.entries].reverse().find(e=>!e.reverses&&!shop.entries.some(r=>r.reverses===e.id));if(!sale)return;shop=appendEntry(shop,reverseEntry(sale,crypto.randomUUID()));persist();shopView='ledger';result(s('Returned. Not erased.','반품했지만, 지우지 않았어요.'),s('A negative entry restores stock and reverses the balance. The original sale is still visible.','음수 기록을 추가해 재고와 잔액을 복원합니다. 원래 판매 기록은 그대로 보입니다.'));}
    } else if(active==='curizm') {
      if(action.startsWith('art-')){artwork=Number(action.slice(4));guideTime=0;answer=-1;stopVoice();guidePlaying=false;result(titles[artwork],s('The guide and Curi now refer to this artwork, not the previous one.','해설과 Curi의 답변이 이전 작품이 아닌 지금 작품을 따라갑니다.'));}
      if(action==='guide'){guideMode='guide';result(s('Listen with the artwork.','작품과 함께 듣기.'),s('Play the guide or scrub the transcript. Narration and captions stay attached to the selected work.','해설을 재생하거나 자막을 탐색하세요. 음성과 자막은 선택한 작품을 따라갑니다.'));}
      if(action==='curi'){guideMode='curi';guidePlaying=false;stopVoice();result(s('A question needs context.','질문에는 맥락이 필요해요.'),s('Choose a question. Then change the artwork and ask it again: the answer should change too.','질문을 고른 뒤 작품을 바꾸고 다시 물어보세요. 답변도 달라져야 합니다.'));}
      if(action==='play-guide'){guidePlaying=!guidePlaying;if(guidePlaying){if(guideTime>=12)guideTime=0;voice();clock();}else stopVoice();result(guidePlaying?s('Guide playing. Captions moving.','해설과 자막이 재생됩니다.'):s('Paused at your place.','보던 위치에 멈췄어요.'),s('Browser voice is available when your device supplies a voice for this language; the timed transcript always works.','기기에 해당 언어 음성이 있으면 브라우저로 들을 수 있습니다. 시간 기반 자막은 항상 작동합니다.'));}
      if(action.startsWith('ask-')){answer=action==='ask-color'?0:1;result(s('Curi answered this work.','이 작품에 대해 Curi가 답했어요.'),s('A scripted example, scoped to the selected artwork and language. The original backend supplied this context to the AI guide.','선택한 작품과 언어에 맞춘 예시 답변입니다. 실제 백엔드는 이런 맥락을 AI 가이드에 전달했습니다.'));}
    } else if(active==='patron') {
      if(action==='socket'){socket=!socket;result(socket?s('Remote reconnected.','리모컨이 다시 연결됐어요.'):s('Remote lost. Art stays.','리모컨은 끊겨도, 작품은 그대로.'),s('The control connection and the media path are separate. Try a command while disconnected.','제어 연결과 미디어 경로는 별개입니다. 연결이 끊긴 상태에서 명령해 보세요.'));}
      else if(!socket){result(s('Command not delivered.','명령을 전달하지 못했어요.'),s('The TV did not acknowledge it. Reconnect the remote to control it; existing media is not interrupted.','TV의 확인 응답이 없습니다. 다시 연결해야 제어할 수 있으며 기존 작품 재생은 중단되지 않습니다.'));}
      else {
        command++;
        if(action==='power'){tvOn=!tvOn;if(!tvOn)slideshow=false;}
        if(action==='prev'||action==='next'||action.startsWith('tv-art-')){tvIndex=action==='prev'?(tvIndex+2)%3:action==='next'?(tvIndex+1)%3:Number(action.slice(7));tvOn=true;}
        if(action==='mat')mat=!mat;
        if(action==='slideshow'){slideshow=!slideshow;tvOn=true;slideTime=0;if(slideshow)clock();}
        result(s(`Command ${String(command).padStart(3,'0')} → TV 01 · acknowledged`,`명령 ${String(command).padStart(3,'0')} → TV 01 · 확인 완료`),tvOn?s(`Now showing ${titles[tvIndex]}. ${slideshow?'The local slideshow advances every three seconds.':'The wall display reflects the remote state.'}`,`현재 작품: ${titles[tvIndex]}. ${slideshow?'로컬 슬라이드쇼는 3초마다 넘어갑니다.':'벽의 화면에 리모컨 상태가 반영됐습니다.'}`):s('The display is off. The next artwork command wakes it.','디스플레이를 껐어요. 작품을 선택하면 다시 켜집니다.'));
      }
    } else if(active==='mindsight') {
      if(action.startsWith('mind-'))mindTab=action.slice(5);
      if(action.startsWith('mood-')){mood=Number(action.slice(5));result(moods[mood],s('The wheel follows energy and feeling, not a diagnostic label. Save this moment to your journal.','진단명이 아닌 에너지와 감정으로 마음을 살핍니다. 지금 마음을 일지에 남겨보세요.'));}
      if(action==='save-mood'){journal.push(mood);result(s(`${journal.length} check-ins saved this visit.`,`이번 방문에 감정 ${journal.length}개 기록.`),s('Open Insight to see the journal you just made. Nothing is sent to a server.','인사이트에서 방금 만든 일지를 보세요. 서버에는 전송하지 않습니다.'));}
      if(action==='send-chat'||action==='flag-chat'){
        const next=sendChat(gate,action==='flag-chat');gate={used:next.used,limit:next.limit};
        if(next.result==='sent'){reply=mood;result(s('Allowed → quota reserved → reply.','허용 → 한도 사용 → 응답.'),`Jia: ${jiaReplies[reply]}`);}
        if(next.result==='moderated')result(s('Stopped before the model.','모델에 보내기 전에 멈췄어요.'),s('This simulated safety flag produced no reply and used no message credit. Moderation runs before generation.','안전 필터 예시입니다. 응답도, 한도 차감도 없습니다. 생성 전에 모더레이션을 거칩니다.'));
        if(next.result==='quota')result(s('No credit left. No extra AI call.','남은 한도가 없어 추가 호출하지 않아요.'),s('The backend enforces the allowance. Try the simulated Plus subscription to continue without a real payment.','백엔드가 사용량을 제한합니다. 실제 결제 없이 Plus 구독을 시뮬레이션해 이어가세요.'));
      }
      if(action==='upgrade'){gate={...gate,limit:5};result(s('Demo allowance: 2 → 5. No charge.','데모 한도: 2 → 5. 결제 없음.'),s('The subscription changes entitlement, not previous usage. In production Stripe handles the payment; here only the gate changes.','구독은 기존 사용량을 지우지 않고 한도를 바꿉니다. 실제 서비스는 Stripe로 결제하지만 여기서는 한도만 바꿉니다.'));}
      if(action.startsWith('mind-'))result(mindTab==='insight'?s('Your check-ins, together.','기록한 마음을 한곳에.'):mindTab==='chat'?s('Talk to Jia. Try the limits.','Jia와 대화하며 한도를 시험해 보세요.'):s('Choose your current mood.','지금 감정을 골라보세요.'),mindTab==='insight'?s(`${journal.length} moods saved in this tab. Each came from your own check-in.`,`이 탭에 감정 ${journal.length}개를 남겼어요. 모두 직접 기록한 결과입니다.`):s('This session stays in your tab. Guided examples, not a clinical service or live model.','이번 기록은 이 탭 안에만 남습니다. 준비된 예시이며 진료나 실제 AI 서비스가 아닙니다.'));
    } else if(active==='codehelper') {
      if(action==='lock-tests'){locked=true;result(s('Tests agreed. The target will not move.','테스트 합의 완료. 기준은 바뀌지 않아요.'),s('Three acceptance cases stay fixed, including duplicate values and no solution. Your custom input is an extra case.','중복 원소와 해답 없음까지 고정된 세 사례를 유지합니다. 직접 넣는 입력은 추가 사례입니다.'));}
      if(action==='hint'){hinted=true;score-=10;result(s('A deliberate hint costs 10 points.','의식적으로 쓰는 힌트, 10점.'),s('The hint is visible below. The price was known before you opened it; a model cannot award itself those points back.','힌트를 아래에 공개했습니다. 열기 전에 비용을 알 수 있고 모델이 임의로 점수를 돌려줄 수 없습니다.'));}
      if(action==='fix'){fixed=true;checks=[];result(s('Patch applied. Now prove it.','고쳤어요. 이제 증명해 보세요.'),s('The complement lookup only sees earlier indices. Run the same locked tests again, rather than accepting the explanation.','이전 인덱스에서만 짝을 찾도록 바꿨습니다. 설명만 믿지 말고 같은 고정 테스트를 다시 실행하세요.'));}
      if(action==='run-code') {
        if(!locked)return;
        const pieces=numsText.split(',').map(p=>p.trim()), nums=pieces.map(Number), target=Number(targetText);
        if(!pieces.length||pieces.length>16||pieces.some(p=>!p)||nums.some(n=>!Number.isSafeInteger(n)||Math.abs(n)>1e6)||!targetText.trim()||!Number.isSafeInteger(target)||Math.abs(target)>1e7){checks=[];result(s('Input needs a small integer array.','작은 정수 배열을 넣어주세요.'),s('Use 1–16 comma-separated integers (±1,000,000) and an integer target (±10,000,000). Nothing ran.','쉼표로 구분한 정수 1–16개(±1,000,000)와 정수 목표(±10,000,000)를 넣으세요. 실행하지 않았습니다.'));}
        else {checks=[...acceptance,{nums,target}].map(c=>{const pair=twoSum(c.nums,c.target,fixed);return {...c,pair,pass:validPair(c.nums,c.target,pair)};});const passed=checks.filter(c=>c.pass).length;result(s(`${passed} / ${checks.length} checks passed · actually executed.`,`${checks.length}개 중 ${passed}개 통과 · 실제 실행 결과.`),passed===checks.length?s('Distinct indices. Valid sums. No invented success message: each displayed pair came from the selected algorithm.','서로 다른 인덱스와 올바른 합입니다. 성공 문구를 미리 정하지 않고 선택한 알고리즘이 실제 계산한 값을 표시합니다.'):s('A repeated index is not a valid pair. The fixed acceptance cases reject the confident-looking solution.','같은 인덱스를 두 번 쓸 수 없습니다. 합의한 테스트가 그럴듯하지만 잘못된 풀이를 거절합니다.'));}
      }
    } else {
      if(action.startsWith('cut-')){filmPlaying=false;const i=Number(action.slice(4));filmTime=cuts.slice(0,i).reduce((n,c)=>n+c.seconds,0);const c=cuts[i];result(c.planned?s('This cut is in the plan.','계획에 있는 컷이에요.'):s('Found it: an unplanned 120 ms shot.','찾았어요: 계획에 없는 120ms 컷.'),s('The preview holds the selected cut. Every rendered cut must have a matching entry in the edit plan.','선택한 컷에 미리보기를 멈췄습니다. 실제 편집의 모든 컷은 편집 계획에 대응하는 항목이 있어야 합니다.'));}
      if(action==='play-film'){filmPlaying=!filmPlaying;if(filmPlaying){if(filmTime>=cuts.reduce((n,c)=>n+c.seconds,0))filmTime=0;clock();}result(filmPlaying?s('Playing the edit-plan preview.','편집 계획 미리보기를 재생합니다.'):s('Preview paused.','미리보기를 멈췄어요.'),s('A small local timeline, not documentary footage. Select any cut to inspect it without the clock moving on.','다큐 영상이 아닌 로컬 타임라인입니다. 컷을 누르면 시간이 흐르지 않도록 멈추고 살펴볼 수 있습니다.'));}
      if(action==='check-film'){filmChecked=true;const bad=checkEdit(cuts);result(bad.length?s('Rejected: one cut is not in the plan.','거절: 계획에 없는 컷 한 개.'):s('Passed: every cut has a planned reason.','통과: 모든 컷이 계획과 일치해요.'),bad.length?s('My actual review caught a split-second flash. The lasting fix was a check on every later film, not just that one edit.','실제 검토에서 찰나의 컷을 발견했습니다. 한 번 고치는 대신 다음 모든 영화에 적용하는 검사로 남겼습니다.'):s('The stray cut is gone. Three planned cuts remain, and the same check is now green.','계획 밖 컷을 제거했습니다. 계획한 세 컷만 남아 같은 검사가 통과합니다.'));}
      if(action==='fix-film'){filmPlaying=false;cuts=cuts.filter(c=>c.planned);filmTime=0;filmChecked=false;result(s('Review applied. Four cuts → three.','검토 반영. 네 컷에서 세 컷으로.'),s('The unplanned shot was removed. Re-run the check to verify the edit, then watch the actual published film below.','계획 밖 컷을 지웠습니다. 다시 검사한 뒤 아래에서 실제 공개 영화도 확인하세요.'));}
    }
    render();
  });
  return {pause,select(key: InspectionKey){pause();active=key;surface.hidden=key==='bio';if(key!=='bio')render();track();}};
}
