const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const E=require('../engine.js');
const context={window:{}};
for(const file of ['content.js','resources.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context);
const C=context.window.CONTENT,R=context.window.RESOURCES,catalogue={...C,exercises:R.exercises};
const localDate=d=>new Date(`${d}T12:00:00`);

test('Catalogue complet, réponses et associations valides',()=>{
  assert.equal(C.modules.length,22);assert.equal(C.questions.length,154);assert.equal(C.flashcards.length,44);
  const mids=new Set(C.modules.map(m=>m.id)),qids=new Set(C.questions.map(q=>q.id));assert.equal(mids.size,C.modules.length);assert.equal(qids.size,C.questions.length);
  for(const q of C.questions){assert.ok(mids.has(q.moduleId));assert.equal(q.options.length,4);assert.ok(q.correct>=0&&q.correct<4);assert.equal(new Set(q.options).size,4);assert.ok(q.explanation.length>30);}
  for(const m of C.modules){assert.ok(m.sections.length>=3);assert.ok(m.checklist.length>=3);for(const id of m.sourceIds)assert.ok(R.sources.some(s=>s.id===id),`Source inconnue : ${id}`);}
  for(const card of C.flashcards)assert.ok(mids.has(card.moduleId));
  for(const exercise of R.exercises)assert.ok(mids.has(exercise.moduleId));
});
test('Le routage respecte les programmes 2027 et exclut la didactique du bac3',()=>{
  const b3=C.modules.filter(m=>m.routes.includes('bac3')).map(m=>m.id),b5=C.modules.filter(m=>m.routes.includes('bac5')).map(m=>m.id);
  assert.ok(b3.includes('gatsby-narration'));assert.ok(b3.includes('twenties-society'));assert.ok(!b3.includes('didactics'));assert.ok(!b3.includes('raep'));assert.ok(b5.includes('creer-recreer'));assert.ok(!b5.includes('raep'));
});
test('Une répétition immédiate ne produit pas une consolidation',()=>{
  const s=E.fresh();E.recordAnswer(s,'q',true,localDate('2026-11-28'));E.recordAnswer(s,'q',true,localDate('2026-11-28'));
  assert.equal(E.mastered(s.qStats.q),false);assert.equal(s.qStats.q.streak,1);assert.equal(s.qStats.q.due,'2026-11-29');
  E.recordAnswer(s,'q',true,localDate('2026-11-29'));assert.equal(E.mastered(s.qStats.q),true);assert.equal(s.qStats.q.due,'2026-12-02');
});
test('Une erreur remet à zéro la consolidation, sans perdre l’historique',()=>{
  const s=E.fresh();for(const d of ['2026-11-27','2026-11-28'])E.recordAnswer(s,'q',true,localDate(d));E.recordAnswer(s,'q',false,localDate('2026-11-28'));
  assert.equal(E.mastered(s.qStats.q),false);assert.equal(s.qStats.q.attempts,3);assert.equal(s.qStats.q.correct,2);assert.equal(s.qStats.q.streak,0);
  E.recordAnswer(s,'q',true,localDate('2026-11-28'));assert.equal(E.mastered(s.qStats.q),false);
});
test('Sélection sans doublons, filtres et cas vide',()=>{
  const qs=C.questions,s=E.fresh();const selected=E.selectQuestions(qs,s,{count:30});assert.equal(selected.length,30);assert.equal(new Set(selected.map(q=>q.id)).size,30);
  assert.equal(E.selectQuestions(qs,s,{mode:'errors'}).length,0);E.recordAnswer(s,qs[0].id,false);assert.equal(E.selectQuestions(qs,s,{mode:'errors'})[0].id,qs[0].id);
  assert.ok(E.selectQuestions(qs,s,{moduleId:qs[0].moduleId,count:30}).every(q=>q.moduleId===qs[0].moduleId));
});
test('Résumé limité aux objectifs et questions du parcours',()=>{
  const s=E.fresh(),mods=C.modules.filter(m=>m.routes.includes('bac3')),qs=C.questions.filter(q=>mods.some(m=>m.id===q.moduleId));s.checks[mods[0].id+':0']=true;s.checks['raep:0']=true;E.recordAnswer(s,qs[0].id,true);
  const sum=E.summary(mods,qs,s);assert.equal(sum.checked,1);assert.equal(sum.attempted,1);assert.equal(sum.success,100);assert.equal(sum.mastered,0);
});
test('Export puis import conserve les notes, objectifs et réponses',()=>{
  const s=E.fresh();s.route='bac5';s.configured=true;s.notes.journal='Une réflexion <script> sans exécution';s.drafts[R.exercises[0].id]='My draft';s.checks[C.modules[0].id+':0']=true;E.recordAnswer(s,C.questions[0].id,false);
  const restored=E.validateState(JSON.parse(JSON.stringify(s)),catalogue);assert.equal(restored.notes.journal,s.notes.journal);assert.equal(restored.drafts[R.exercises[0].id],'My draft');assert.equal(restored.qStats[C.questions[0].id].lastCorrect,false);assert.equal(restored.route,'bac5');
});
test('Import invalide rejeté et propriétés étrangères ignorées',()=>{
  assert.throws(()=>E.validateState({schema:99},catalogue));const s=E.fresh();s.qStats[C.questions[0].id]={attempts:-2};assert.throws(()=>E.validateState(s,catalogue));
  const safe=E.fresh();safe.notes.unknown='foreign';safe.checks.unknown=true;safe.qStats.unknown={};const out=E.validateState(safe,catalogue);assert.equal(out.notes.unknown,undefined);assert.equal(out.checks.unknown,undefined);assert.equal(out.qStats.unknown,undefined);
});
test('Une séance peut être reprise après rechargement',()=>{
  const s=E.fresh(),q=C.questions[0];s.activeQuiz={ids:[q.id,C.questions[1].id],answers:[{id:q.id,choice:q.correct,correct:true}],index:0,mode:'learn',startedAt:Date.now(),route:'bac3'};
  const restored=E.validateState(JSON.parse(JSON.stringify(s)),catalogue);assert.equal(restored.activeQuiz.answers.length,1);assert.equal(restored.activeQuiz.index,0);assert.equal(restored.activeQuiz.ids[1],C.questions[1].id);
});
test('Une sauvegarde ne peut attribuer une réponse correcte à un mauvais choix',()=>{
  const s=E.fresh(),q=C.questions[0];s.activeQuiz={ids:[q.id],answers:[{id:q.id,choice:(q.correct+1)%4,correct:true}],index:0,mode:'learn',startedAt:Date.now(),route:'bac3'};assert.equal(E.validateState(s,catalogue).activeQuiz,null);
});
test('Les échéances passent correctement les limites calendaires',()=>{
  assert.equal(E.addDays('2026-12-31',1),'2027-01-01');assert.equal(E.addDays('2028-02-28',1),'2028-02-29');
});
