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
  const explain=(kind:'clarify'|'syntax'|'approach'|'solution'|'run'|'submit')=>setNotice({
    clarify:s('Clarify is free: ask the local AI to clarify the problem before choosing an approach. The model runs in the local app; no reply is generated here.','문제 명확화 질문은 무료입니다. 풀이 방향을 정하기 전 로컬 AI에 질문할 수 있습니다. 모델은 실제 로컬 앱에서만 실행되며 이곳에서는 답변을 생성하지 않습니다.'),
    syntax:s('Syntax help costs 5 points per question. It targets a language issue without giving away the approach. This walkthrough does not run the local AI.','문법 도움은 질문당 5점입니다. 풀이 방향을 알려 주지 않고 언어 문제를 돕습니다. 이 체험에서는 로컬 AI를 실행하지 않습니다.'),
    approach:s('Approach help costs 20 points per question: a deliberate trade-off between guidance and solving it yourself. Local AI is not connected here.','접근법 도움은 질문당 20점입니다. 힌트를 받는 것과 스스로 푸는 것 사이의 선택을 유도합니다. 이곳에는 로컬 AI가 연결되어 있지 않습니다.'),
    solution:s('The local app can reveal and explain the reference solution. Solutions are intentionally excluded from this public walkthrough.','실제 앱에서는 기준 풀이와 설명을 볼 수 있습니다. 공개 체험에는 풀이 코드를 포함하지 않습니다.'),
    run:s('The local app runs your Python against the public examples for free. This static portfolio does not execute code or invent a run result.','실제 앱은 공개 예제로 Python 코드를 무료 실행합니다. 이 정적 포트폴리오는 코드를 실행하거나 실행 결과를 만들어 내지 않습니다.'),
    submit:s('The local app checks hidden tests and reviews complexity after an accepted solution. No hidden tests, submission results or personal scores are included here.','실제 앱은 숨겨진 테스트를 검사하고 정답의 복잡도를 검토합니다. 이곳에는 숨겨진 테스트·제출 결과·개인 점수가 포함되지 않습니다.'),
  }[kind]);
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
      <section className="results"><div className="results-head"><strong>{s('Test cases','테스트 케이스')}</strong></div><div className="results-body" role="status" aria-live="polite">{notice?<p>{notice}</p>:<p className="muted">{s('Edit the genuine starter code above. Execution and AI run in my local app; select an action to see how it works. No results are simulated.','실제 초기 코드를 위에서 편집할 수 있습니다. 실행과 AI는 제 로컬 앱에서 동작합니다. 버튼을 선택하면 기능을 설명하며, 결과를 만들어 내지 않습니다.')}</p>}</div></section>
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
