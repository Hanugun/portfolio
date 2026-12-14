import { experimentIds, labCopy, type Experiment } from './copy';
import { AudioPipeline, DisplayControl, OfflineSales, parseValues, verifyPair } from './model';

const lab = document.querySelector<HTMLElement>('[data-lab]')!;
const t = labCopy(lab.dataset.lang!);
const { s } = t;
const panels = [...lab.querySelectorAll<HTMLElement>('[data-experiment]')];
const links = [...lab.querySelectorAll<HTMLAnchorElement>('[data-experiment-link]')];

document.querySelector<HTMLAnchorElement>('.skip-link')!.addEventListener('click', event => {
  event.preventDefault();
  lab.focus({ preventScroll: true });
  lab.scrollIntoView({ block: 'start' });
});

function selectExperiment() {
  const requested = location.hash.slice(1) as Experiment;
  const id = experimentIds.includes(requested) ? requested : 'orta';
  panels.forEach(panel => {
    const active = panel.dataset.experiment === id;
    panel.classList.toggle('is-active', active);
  });
  links.forEach(link => {
    if (link.dataset.experimentLink === id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  document.querySelector<HTMLAnchorElement>('[data-language]')!.hash = id;
}

links.forEach(link => link.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  selectExperiment();
}));
window.addEventListener('hashchange', selectExperiment);
window.addEventListener('popstate', selectExperiment);
selectExperiment();

panels.forEach(section => {
  const id = section.dataset.experiment as Experiment;
  const m = t.modules[id];
  const q = <T extends Element = HTMLElement>(selector: string) => section.querySelector<T>(selector)!;
  const nodes = [...section.querySelectorAll<HTMLButtonElement>('[data-node]')];
  const feedback = q('[data-feedback]');
  const initialFeedback = feedback.textContent;
  const events = q<HTMLOListElement>('[data-events]');
  let eventNumber = 0;
  let signalTimer: ReturnType<typeof setTimeout>;
  section.querySelectorAll<HTMLFieldSetElement>('fieldset').forEach(fieldset => fieldset.disabled = false);
  nodes.forEach(node => node.disabled = false);
  q<HTMLButtonElement>('[data-reset]').disabled = false;

  function inspect(index: number) {
    nodes.forEach((node, n) => {
      node.classList.toggle('is-selected', n === index);
      node.setAttribute('aria-pressed', String(n === index));
    });
    q('[data-inspector-title]').textContent = m.nodes[index].name;
    q('[data-inspector-detail]').textContent = m.nodes[index].detail;
  }
  nodes.forEach((node, n) => node.addEventListener('click', () => inspect(n)));

  function status(index: number, value: string, state: 'ready' | 'waiting' | 'warning' = 'ready') {
    const node = nodes[index];
    q(`[data-node-state="${index}"]`).textContent = value;
    node.dataset.state = state;
  }
  function report(message: string, warning = false) {
    feedback.textContent = message;
    feedback.classList.toggle('is-warning', warning);
    if (eventNumber === 0) events.replaceChildren();
    const item = document.createElement('li');
    const number = document.createElement('span');
    number.className = 'event-number';
    number.textContent = String(++eventNumber).padStart(2, '0');
    const detail = document.createElement('span');
    detail.textContent = message;
    item.append(number, detail);
    item.classList.toggle('is-warning', warning);
    events.prepend(item);
    while (events.children.length > 6) events.lastElementChild!.remove();
    q('[data-event-count]').textContent = String(eventNumber).padStart(2, '0');
    const board = q('.workbench');
    board.classList.remove('is-signaling');
    requestAnimationFrame(() => board.classList.add('is-signaling'));
    clearTimeout(signalTimer);
    signalTimer = setTimeout(() => board.classList.remove('is-signaling'), 900);
  }
  function on(action: string, handler: () => void) {
    q<HTMLButtonElement>(`[data-action="${action}"]`).addEventListener('click', handler);
  }

  let resetModel: () => void;

  if (id === 'orta') {
    let model = new OfflineSales();
    function render() {
      section.classList.toggle('is-cut', !model.online);
      q('[data-network-label]').textContent = model.online ? s('Cut the internet', '인터넷 끊기') : s('Restore internet', '인터넷 다시 연결');
      q<HTMLButtonElement>('[data-action="network"]').setAttribute('aria-pressed', String(!model.online));
      q<HTMLInputElement>('[data-drop-reply]').checked = model.dropReply;
      q<HTMLButtonElement>('[data-action="sync"]').disabled = !model.online || model.queue.length === 0;
      q<HTMLButtonElement>('[data-action="replay"]').disabled = !model.online || model.ledger.length === 0;
      q('[data-queue-count]').textContent = String(model.queue.length);
      q('[data-ledger-count]').textContent = String(model.ledger.length);
      status(0, s(`${model.queue.length + model.ledger.filter(sale => !model.queue.includes(sale)).length} sales recorded`, `판매 ${model.queue.length + model.ledger.filter(sale => !model.queue.includes(sale)).length}건 기록`));
      status(1, s(`${model.queue.length} pending`, `${model.queue.length}건 대기`), model.queue.length ? 'warning' : 'ready');
      status(2, model.online ? s(`${model.duplicates} duplicates skipped`, `중복 ${model.duplicates}건 건너뜀`) : t.offline, model.online ? 'ready' : 'warning');
      status(3, s(`${model.ledger.length} unique sales`, `고유 판매 ${model.ledger.length}건`));
      for (const [selector, sales] of [['[data-queue]', model.queue], ['[data-ledger]', model.ledger]] as const) {
        const list = q(selector);
        list.replaceChildren();
        if (!sales.length) {
          const empty = document.createElement('li'); empty.className = 'empty'; empty.textContent = t.empty; list.append(empty);
        }
        sales.forEach(sale => {
          const row = document.createElement('li');
          const name = document.createElement('strong'); name.textContent = s(`Sale #${String(sale.number).padStart(3, '0')}`, `판매 #${String(sale.number).padStart(3, '0')}`);
          const key = document.createElement('code'); key.textContent = sale.key;
          row.append(name, key); list.append(row);
        });
      }
    }
    function sync() {
      const deliveries = model.sync();
      deliveries.forEach(({ sale, duplicate, acknowledged }) => {
        report(duplicate ? s(`${sale.key}: already applied. Duplicate skipped.`, `${sale.key}: 이미 반영됨. 중복 건너뜀.`) : s(`${sale.key}: written to the ledger once.`, `${sale.key}: 장부에 한 번 기록됨.`));
        if (!acknowledged) report(s(`${sale.key}: reply lost. Same key stays queued for retry.`, `${sale.key}: 응답 유실. 같은 키로 재시도 대기.`), true);
      });
      inspect(deliveries.length ? 3 : 1);
      render();
    }
    on('network', () => {
      model.online = !model.online;
      report(model.online ? s('Connection restored. Sending queued commands in order.', '연결 복구. 대기 중인 명령을 순서대로 전송합니다.') : s('Internet cut. New sales will stay in the local queue.', '인터넷 끊김. 새 판매는 로컬 대기열에 보관됩니다.'));
      if (model.online) sync();
      else { inspect(1); render(); }
    });
    on('sale', () => {
      const sale = model.add();
      report(s(`${sale.key}: saved locally with a unique key.`, `${sale.key}: 고유 키와 함께 로컬에 저장됨.`));
      inspect(1);
      if (model.online) sync();
      else render();
    });
    on('sync', sync);
    on('replay', () => {
      const result = model.replay();
      if (result) report(s(`${result.sale.key}: replay skipped. The ledger still has ${model.ledger.length} unique sales.`, `${result.sale.key}: 재전송 건너뜀. 장부는 고유 판매 ${model.ledger.length}건을 유지합니다.`));
      if (result && !result.acknowledged) report(s('Replay reply lost. You can replay the same request again; the ledger is unchanged.', '재전송 응답 유실. 같은 요청을 다시 보낼 수 있으며 장부는 그대로입니다.'), true);
      inspect(2); render();
    });
    q<HTMLInputElement>('[data-drop-reply]').addEventListener('change', event => {
      model.dropReply = (event.target as HTMLInputElement).checked;
      report(model.dropReply ? s('The next delivery will lose its acknowledgement.', '다음 전송에서 서버 응답을 유실시킵니다.') : s('Server replies will be delivered normally.', '서버 응답을 정상적으로 전달합니다.'));
    });
    resetModel = () => { model = new OfflineSales(); render(); };
    render();
  } else if (id === 'curizm') {
    let model = new AudioPipeline();
    const description = q<HTMLTextAreaElement>('[data-description]');
    function render() {
      const labels = [s('Create description', '설명 만들기'), s('Create narration', '내레이션 만들기'), s('Create subtitles', '자막 만들기'), s('Finish admin review', '관리자 검수 마치기')];
      const advance = q<HTMLButtonElement>('[data-action="advance"]');
      advance.textContent = model.reviewed ? `✓ ${s('Review complete', '검수 완료')}` : `${labels[model.stage]} →`;
      advance.disabled = model.reviewed;
      q('[data-pipeline-progress]').textContent = `${model.stage + Number(model.reviewed)} / 4`;
      for (let i = 0; i < 4; i++) status(i, i === 0 ? s('Sample supplied', '예시 입력 완료') : model.stage >= i ? t.done : t.waiting, model.stage >= i ? 'ready' : 'waiting');
      for (const [i, artifact] of ['description', 'narration', 'subtitles'].entries()) q<HTMLElement>(`[data-artifact="${artifact}"]`).hidden = model.stage < i + 1;
      description.value = model.description;
      q('[data-vtt]').textContent = model.vtt();
    }
    on('advance', () => {
      if (model.stage >= 1 && description.value.trim() !== model.description) {
        report(s('Save your description edit before continuing. Your draft is still here.', '계속하기 전에 설명 수정을 저장하세요. 입력한 내용은 그대로 보관됩니다.'), true);
        description.focus();
        return;
      }
      model.next();
      const messages = [
        '', s('Korean description fixture created. Review it or continue to narration.', '한국어 설명 예시 생성. 검토하거나 내레이션으로 진행하세요.'),
        s('CLOVA narration stage modeled. No audio service was called.', 'CLOVA 내레이션 단계를 재현했습니다. 음성 서비스를 호출하지 않았습니다.'),
        s('VTT subtitle fixture ready. The admin can now review the result.', 'VTT 자막 예시 준비 완료. 관리자가 결과를 검수할 수 있습니다.'),
      ];
      report(model.reviewed ? s('Admin review marked complete in this model.', '모델에서 관리자 검수를 완료했습니다.') : messages[model.stage]);
      inspect(Math.min(model.stage, 3)); render();
    });
    on('edit', () => {
      if (!model.edit(description.value)) { report(s('The description cannot be empty.', '작품 설명은 비워둘 수 없습니다.'), true); return; }
      report(s('Edit saved. This model resets narration and subtitles to use the revised text.', '수정 저장. 이 모델은 새 설명을 사용하도록 내레이션과 자막을 초기화합니다.'));
      inspect(1); render();
    });
    resetModel = () => { model = new AudioPipeline(); render(); };
    render();
  } else if (id === 'patron') {
    let model = new DisplayControl();
    const artworkNames = [s('Study in green', '초록의 습작'), s('Quiet geometry', '고요한 기하학'), s('Evening field', '저녁 들판')];
    const code = q<HTMLInputElement>('#pair-code');
    function render() {
      section.classList.toggle('is-cut', !model.connected);
      q('[data-socket-label]').textContent = model.connected ? s('Cut control connection', '제어 연결 끊기') : s('Reconnect controls', '제어 다시 연결');
      q<HTMLButtonElement>('[data-action="socket"]').setAttribute('aria-pressed', String(!model.connected));
      const pairingButton = q<HTMLButtonElement>('[data-pair-button]');
      pairingButton.disabled = model.paired || !model.connected;
      pairingButton.textContent = model.paired ? `✓ ${s('Paired', '연결됨')}` : `${s('Pair phone', '휴대폰 연결')} ↗`;
      code.disabled = model.paired || !model.connected;
      q<HTMLElement>('[data-tv-code]').hidden = model.paired;
      q('[data-command-count]').textContent = s(`${model.commands} commands`, `명령 ${model.commands}개`);
      status(0, model.paired ? s('Paired', '페어링 완료') : s('Not paired', '페어링 전'), model.paired ? 'ready' : 'waiting');
      status(1, s('Modeled identity', '인증 모형'));
      status(2, model.connected ? t.online : t.offline, model.connected ? 'ready' : 'warning');
      status(3, model.playing ? s('Playing', '재생 중') : s('Paused', '일시정지'));
      section.querySelectorAll<HTMLButtonElement>('.remote-buttons button').forEach(button => button.disabled = !model.paired || !model.connected);
      q('[data-remote-state]').textContent = !model.connected ? s('Connection lost', '연결 끊김') : model.paired ? s('Remote ready', '리모컨 준비됨') : s('Pair to use remote', '연결 후 조작 가능');
      q('[data-phone-art]').textContent = q('[data-tv-art]').textContent = artworkNames[model.artwork];
      section.querySelectorAll<HTMLElement>('.phone-art,.tv-art').forEach(art => {
        art.classList.remove('art-0', 'art-1', 'art-2'); art.classList.add(`art-${model.artwork}`);
        art.setAttribute('aria-label', artworkNames[model.artwork]);
      });
      const play = q<HTMLButtonElement>('[data-action="play"]');
      play.textContent = model.playing ? 'Ⅱ' : '▷';
      play.setAttribute('aria-label', model.playing ? s('Pause artwork', '작품 일시정지') : s('Play artwork', '작품 재생'));
      play.setAttribute('aria-pressed', String(model.playing));
      q('[data-playback]').textContent = model.playing ? s('Playing', '재생 중') : s('Paused', '일시정지');
    }
    q<HTMLFormElement>('[data-pair-form]').addEventListener('submit', event => {
      event.preventDefault();
      if (!model.pair(code.value)) { report(s('That code does not match. Use 1846 from the demo TV.', '코드가 일치하지 않습니다. 데모 TV의 1846을 입력하세요.'), true); return; }
      report(s('Demo phone paired. Artwork and playback controls are enabled.', '데모 휴대폰 연결 완료. 작품 선택과 재생 제어가 활성화되었습니다.'));
      inspect(0); render();
    });
    on('socket', () => {
      model.connected = !model.connected;
      report(model.connected ? s('Control connection restored. The remote is available again.', '제어 연결 복구. 리모컨을 다시 사용할 수 있습니다.') : s('Control channel cut. The display keeps its state; no commands are queued in this model.', '제어 연결 끊김. 화면 상태는 유지하며 이 모델에서는 명령을 대기열에 저장하지 않습니다.'));
      inspect(2); render();
    });
    for (const action of ['previous', 'play', 'next'] as const) on(action, () => {
      if (!model.send(action)) return;
      render(); inspect(3);
      report(action === 'play' ? model.playing ? s('Play command delivered. Both screens show playing.', '재생 명령 전달. 두 화면이 재생 상태를 표시합니다.') : s('Pause command delivered. Both screens show paused.', '일시정지 명령 전달. 두 화면이 일시정지를 표시합니다.') : s(`Artwork command delivered: ${artworkNames[model.artwork]}.`, `작품 변경 명령 전달: ${artworkNames[model.artwork]}.`));
    });
    resetModel = () => { model = new DisplayControl(); code.value = ''; render(); };
    render();
  } else {
    let results: ReturnType<typeof verifyPair> | null = null;
    const input = q<HTMLInputElement>('[data-values]');
    const target = q<HTMLInputElement>('[data-target]');
    const bug = q<HTMLInputElement>('[data-bug]');
    function render() {
      q<HTMLElement>('[data-verification]').hidden = !results;
      const rejected = results?.some(test => test.reference !== test.brute);
      status(0, results ? s('7 cases executed', '7개 케이스 실행') : s('7 cases ready', '7개 케이스 준비'));
      status(1, bug.checked ? s('Bug introduced', '버그 있음') : s('Correct version', '정상 버전'), bug.checked ? 'warning' : 'ready');
      status(2, results ? s('Executed', '실행 완료') : t.waiting, results ? 'ready' : 'waiting');
      status(3, results ? rejected ? s('Rejected', '거부됨') : s('Accepted', '통과됨') : s('Not verified', '검증 전'), results ? rejected ? 'warning' : 'ready' : 'waiting');
      const verdict = q('[data-verdict]');
      verdict.classList.toggle('is-rejected', Boolean(rejected));
      verdict.textContent = results ? rejected ? s('× Candidate rejected — the solutions disagree.', '× 후보 거부 — 풀이 결과가 일치하지 않습니다.') : s('✓ Candidate accepted — all 7 tests agree.', '✓ 후보 통과 — 7개 테스트가 모두 일치합니다.') : '';
      const body = q('[data-results]'); body.replaceChildren();
      results?.forEach((test, n) => {
        const row = document.createElement('tr');
        const match = test.reference === test.brute;
        row.classList.toggle('mismatch', !match);
        const values = [`[${test.values.join(', ')}] → ${test.target}${n === 6 ? s(' (yours)', ' (입력)') : ''}`, String(test.reference), String(test.brute), match ? s('Match', '일치') : s('Mismatch', '불일치')];
        values.forEach(value => { const cell = document.createElement('td'); cell.textContent = value; row.append(cell); });
        body.append(row);
      });
    }
    q<HTMLFormElement>('[data-verify-form]').addEventListener('submit', event => {
      event.preventDefault();
      const values = parseValues(input.value);
      const targetValue = Number(target.value);
      if (!values || !target.value.trim() || !Number.isInteger(targetValue) || Math.abs(targetValue) > 9999) {
        results = null; render(); report(s('Use up to 12 comma-separated integers and an integer target, all from −9999 to 9999.', '−9999~9999 정수 최대 12개를 쉼표로 구분하고, 같은 범위의 정수 목표값을 입력하세요.'), true); return;
      }
      results = verifyPair({ values, target: targetValue }, bug.checked);
      const count = results.filter(test => test.reference !== test.brute).length;
      report(count ? s(`${count} of 7 cases disagree. The candidate is rejected.`, `7개 중 ${count}개 불일치. 후보를 거부합니다.`) : s('All 7 cases agree. This demo candidate passes the gate.', '7개 케이스 모두 일치. 데모 후보가 검증을 통과합니다.'), count > 0);
      inspect(3); render();
    });
    [input, target, bug].forEach(control => control.addEventListener('input', () => {
      results = null; render();
      feedback.textContent = s('Inputs changed. Run both solutions again for a fresh verdict.', '입력이 바뀌었습니다. 두 풀이를 다시 실행해 검증하세요.');
      feedback.classList.remove('is-warning');
    }));
    resetModel = () => { results = null; input.value = '3'; target.value = '6'; bug.checked = false; render(); };
    render();
  }

  q<HTMLButtonElement>('[data-reset]').addEventListener('click', () => {
    resetModel(); inspect(0);
    eventNumber = 0;
    events.replaceChildren();
    q('[data-event-count]').textContent = '00';
    report(s('Experiment reset. All sample state has been cleared.', '실험 초기화. 모든 예시 상태를 지웠습니다.'));
  });
  feedback.textContent = initialFeedback;
});
