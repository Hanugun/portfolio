import exportedBank from '../codehelper-bank.json';
import { eligibleProblems, pickProblem, type StudyFilters, type StudyProblem } from '../codehelper-picker';
import { DIFFICULTIES, TOPICS } from './lib/topics';

// ONLY the approved public bank. No API connection, attempts, scores, solutions,
// hidden tests, history, or account state are imported from the local app.
export const bank:StudyProblem[]=exportedBank.problems;
export const drafts=new Map<string,string>();
export const drawn:StudyProblem[]=[];
const excluded=new Set<string>();
export const topicRows=TOPICS.map(topic=>({...topic,counts:Object.fromEntries(DIFFICULTIES.map(d=>[d,bank.filter(p=>p.topic===topic.id&&p.difficulty===d).length])) as Record<string,number>}));
export function draw(filters:StudyFilters){
  const problem=pickProblem(bank,filters,excluded);
  if(problem){excluded.add(problem.id);drawn.push(problem);}
  return problem;
}
export const remaining=(filters:StudyFilters)=>eligibleProblems(bank,filters,excluded).length;
export function resetPool(){excluded.clear();}
export const ko=new URLSearchParams(location.search).get('lang')==='ko';
export const s=(en:string,kr:string)=>ko?kr:en;
export const topicLabels:Record<string,string>={
  'arrays-hashing':'배열·해시','two-pointers':'투 포인터','sliding-window':'슬라이딩 윈도','stack':'스택',
  'binary-search':'이진 탐색','linked-list':'연결 리스트','trees':'트리','tries':'트라이','heap':'힙',
  'backtracking':'백트래킹','graphs':'그래프','dynamic-programming':'동적 계획법','greedy':'그리디',
  'intervals':'구간','math':'수학·기하','bit-manipulation':'비트 연산',
};
export const topicLabel=(topic:typeof TOPICS[number])=>ko?topicLabels[topic.id]:topic.name;
export const difficultyLabel=(d:string)=>({easy:s('Easy','쉬움'),medium:s('Medium','보통'),hard:s('Hard','어려움')})[d]??d;
