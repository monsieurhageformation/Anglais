(function (root) {
  'use strict';
  const KEY = 'jeni-english-atelier-v1';
  const ROUTES = ['bac3', 'bac5', 'interne'];
  const day = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const validDay = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x));
  function addDays(value, n) { const date = new Date(`${value}T12:00:00Z`); date.setUTCDate(date.getUTCDate() + n); return date.toISOString().slice(0,10); }
  function fresh() { return {schema:1,route:'bac3',configured:false,checks:{},qStats:{},cards:{},notes:{},drafts:{},exercises:{},sessions:[],activeQuiz:null}; }
  function recordAnswer(state, id, correct, date = new Date()) {
    const today=day(date), previous=state.qStats[id] || {attempts:0,correct:0,streak:0,successDays:[]};
    const days=correct ? [...new Set([...(previous.successDays||[]),today])].slice(-40) : [];
    const streak=correct ? (previous.lastCorrect && previous.lastDay===today ? previous.streak : previous.streak+1) : 0;
    state.qStats[id]={attempts:previous.attempts+1,correct:previous.correct+Number(correct),lastCorrect:correct,streak,successDays:days,lastDay:today,due:addDays(today,correct?[1,3,7,14,30][Math.min(Math.max(streak-1,0),4)]:1)};
    return state.qStats[id];
  }
  function mastered(q) { return Boolean(q && q.lastCorrect && q.streak >= 2 && q.successDays.length >= 2); }
  function shuffled(array, random = Math.random) { const a=[...array]; for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; }
  function selectQuestions(questions,state,{moduleId='all',count=10,mode='mix',date=new Date()}={}) {
    let pool=questions.filter(q=>moduleId==='all'||q.moduleId===moduleId); const today=day(date);
    if(mode==='errors') pool=pool.filter(q=>state.qStats[q.id] && !state.qStats[q.id].lastCorrect);
    if(mode==='due') pool=pool.filter(q=>state.qStats[q.id] && state.qStats[q.id].due<=today);
    pool=shuffled(pool);
    if(mode==='mix') pool.sort((a,b)=>priority(b)-priority(a));
    function priority(q){const s=state.qStats[q.id]; return !s?2:!s.lastCorrect?4:s.due<=today?3:1;}
    return pool.slice(0,Math.max(1,Math.min(count,100)));
  }
  function summary(modules,questions,state) {
    const total=modules.reduce((n,m)=>n+m.checklist.length,0);
    const checked=modules.reduce((n,m)=>n+m.checklist.filter((_,i)=>state.checks[`${m.id}:${i}`]).length,0);
    const attempted=questions.filter(q=>state.qStats[q.id]);
    const correct=attempted.filter(q=>state.qStats[q.id].lastCorrect).length;
    return {total,checked,percent:total?Math.round(100*checked/total):0,attempted:attempted.length,success:attempted.length?Math.round(100*correct/attempted.length):0,mastered:questions.filter(q=>mastered(state.qStats[q.id])).length,due:questions.filter(q=>state.qStats[q.id]?.due<=day()).length};
  }
  function validateState(input, catalogue) {
    if(!input || typeof input!=='object' || input.schema!==1) throw new Error('Format de sauvegarde incompatible.');
    const out=fresh(), mids=new Set(catalogue.modules.map(m=>m.id)), qids=new Set(catalogue.questions.map(q=>q.id)), cids=new Set(catalogue.flashcards.map(c=>c.id)), eids=new Set(catalogue.exercises.map(e=>e.id));
    if(!ROUTES.includes(input.route)) throw new Error('Parcours inconnu.');
    out.route=input.route;out.configured=Boolean(input.configured);
    const object=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
    for(const m of catalogue.modules) for(let i=0;i<m.checklist.length;i++){const k=`${m.id}:${i}`;if(object(input.checks)[k]===true)out.checks[k]=true;}
    for(const [id,s]of Object.entries(object(input.qStats))){if(!qids.has(id))continue;if(!s||!Number.isSafeInteger(s.attempts)||s.attempts<1||s.attempts>1e7||!Number.isSafeInteger(s.correct)||s.correct<0||s.correct>s.attempts||typeof s.lastCorrect!=='boolean'||!Number.isSafeInteger(s.streak)||s.streak<0||s.streak>s.attempts||!validDay(s.lastDay)||!validDay(s.due)||!Array.isArray(s.successDays)||s.successDays.some(d=>!validDay(d)))throw new Error('Statistiques de QCM invalides.');out.qStats[id]={attempts:s.attempts,correct:s.correct,lastCorrect:s.lastCorrect,streak:s.streak,lastDay:s.lastDay,due:s.due,successDays:[...new Set(s.successDays)].slice(-40)};}
    for(const[id,c]of Object.entries(object(input.cards)))if(cids.has(id)&&c&&validDay(c.due))out.cards[id]={due:c.due,known:c.known===true};
    for(const[id,text]of Object.entries(object(input.notes)))if((mids.has(id)||id==='journal')&&typeof text==='string')out.notes[id]=text.slice(0,30000);
    for(const[id,text]of Object.entries(object(input.drafts)))if(eids.has(id)&&typeof text==='string')out.drafts[id]=text.slice(0,60000);
    for(const[id,e]of Object.entries(object(input.exercises)))if(eids.has(id)&&e&&Array.isArray(e.criteria)&&e.criteria.length<=8&&e.criteria.every(v=>typeof v==='boolean'))out.exercises[id]={criteria:e.criteria,completed:e.completed===true,updatedAt:validDay(e.updatedAt)?e.updatedAt:day()};
    if(!Array.isArray(input.sessions))throw new Error('Historique invalide.');
    out.sessions=input.sessions.slice(-500).filter(s=>s&&typeof s.label==='string'&&validDay(s.date)&&typeof s.id==='string'&&['quiz','exercise','cards','reading'].includes(s.type)&&Number.isFinite(s.correct)&&Number.isFinite(s.total)&&s.correct>=0&&s.total>=s.correct&&s.total<=200).map(s=>({id:s.id.slice(0,100),label:s.label.slice(0,150),date:s.date,type:s.type,correct:s.correct,total:s.total,route:ROUTES.includes(s.route)?s.route:'bac3'}));
    const a=input.activeQuiz;
    if(a&&Array.isArray(a.ids)&&a.ids.length>0&&a.ids.length<=100&&new Set(a.ids).size===a.ids.length&&a.ids.every(id=>qids.has(id))&&Array.isArray(a.answers)&&a.answers.length<=a.ids.length&&a.answers.every((v,i)=>v&&v.id===a.ids[i]&&Number.isInteger(v.choice)&&v.choice>=0&&v.choice<4&&typeof v.correct==='boolean'&&v.correct===(catalogue.questions.find(q=>q.id===v.id).correct===v.choice))&&Number.isInteger(a.index)&&a.index>=0&&a.index<a.ids.length&&typeof a.startedAt==='number'&&Number.isFinite(a.startedAt)&&a.startedAt>0&&a.startedAt<=Date.now()+60000&&ROUTES.includes(a.route)&&a.index<=a.answers.length&&a.answers.length<=a.index+1)out.activeQuiz={ids:a.ids,answers:a.answers,index:a.index,mode:a.mode==='exam'?'exam':'learn',startedAt:a.startedAt,route:a.route};
    return out;
  }
  const api={KEY,ROUTES,day,addDays,fresh,recordAnswer,mastered,shuffled,selectQuestions,summary,validateState};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Engine=api;
})(typeof window!=='undefined'?window:globalThis);
