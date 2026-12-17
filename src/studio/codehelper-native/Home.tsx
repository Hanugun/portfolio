// Leo's real Home.tsx markup and styles, adapted only for a public in-memory
// data source and bilingual labels. Private stats and local AI are not mounted.
import { ArrowRightIcon, CheckIcon, SparklesIcon } from './components/Icons';
import { bank, difficultyLabel, remaining, s, topicLabel, topicRows } from './session';
import { DIFFICULTIES, TOPIC_IDS } from './lib/topics';
import type { StudyFilters } from '../codehelper-picker';

interface Props { filters:StudyFilters; onFilters:(filters:StudyFilters)=>void; onDraw:()=>void; error:string|null; onReset:()=>void }
export default function Home({filters,onFilters,onDraw,error,onReset}:Props){
  const countFor=(topic:typeof topicRows[number])=>filters.difficulties.reduce((sum,d)=>sum+topic.counts[d],0);
  const matching=bank.filter(p=>filters.topics.includes(p.topic)&&filters.difficulties.includes(p.difficulty)).length;
  const toggle=(list:readonly string[],item:string)=>list.includes(item)?list.filter(value=>value!==item):[...list,item];
  return <div className="home">
    <section className="hero card">
      <h1>{s('What should I practise next?','다음에는 어떤 문제를 풀까요?')}</h1>
      <p className="lead">{s("Get a random problem from the topics you choose. Problems that interviewers ask more often come up more, and so do topics where you've been losing points.",'선택한 주제에서 무작위 문제를 받으세요. 실제 앱은 면접에 자주 나오는 문제와 점수가 낮은 주제에 더 높은 가중치를 줍니다.')}</p>
      <div className="hero-actions">
        <button type="button" className="btn primary xl" onClick={onDraw} disabled={remaining(filters)===0}>{s('Give me a problem','문제 뽑기')}<ArrowRightIcon size={18}/></button>
        <button type="button" className="btn secondary" disabled title={s('Local AI runs in the desktop app, not this public walkthrough.','로컬 AI는 이 공개 체험이 아닌 실제 데스크톱 앱에서 실행됩니다.')}><SparklesIcon size={16}/>{s('Make a new one with AI','AI로 새 문제 만들기')}</button>
      </div>
      <p className="match-line" role="status">{!filters.topics.length||!filters.difficulties.length?s('Switch on at least one topic and one difficulty.','주제와 난이도를 하나 이상 선택해 주세요.'):s(`${matching} problems match your filters.`,`조건에 맞는 문제 ${matching}개.`)}</p>
      {matching>0&&remaining(filters)===0&&<div className="alert"><p>{s('You have drawn every matching question in this visit.','이번 방문에서 조건에 맞는 문제를 모두 뽑았습니다.')}</p><button type="button" className="btn secondary small" onClick={onReset}>{s('Reset draw pool','뽑기 목록 초기화')}</button></div>}
      {error&&<p className="alert bad" role="status">{error}</p>}
    </section>
    <section className="card filters" aria-label={s('Filters','문제 조건')}>
      <div className="filter-head"><h2>{s('Topics','주제')}</h2><div className="filter-links"><button type="button" className="link-btn" onClick={()=>onFilters({...filters,topics:TOPIC_IDS})}>{s('All','모두')}</button><span aria-hidden="true">·</span><button type="button" className="link-btn" onClick={()=>onFilters({...filters,topics:[]})}>{s('None','해제')}</button></div></div>
      <div className="chips">{topicRows.map(topic=>{
        const on=filters.topics.includes(topic.id);
        return <button key={topic.id} type="button" className={`chip${on?' on':''}`} aria-pressed={on} onClick={()=>onFilters({...filters,topics:toggle(filters.topics,topic.id)})}><span className="chip-check" aria-hidden="true">{on&&<CheckIcon size={12}/>}</span>{topicLabel(topic)}<span className="chip-count">{countFor(topic)}</span></button>;
      })}</div>
      <div className="filter-head"><h2>{s('Difficulty','난이도')}</h2></div>
      <div className="chips">{DIFFICULTIES.map(d=>{
        const on=filters.difficulties.includes(d),count=bank.filter(p=>filters.topics.includes(p.topic)&&p.difficulty===d).length;
        return <button key={d} type="button" className={`chip diff-chip diff-${d}${on?' on':''}`} aria-pressed={on} onClick={()=>onFilters({...filters,difficulties:toggle(filters.difficulties,d)})}><span className="chip-check" aria-hidden="true">{on&&<CheckIcon size={12}/>}</span>{difficultyLabel(d)}<span className="chip-count">{count}</span></button>;
      })}</div>
    </section>
  </div>;
}
