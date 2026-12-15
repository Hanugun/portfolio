import exportedBank from './codehelper-bank.json';
import { eligibleProblems, pickProblem, type StudyProblem } from './codehelper-picker';

const bank: StudyProblem[] = exportedBank.problems;
const topics: Record<string, readonly [string, string]> = {
  'arrays-hashing':['Arrays & hashing','배열·해시'], 'backtracking':['Backtracking','백트래킹'],
  'binary-search':['Binary search','이진 탐색'], 'bit-manipulation':['Bit manipulation','비트 연산'],
  'dynamic-programming':['Dynamic programming','동적 계획법'], 'graphs':['Graphs','그래프'],
  'greedy':['Greedy','그리디'], 'heap':['Heaps','힙'], 'intervals':['Intervals','구간'],
  'linked-list':['Linked lists','연결 리스트'], 'math':['Math','수학'],
  'sliding-window':['Sliding window','슬라이딩 윈도'], 'stack':['Stacks','스택'],
  'trees':['Trees','트리'], 'tries':['Tries','트라이'], 'two-pointers':['Two pointers','투 포인터'],
};
const esc = (value: unknown) => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const prose = (value: string) => esc(value).replace(/`([^`]+)`/g, '<code>$1</code>');
const json = (value: unknown) => esc(JSON.stringify(value, null, 2));

export function createCodeStudy(root: HTMLElement, ko: boolean) {
  const s = (en: string, kr: string) => ko ? kr : en;
  const dialog = root.querySelector<HTMLDialogElement>('.code-study')!;
  const $ = <T extends HTMLElement = HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!;
  const excluded = new Set<string>(), drafts = new Map<string, string>();
  const drawn: StudyProblem[] = [];
  const editor = $<HTMLTextAreaElement>('textarea');
  let current: StudyProblem | null = null, opener: HTMLElement | null = null, position = -1;
  $('.study-topic-options').innerHTML = Object.entries(topics).map(([id, label]) => `<label><input type="checkbox" name="topic" value="${id}" checked>${esc(label[ko?1:0])}</label>`).join('');
  const filters = () => ({
    topics: Array.from(dialog.querySelectorAll<HTMLInputElement>('input[name="topic"]:checked'), input => input.value),
    difficulties: Array.from(dialog.querySelectorAll<HTMLInputElement>('input[name="difficulty"]:checked'), input => input.value),
  });
  const status = (message: string) => { $('.study-status').textContent = message; };
  function updatePool() {
    const selected = filters(), remaining = eligibleProblems(bank, selected, excluded).length;
    $('.study-topic-count').textContent = `${selected.topics.length} / ${Object.keys(topics).length}`;
    $('.study-pool').textContent = s(`${remaining} matching questions left · ${excluded.size} drawn this visit`, `조건에 맞는 문제 ${remaining}개 · 이번 방문에서 ${excluded.size}개 뽑음`);
    $<HTMLButtonElement>('[data-study-action="draw"]').disabled = remaining === 0;
    if (!remaining) status(!selected.topics.length || !selected.difficulties.length
      ? s('Select at least one topic and difficulty to draw.', '주제와 난이도를 하나 이상 선택해 주세요.')
      : s('No undrawn matches. Change the filters or reset the draw pool.', '아직 뽑지 않은 문제가 없습니다. 조건을 바꾸거나 뽑기 목록을 초기화하세요.'));
    return remaining;
  }
  function showQuestion(problem: StudyProblem) {
    current = problem;
    const difficulty = {easy:s('Easy','쉬움'),medium:s('Medium','보통'),hard:s('Hard','어려움')}[problem.difficulty];
    $('.study-question').innerHTML = `<div class="study-problem-meta"><span>${esc(topics[problem.topic][ko?1:0])}</span><span class="study-level">${difficulty}</span><span>${s('BUILT-IN QUESTION','내장 문제')}</span></div><h4 id="study-problem-title" lang="en">${esc(problem.title)}</h4><div class="study-prompt" lang="en"><p>${prose(problem.description_md)}</p></div><h5>${s('Constraints','제약 조건')}</h5><ul lang="en">${problem.constraints.map(value=>`<li>${prose(value)}</li>`).join('')}</ul><h5>${s('Examples from the bank','내장 예제')}</h5>${problem.examples.map((example,index)=>`<details class="study-example" ${index===0?'open':''}><summary>${s('Example','예제')} ${index+1}</summary><dl><dt>${s('Input','입력')}</dt><dd><pre>${json(example.inputs)}</pre></dd><dt>${s('Expected output · not a run result','기대 출력 · 실행 결과가 아님')}</dt><dd><pre>${json(example.expected)}</pre></dd></dl><p lang="en">${prose(example.explanation)}</p></details>`).join('')}`;
    editor.disabled = false;
    editor.value = drafts.get(problem.id) ?? problem.starter_code;
    $<HTMLButtonElement>('[data-study-action="draw"]').firstChild!.textContent = s('Draw another question ', '다른 문제 뽑기 ');
    const remaining = updatePool();
    $<HTMLButtonElement>('[data-study-action="previous"]').disabled = position <= 0;
    $<HTMLButtonElement>('[data-study-action="next"]').disabled = position >= drawn.length - 1;
    $('.study-position').textContent = `${position + 1} / ${drawn.length}`;
    const poolMessage = remaining === 0 ? ` ${$('.study-status').textContent}` : '';
    status(s(`Drawn: ${problem.title}. ${difficulty}.`, `뽑은 문제: ${problem.title}. ${difficulty}.`) + poolMessage);
  }
  function draw() {
    const problem = pickProblem(bank, filters(), excluded);
    if (!problem) { updatePool(); return; }
    excluded.add(problem.id); drawn.push(problem); position = drawn.length - 1;
    showQuestion(problem);
  }
  function open() {
    opener = document.activeElement as HTMLElement;
    if (!current) draw();
    if (!dialog.open) dialog.showModal();
  }
  editor.addEventListener('input', () => { if (current) drafts.set(current.id, editor.value); });
  $('.study-filters').addEventListener('submit', event => event.preventDefault());
  dialog.addEventListener('change', () => {
    status(s('Filters updated. They apply to the next draw; your current question and draft stay here.', '조건을 변경했습니다. 다음 뽑기에 적용되며 현재 문제와 메모는 유지됩니다.'));
    updatePool();
  });
  root.addEventListener('click', async event => {
    const target = (event.target as Element).closest<HTMLElement>('[data-study-action]');
    if (!target || !root.contains(target)) return;
    const action = target.dataset.studyAction;
    if (action === 'open') open();
    else if (action === 'close') dialog.close();
    else if (action === 'draw') draw();
    else if (action === 'previous' && position > 0) showQuestion(drawn[--position]);
    else if (action === 'next' && position < drawn.length - 1) showQuestion(drawn[++position]);
    else if (action === 'all' || action === 'none') {
      dialog.querySelectorAll<HTMLInputElement>('input[name="topic"]').forEach(input => { input.checked = action === 'all'; });
      status(s('Topics updated for your next draw.', '다음 뽑기의 주제를 변경했습니다.')); updatePool();
    } else if (action === 'reset') {
      excluded.clear(); updatePool();
      status(s('Draw pool reset. Previous questions can be drawn again; your current draft is unchanged.', '뽑기 목록을 초기화했습니다. 이전 문제를 다시 뽑을 수 있으며 현재 메모는 유지됩니다.'));
    } else if (action === 'restore' && current) {
      editor.value = current.starter_code; drafts.delete(current.id);
      status(s('Restored the supplied starter code.', '제공된 초기 코드로 되돌렸습니다.'));
    } else if (action === 'copy' && current) {
      try { await navigator.clipboard.writeText(editor.value); status(s('Code copied.', '코드를 복사했습니다.')); }
      catch { status(s('Clipboard unavailable. Select and copy the scratchpad text manually.', '클립보드를 사용할 수 없습니다. 메모의 텍스트를 선택해 직접 복사해 주세요.')); }
    }
  });
  dialog.addEventListener('keydown', event => { if (event.key === 'Escape') event.stopPropagation(); });
  dialog.addEventListener('close', () => {
    const target = opener?.isConnected ? opener : root.querySelector<HTMLElement>('[data-study-action="open"]') ?? root.querySelector<HTMLElement>('#step-back');
    target?.focus({preventScroll:true});
  });
  updatePool();
  return { close() { if (dialog.open) dialog.close(); }, reset() { excluded.clear(); drafts.clear(); drawn.length = 0; position = -1; current = null; } };
}
