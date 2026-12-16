import { createRoot } from 'react-dom/client';
import { lazy, Suspense, useEffect, useState } from 'react';
import Home from './Home';
import { LogoMark } from './components/Icons';
import { DIFFICULTIES, TOPIC_IDS } from './lib/topics';
import { draw, drawn, ko, resetPool, s } from './session';
import type { StudyFilters, StudyProblem } from '../codehelper-picker';
import './styles.css';
import './public-adapter.css';
const ProblemPage=lazy(()=>import('./ProblemPage'));
const standalone=window.parent===window;
function App(){
  const [filters,setFilters]=useState<StudyFilters>({topics:TOPIC_IDS,difficulties:DIFFICULTIES});
  const [problem,setProblem]=useState<StudyProblem|null>(null),[error,setError]=useState<string|null>(null);
  const [position,setPosition]=useState(-1),[home,setHome]=useState(true),[revision,setRevision]=useState(0);
  function choose(){
    const picked=draw(filters);
    if(!picked){setError(s('No undrawn problems match. Change the filters or reset the draw pool.','아직 뽑지 않은 문제가 없습니다. 조건을 바꾸거나 뽑기 목록을 초기화해 주세요.'));setHome(true);return;}
    setProblem(picked);setPosition(drawn.length-1);setHome(false);setError(null);
  }
  function announce(){
    parent.postMessage({type:'codehelper-native-state',height:Math.ceil(document.querySelector('.app')!.scrollHeight),title:home?'':problem?.title,position,drawn:drawn.length},location.origin);
  }
  function visit(index:number){
    if(index<0||index>=drawn.length)return;
    setPosition(index);setProblem(drawn[index]);setHome(false);
  }
  useEffect(()=>{
    document.documentElement.lang=ko?'ko':'en';
    const observer=new ResizeObserver(announce);observer.observe(document.querySelector('.app')!);announce();
    return()=>observer.disconnect();
  },[home,problem,position,revision]);
  useEffect(()=>{
    const receive=(event:MessageEvent)=>{
      if(event.origin!==location.origin||event.source!==parent)return;
      if(event.data?.type==='codehelper-native-action'){
        if(event.data.action==='state')announce();
        else if(event.data.action==='draw')choose();
        else if(event.data.action==='home')setHome(true);
        else if(event.data.action==='previous')visit(position-1);
        else if(event.data.action==='next')visit(position+1);
      }
    };
    window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive);
  },[filters,position,home,problem]);
  return <div className="app public-preview">
    <header className="topbar"><button type="button" className="brand" onClick={()=>setHome(true)}><LogoMark/><span>CodeHelper</span></button><nav className="topnav" aria-label={s('Main','주 메뉴')}><button type="button" className={home?'active':''} onClick={()=>setHome(true)}>{s('Practice','연습')}</button><span className="private-history" title={s('Personal practice history is not included in this public walkthrough.','공개 체험에는 개인 연습 이력이 포함되지 않습니다.')}>{s('History · private','이력 · 비공개')}</span></nav><div className="status-pill tone-warn" title={s('The local AI is not connected to this public walkthrough.','공개 체험에는 로컬 AI가 연결되지 않습니다.')}><span className="dot" aria-hidden="true"/>{s('Local AI off','로컬 AI 꺼짐')}</div></header>
    {standalone&&drawn.length>0&&<nav className="public-session-nav" aria-label={s('Questions drawn this visit only','이번 방문에서 뽑은 문제만')}>
      <span>{s('This visit','이번 방문')} · {position+1}/{drawn.length}</span>
      <button type="button" className="btn secondary small" aria-disabled={position<=0} onClick={()=>visit(position-1)}>← {s('Previous draw','이전 문제')}</button>
      <button type="button" className="btn secondary small" aria-disabled={position>=drawn.length-1} onClick={()=>visit(position+1)}>{s('Next draw','다음 문제')} →</button>
      {home&&<button type="button" className="btn secondary small" onClick={()=>visit(position)}>{s('Resume question','이어서 풀기')}</button>}
    </nav>}
    <main className="app-main">{home?<Home key={revision} filters={filters} onFilters={value=>{setFilters(value);setError(null);}} onDraw={choose} error={error} onReset={()=>{resetPool();setRevision(revision+1);setError(null);}}/>:<Suspense fallback={<div className="page-center">{s('Loading the problem page…','문제 화면 불러오는 중…')}</div>}><ProblemPage key={problem!.id} problem={problem!} onNext={choose}/></Suspense>}</main>
  </div>;
}
createRoot(document.getElementById('root')!).render(<App/>);
