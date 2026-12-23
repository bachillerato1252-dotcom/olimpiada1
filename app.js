'use strict';
// Seasonal decoration: December 23, 2026 through January 11, 2027 (Moscow time).
const HOLIDAY_START=Date.parse('2026-12-22T21:00:00Z');
const HOLIDAY_END=Date.parse('2027-01-11T21:00:00Z');
function holidayActive(now=Date.now()){return now>=HOLIDAY_START&&now<HOLIDAY_END}
function updateHoliday(){document.documentElement.classList.toggle('holiday',holidayActive())}
updateHoliday();
if(holidayActive()){
  const holidayTimer=setInterval(()=>{updateHoliday();if(!holidayActive())clearInterval(holidayTimer)},60000);
}

const KEY='olimpiada-niebla-v1';
const icons={audio:'♫',gramatica:'Aa',cultura:'◈',lectura:'▤',escritura:'✎'};
const allQuestions=sections.flatMap(s=>s.questions);
const total=allQuestions.length;
const fresh=()=>({answers:{},essay:'',checklist:[]});
function load(){try{const p=JSON.parse(localStorage.getItem(KEY));return p&&typeof p.answers==='object'&&p.answers!==null?{...fresh(),...p}:fresh()}catch{return fresh()}}
let state=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
function result(q){return state.answers[q[0]]||{wrong:0,correct:false,selected:null}}
function solved(s){return s.questions.filter(q=>result(q).correct).length}
function correctOnFirst(s){return s.questions.filter(q=>result(q).correct&&result(q).wrong===0).length}
function countSolved(){return sections.reduce((n,s)=>n+solved(s),0)}
function countFirst(){return sections.reduce((n,s)=>n+correctOnFirst(s),0)}
function isCorrect(q,selected){return [].concat(q[3]).includes(selected)}
function evaluate(q,selected,previous){
 if(previous.correct||selected===null||selected===undefined)return previous;
 const correct=isCorrect(q,selected);
 return {selected,correct,wrong:previous.wrong+(correct?0:1)};
}
function percent(a,b){return b?Math.round(a/b*100):0}
const $=sel=>document.querySelector(sel);
function elem(tag,cls,content){const e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])}
function track(a,b){return '<div class="module-progress" role="progressbar" aria-label="Preguntas resueltas" aria-valuenow="'+a+'" aria-valuemax="'+b+'" aria-valuemin="0"><div style="width:'+percent(a,b)+'%"></div></div>'}
function route(){const hash=location.hash.substring(1);return ['inicio','escritura',...sections.map(s=>s.id)].includes(hash)?hash:'inicio'}
function updateNav(){
 const current=route();
 $('#global-score').textContent=countSolved()+' / '+total;
 $('#global-bar').style.width=percent(countSolved(),total)+'%';
 const nav=[{id:'inicio',short:'Inicio'},...sections,{id:'escritura',short:'Escritura'}];
 $('#nav').innerHTML=nav.map(s=>'<a class="nav-link" href="#'+s.id+'" '+(current===s.id?'aria-current="page"':'')+'><span>'+s.short+'</span>'+(s.questions?'<span class="nav-count">'+solved(s)+'/'+s.questions.length+'</span>':'')+'</a>').join('');
}
function home(){
 const next=sections.find(s=>solved(s)<s.questions.length);
 const target=next?next.id:'escritura';
 const score=countSolved();
 $('#main').innerHTML='<section class="hero"><div><div class="eyebrow">Etapa regional · B2</div><h1>Niebla</h1><p>Miguel de Unamuno · Capítulo XXXI</p><p class="hero-info">Entrena la comprensión, la gramática y la cultura. Corrige a tu ritmo y recibe una pista después del tercer intento incorrecto.</p><a class="primary" href="#'+target+'">'+(score===0?'Empezar práctica':next?'Continuar práctica':'Practicar escritura')+' →</a></div><div class="hero-tally"><strong>'+score+'</strong><span>de 55 resueltas</span></div></section><h2 class="section-title">Tus ejercicios</h2><div class="cards">'+sections.map(s=>'<a class="module-card" href="#'+s.id+'"><div class="module-top"><span class="module-icon" aria-hidden="true">'+icons[s.id]+'</span><span class="module-count">'+s.questions.length+' preguntas</span></div><h3>'+s.title+'</h3><p>'+s.desc+'</p>'+track(solved(s),s.questions.length)+'<div class="module-bottom"><span>'+solved(s)+' / '+s.questions.length+' resueltas</span><span>'+(solved(s)===s.questions.length?'Revisar':'Abrir')+' →</span></div></a>').join('')+'<a class="module-card writing-card" href="#escritura"><div class="module-top"><span class="module-icon" aria-hidden="true">✎</span><span class="module-count">180–200 palabras</span></div><h3>Escritura creativa</h3><p>Redacta una carta de Augusto a su autor. Actividad independiente, sin corrección automática.</p><div class="module-bottom"><span>'+(state.essay.trim()?'Continuar borrador':'Abrir ejercicio')+'</span><span>→</span></div></a></div><section class="result-summary"><h2>Tu resultado</h2><div class="result-row"><span>Preguntas resueltas</span><strong>'+score+' / 55</strong></div><div class="result-row"><span>Aciertos al primer intento</span><strong>'+countFirst()+' / 55</strong></div><div class="result-row"><span>Pendientes</span><strong>'+(total-score)+'</strong></div></section>';
}
const clozeText=[
'Elena Robles llevaba tres meses (10) ___ en su última novela cuando, una tarde de invierno, alguien llamó a la puerta. (11) ___ abrir, se encontró con un hombre pálido que le resultaba extrañamente familiar.',
'—Perdone que (12) ___ sin avisar —dijo él—, pero necesito hablar con usted.',
'Ella lo invitó a pasar, aunque no tenía la menor idea de quién (13) ___. El desconocido se sentó y, sin (14) ___ rodeos, le explicó que se llamaba Tomás y que sabía que ella pensaba (15) ___ morir en el último capítulo.',
'La escritora se quedó (16) ___ piedra. Nadie (17) ___ leído todavía aquellas páginas.',
'—Si usted (18) ___ lo que es tener tanto miedo, no me haría esto —continuó Tomás.',
'—No es nada personal. La historia lo (19) ___.',
'—¿La historia? ¡Pero si es usted (20) ___ la escribe!',
'Elena intentó hacerle (21) ___ que un personaje no puede pedir nada, (22) ___ cuanto más hablaba, menos segura estaba. Al fin y al cabo, Tomás (23) ___ convertido en alguien con voz propia. Él le rogó que le (24) ___ una segunda oportunidad y le prometió que, (25) ___ sobrevivir, no volvería a quejarse de su destino.',
'Cuando el hombre se marchó, ella permaneció un buen rato (26) ___ la pantalla. No (27) ___ dejar de pensar en sus palabras. ¿Y si también a ella alguien (28) ___ estuviera escribiendo? Aquella noche borró el final y, (29) ___ primera vez en muchos años, se acostó sin saber cómo terminaría su libro.'
];
function questionCard(q){
 const [id,prompt,options]=q;
 const card=elem('section','q-card');card.id='q-'+id;
 const title=elem('h3','q-title');title.id='title-'+id;
 title.append(elem('span','q-number',id),elem('span','',prompt));card.append(title);
 const opts=elem('div','options');opts.setAttribute('role','radiogroup');opts.setAttribute('aria-labelledby',title.id);
 options.forEach((op,i)=>{
  const label=elem('label','option');const radio=elem('input');radio.type='radio';radio.name='question-'+id;radio.value=String(i);
  label.append(radio,elem('span','',(options.length===2?'':String.fromCharCode(97+i)+') ')+op));opts.append(label);
 });
 card.append(opts);
 const actions=elem('div','q-actions'),check=elem('button','primary check','Comprobar'),feedback=elem('span','feedback');
 check.type='button';feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');actions.append(check,feedback);card.append(actions);
 const hint=elem('div','hint');hint.hidden=true;hint.append(elem('strong','','Pista: '),document.createTextNode(q[4]));card.append(hint);
 const radios=[...opts.querySelectorAll('input')],labels=[...opts.children];
 let selected=result(q).selected;
 function render(){
  const p=result(q);card.classList.toggle('done',p.correct);
  radios.forEach((r,i)=>{
   r.checked=selected===i;r.disabled=p.correct;
   labels[i].classList.toggle('correct',p.correct&&p.selected===i);
   labels[i].classList.toggle('incorrect',!p.correct&&p.wrong>0&&p.selected===i&&selected===i);
  });
  check.disabled=p.correct||selected===null;check.textContent=p.correct?'Resuelto':p.wrong?'Volver a comprobar':'Comprobar';
  feedback.textContent=p.correct?'¡Correcto!':p.wrong?'Aún no. Inténtalo otra vez. · Errores: '+p.wrong:'';
  feedback.className='feedback '+(p.correct?'good':p.wrong?'bad':'');
  hint.hidden=p.wrong<3||p.correct;
 }
 radios.forEach((r,i)=>r.addEventListener('change',()=>{selected=i;check.disabled=false;labels.forEach(l=>l.classList.remove('incorrect'))}));
 check.addEventListener('click',()=>{
  const previous=result(q);
  if(selected===null||previous.correct)return;
  state.answers[id]=evaluate(q,selected,previous);
  save();render();updateNav();updateSectionProgress();
 });
 render();return card;
}
function updateSectionProgress(){
 const s=sections.find(x=>x.id===route());
 if(!s)return;
 $('#section-score').textContent=solved(s)+' / '+s.questions.length+' resueltas';
 $('#section-track').innerHTML=track(solved(s),s.questions.length);
 const message=$('#section-complete');if(message)message.hidden=solved(s)!==s.questions.length;
}
const readingPassages = [
  {
    label: 'Fragmento I · Adaptación del capítulo XXXI',
    paragraphs: [
      'Augusto visita a don Miguel para consultarle una decisión personal. El escritor le hace ver que conoce incluso los detalles más íntimos de su vida. Augusto se queda sorprendido ante aquellas palabras.',
      '—Sí —le dije—, tú —y recalqué este tú con un tono autoritario—, vienes a consultarme.',
      'El pobre hombre temblaba como un azogado. No entendía cómo podía el escritor saber tanto sobre él. Para comprender su situación, es menester distinguir entre la realidad y la ficción.',
      'El narrador le revela entonces su secreto: Augusto no existe más que como ente de ficción, pues es un personaje de novela, o de nivola, creado por la imaginación del escritor.'
    ]
  },
  {
    label: 'Fragmento II · Capítulo XXXI',
    paragraphs: [
      '—Mire usted bien, don Miguel... no sea que esté usted equivocado y que ocurra precisamente todo lo contrario de lo que usted se cree y me dice.',
      '—Y ¿qué es lo contrario? —le pregunté alarmado de verle recobrar vida propia.',
      '—No sea, mi querido don Miguel —añadió—, que sea usted y no yo el ente de ficción, el que no existe en realidad, ni vivo, ni muerto... No sea que usted no pase de ser un pretexto para que mi historia llegue al mundo...',
      '—¡Eso me faltaba! —exclamé algo molesto.',
      '—No se exalte usted así, señor de Unamuno —me replicó—, tenga calma. Usted ha manifestado dudas sobre mi existencia...',
      '—Dudas no —le interrumpí—; certeza absoluta de que tú no existes fuera de mi producción novelesca.'
    ]
  }
];
function readingPassage(index){
  const passage=readingPassages[index];
  const article=elem('article','q-card reading-passage');
  article.id='texto-'+(index+1);
  article.setAttribute('aria-label',passage.label);
  article.style.borderLeft='5px solid #608747';
  const heading=elem('h3','subhead',passage.label);
  heading.style.margin='0 0 15px';
  article.append(heading);
  passage.paragraphs.forEach(text=>{
    const p=elem('p','',text);
    p.style.lineHeight='1.8';
    p.style.margin='0 0 12px';
    article.append(p);
  });
  return article;
}
function sectionPage(s){
 const idx=sections.indexOf(s),prev=idx===0?'inicio':sections[idx-1].id,next=idx===sections.length-1?'escritura':sections[idx+1].id;
 const audio=s.kind==='audio'?'<div class="player"><strong>Audio · Opiniones de lectores (2:18)</strong><audio controls preload="metadata" src="audio.mp3?v=4">Tu navegador no admite audio.</audio><p>Escucha la grabación. Puedes usar pausa y retroceder.</p></div>':'';
 const cloze=s.kind==='grammar'?'<details class="cloze" open><summary>Relato con huecos (10–29)</summary>'+clozeText.map(p=>'<p>'+escapeHTML(p).replace(/\((\d+)\) ___/g,'<span class="blank">($1) ___</span>')+'</p>').join('')+'</details>':'';
 $('#main').innerHTML='<header class="page-head"><div class="breadcrumb"><a href="#inicio">Inicio</a> / '+s.short+'</div><h1>'+s.title+'</h1><p>'+s.desc+'</p><div class="section-progress"><span id="section-score"></span><div id="section-track" style="flex:1"></div></div></header>'+audio+cloze+'<p class="instruction">Marca una respuesta y pulsa <strong>Comprobar</strong>. Después de tres respuestas incorrectas en una misma pregunta, aparece una pista. Puedes seguir practicando.</p><div id="questions"></div><p class="instruction" id="section-complete" hidden>✓ Has completado esta sección.</p><div class="pager"><a class="secondary" href="#'+prev+'">← '+(idx===0?'Inicio':sections[idx-1].short)+'</a><a class="primary" href="#'+next+'">'+(idx===sections.length-1?'Escritura':sections[idx+1].short)+' →</a></div>';
 const wrap=$('#questions');
 s.questions.forEach((q,i)=>{
  if(s.kind==='audio'&&(i===0||i===7))wrap.append(elem('h2','subhead',i===0?'Parte 1 · Verdadero o falso':'Parte 2 · Elige una opción'));
  if(s.kind==='reading'&&(i===0||i===5)){
    wrap.append(elem('h2','subhead',i===0?'Texto I · Elige una opción':'Texto II · Verdadero o falso'),readingPassage(i===0?0:1));
  }
  wrap.append(questionCard(q))
 });
 updateSectionProgress();
}
const checklist=['He incluido un saludo y una despedida.','He presentado al menos dos argumentos para cambiar el final.','He mencionado un ejemplo del capítulo XXXI.','He usado una oración condicional (Si usted me dejara…).','He incluido al menos dos formas de subjuntivo.'];
function wordCount(v){return (v.match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)||[]).length}
function writing(){
 $('#main').innerHTML='<header class="page-head"><div class="breadcrumb"><a href="#inicio">Inicio</a> / Escritura</div><h1>Escritura creativa</h1><p>Tarea 7 · Carta de Augusto a don Miguel · 180–200 palabras</p></header><section class="writing"><h2>La carta</h2><p>Al volver a casa, Augusto escribe una carta a su autor para intentar cambiar el final por última vez. Escribe esa carta (180–200 palabras). Incluye un saludo y una despedida, al menos dos argumentos a favor de cambiar el destino del personaje, un ejemplo del capítulo XXXI, una oración condicional (Si usted me dejara…) y dos formas de subjuntivo.</p><label for="essay"><strong>Tu texto</strong></label><textarea id="essay" placeholder="Estimado don Miguel…"></textarea><div class="wordbar"><strong id="word-count">0 palabras</strong><span>Objetivo: 180–200 palabras</span></div><h2>Revisión personal</h2><div id="writing-checks"></div><details class="cloze"><summary>Criterios de evaluación (10 puntos)</summary><p>Cumplimiento de la tarea: 4 puntos. Coherencia y argumentación: 2 puntos. Léxico y gramática: 4 puntos.</p></details><div class="q-actions"><button class="primary" id="download" type="button">Descargar texto (.txt)</button><span class="saved-note">Borrador guardado en este navegador. Revisión por el profesor; no cuenta en los 55 puntos.</span></div></section><div class="pager"><a class="secondary" href="#lectura">← Lectura</a><a class="primary" href="#inicio">Ver progreso →</a></div>';
 const essay=$('#essay');essay.value=state.essay;
 function count(){const n=wordCount(essay.value);$('#word-count').textContent=n+' '+(n===1?'palabra':'palabras');$('#word-count').classList.toggle('in-range',n>=180&&n<=200)}
 essay.addEventListener('input',()=>{state.essay=essay.value;save();count()});count();
 checklist.forEach((label,i)=>{
   const el=elem('label','writing-check'),input=elem('input');input.type='checkbox';input.checked=state.checklist.includes(i);
   input.addEventListener('change',()=>{state.checklist=input.checked?[...new Set([...state.checklist,i])]:state.checklist.filter(x=>x!==i);save()});
   el.append(input,elem('span','',label));$('#writing-checks').append(el);
 });
 $('#download').addEventListener('click',()=>{const blob=new Blob([essay.value],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=elem('a');a.href=url;a.download='Carta_de_Augusto.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
}
function renderPage(){
 updateNav();const id=route();const s=sections.find(s=>s.id===id);
 if(s)sectionPage(s);else if(id==='escritura')writing();else home();
 window.scrollTo({top:0,behavior:'instant'});
}
$('#reset').addEventListener('click',()=>{if(confirm('¿Quieres borrar todas las respuestas, intentos y el borrador de escritura de este navegador?')){state=fresh();save();renderPage()}});
window.addEventListener('hashchange',()=>{renderPage();$('#main').focus({preventScroll:true})});
renderPage();
