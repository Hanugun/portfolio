// The real ProblemPage's header, panes, Description and Monaco editor. The
// public adapter omits attempts, personal scores, answers and hidden tests.
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { CodeEditorHandle } from './components/CodeEditor';
import { Stars } from './components/Badges';
import { ArrowRightIcon, BracketsIcon, BulbIcon, EyeIcon, PlayIcon, QuestionIcon, ResetIcon, SubmitIcon } from './components/Icons';
import Markdown from './components/Markdown';
import { drafts, difficultyLabel, s, topicLabel } from './session';
import { TOPICS } from './lib/topics';
import type { StudyProblem } from '../codehelper-picker';
const CodeEditor=lazy(()=>import('./components/CodeEditor'));

export default function ProblemPage({problem,onNext}:{problem:StudyProblem;onNext:()=>void}){
  const editor=useRef<CodeEditorHandle>(null);
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    // Drawing replaces its button: continue at the question, not the editor.
    // Persistent visit navigation and parent-frame controls keep their focus.
    if(document.hasFocus()&&document.activeElement===document.body) title.current?.focus({preventScroll:true});
  },[]);
  const [notice,setNotice]=useState('');
  const results=useRef<HTMLElement>(null);
  const explain=(kind:'clarify'|'syntax'|'approach'|'solution'|'run'|'submit')=>{
    // On a phone the answer is far below the button that asked for it.
    requestAnimationFrame(()=>results.current?.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}));
    setNotice({
    clarify:s('Clarify is free: ask the local AI to clarify the problem before choosing an approach. The model runs in the local app; no reply is generated here.','문제의 뜻을 묻는 것은 무료입니다. 풀이 방향을 정하기 전에 로컬 AI에 물어볼 수 있습니다. 이 체험판에서는 답변이 나오지 않습니다.'),
    syntax:s('Syntax help costs 5 points per question. It targets a language issue without giving away the approach. This walkthrough does not run the local AI.','문법 도움을 받으면 질문마다 5점이 깎입니다. 풀이 방향은 알려 주지 않고 Python 문법만 도와줍니다. 이 체험판에서는 로컬 AI가 실행되지 않습니다.'),
    approach:s('Approach help costs 20 points per question: a deliberate trade-off between guidance and solving it yourself. Local AI is not connected here.','접근법 도움을 받으면 질문마다 20점이 깎입니다. 힌트를 받을지 스스로 풀지 한 번 더 생각하게 하려고 크게 깎습니다. 이 체험판에는 로컬 AI가 연결되어 있지 않습니다.'),
    solution:s('The local app can reveal and explain the reference solution. Solutions are intentionally excluded from this public walkthrough.','실제 앱에서는 정답 풀이와 설명을 볼 수 있습니다. 이 체험판에는 풀이 코드를 넣지 않았습니다.'),
    run:s('The local app runs your Python against the public examples for free. This static portfolio does not execute code or invent a run result.','실제 앱에서는 작성한 Python 코드를 공개 예제로 실행해 볼 수 있고, 점수는 깎이지 않습니다. 이 체험판에서는 코드가 실행되지 않습니다.'),
    submit:s('The local app checks hidden tests and reviews complexity after an accepted solution. No hidden tests, submission results or personal scores are included here.','실제 앱은 숨은 테스트로 채점하고, 통과한 풀이의 복잡도를 리뷰합니다. 이 체험판에는 숨은 테스트, 제출 결과, 개인 점수가 없습니다.'),
    }[kind]);
  };
  return <div className="problem-page">
    <header className="problem-header"><div className="ph-title"><h1 ref={title} tabIndex={-1} lang="en">{problem.title}</h1><div className="ph-meta"><span className={`badge diff-${problem.difficulty}`}>{difficultyLabel(problem.difficulty)}</span><span className="badge topic">{topicLabel(TOPICS.find(topic=>topic.id===problem.topic)!)}</span><Stars value={problem.interview_weight}/></div></div>
      <div className="ph-side"><div className="ph-actions">
        <button type="button" className="btn help-btn clarify" onClick={()=>explain('clarify')}><QuestionIcon size={15}/>{s('Clarify','문제 질문')}<span className="cost">{s('free','무료')}</span></button>
        <button type="button" className="btn help-btn syntax" onClick={()=>explain('syntax')}><BracketsIcon size={15}/>{s('Syntax help','문법 도움')}<span className="cost">−5</span></button>
        <button type="button" className="btn help-btn approach" onClick={()=>explain('approach')}><BulbIcon size={15}/>{s('Approach help','접근법 도움')}<span className="cost">−20</span></button>
        <button type="button" className="btn ghost" onClick={()=>explain('solution')}><EyeIcon size={15}/>{s('Show solution','풀이 보기')}</button>
        <button type="button" className="btn primary" onClick={onNext}>{s('Next problem','다음 문제')}<ArrowRightIcon size={15}/></button>
      </div></div>
    </header>
    <div className="workspace"><div className="split">
      <section className="pane pane-left" style={{flexBasis:'40%'}} aria-label={s('Problem','문제')}><div className="pane-tabs"><span className="pane-tab active">{s('Description','설명')}</span></div><div className="pane-scroll"><Description problem={problem}/></div></section>
      <div className="divider divider-col" aria-hidden="true"></div>
      <div className="pane pane-center"><div className="editor-wrap" style={{flexBasis:'65%'}}><div className="editor-toolbar"><span className="lang">Python 3</span><div className="toolbar-actions">
        <button type="button" className="btn ghost small" onClick={()=>{drafts.delete(problem.id);editor.current?.replaceAll(problem.starter_code);}}><ResetIcon size={13}/>{s('Reset','초기화')}</button>
        <button type="button" className="btn secondary small" onClick={()=>explain('run')}><PlayIcon size={13}/>{s('Run','실행')}</button>
        <button type="button" className="btn submit small" onClick={()=>explain('submit')}><SubmitIcon size={14}/>{s('Submit','제출')}</button>
      </div></div><div className="editor-host"><Suspense fallback={<div className="editor-loading">{s('Loading editor…','편집기 불러오는 중…')}</div>}><CodeEditor ref={editor} problemId={problem.id} initialValue={drafts.get(problem.id)??problem.starter_code} onChange={value=>drafts.set(problem.id,value)} onRun={()=>explain('run')} onSubmit={()=>explain('submit')} errorLine={null} errorMessage={null}/></Suspense></div></div>
      <section className="results" ref={results}><div className="results-head"><strong>{s('Test cases','테스트 케이스')}</strong></div><div className="results-body" role="status" aria-live="polite">{notice?<p>{notice}</p>:<p className="muted">{s('Edit the genuine starter code above. Execution and AI run in my local app; select an action to see how it works. No results are simulated.','위의 시작 코드는 실제 앱과 같으며 직접 고쳐 쓸 수 있습니다. 코드 실행과 AI는 제 PC의 앱에서만 동작합니다. 여기서는 버튼을 누르면 어떤 기능인지 설명만 나옵니다.')}</p>}</div></section>
      </div>
    </div></div>
  </div>;
}

function Description({problem}:{problem:StudyProblem}){
  return <article className="description" lang="en"><Markdown>{problem.description_md}</Markdown>
    {problem.examples.map((example,i)=><div className="example" key={i}><h3>Example {i+1}</h3><div className="example-box"><div><span className="example-label">Input</span><pre>{JSON.stringify(example.inputs,null,2)}</pre></div><div><span className="example-label">Output</span><pre>{JSON.stringify(example.expected,null,2)}</pre></div>{example.explanation&&<div><span className="example-label">Explanation</span><Markdown className="example-explanation">{example.explanation}</Markdown></div>}</div></div>)}
    {problem.constraints.length>0&&<><h3>Constraints</h3><ul className="constraints">{problem.constraints.map((constraint,i)=><li key={i}><Markdown>{constraint}</Markdown></li>)}</ul></>}
  </article>;
}
