/* ============================================================
   module.js — Motor genérico de micro-módulo
   Lee window.MODULE_DATA y construye: intro, contenido, caso,
   examen (10 preguntas) y resultados con reporte SCORM 1.2.
   ============================================================ */
(function () {
  "use strict";
  var D = window.MODULE_DATA;
  if (!D) return;
  var PASS = 70;

  /* ---------- Iconos (Lucide, stroke 1.5) ---------- */
  var I = {
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
    cc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
    repeat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/></svg>'
  };
  var ALERT_ICON = { info: I.info, warn: I.warn, pos: I.cc, key: I.info };

  function el(html){ var t=document.createElement('template'); t.innerHTML=html.trim(); return t.content.firstChild; }
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  /* ---------- Estado examen ---------- */
  var examIdx = 0;
  var answers = new Array(D.exam.length).fill(null);

  /* ---------- Construir documento ---------- */
  var SECTIONS = ['intro','contenido','caso','examen','resultados'];
  var STEP_LABELS = ['Introducción','Contenido','Caso práctico','Examen','Resultados'];

  function build(){
    var root = document.getElementById('app');

    /* steps */
    var steps = '<nav class="steps">' + SECTIONS.map(function(s,i){
      return '<span class="step" data-step="'+s+'">'+(i+1)+'. '+STEP_LABELS[i]+'</span>';
    }).join('') + '</nav>';

    /* hero */
    var obj = D.objectives.map(function(o){ return '<li>'+I.check+'<span>'+esc(o)+'</span></li>'; }).join('');
    var hero =
      '<section class="section" id="sec-intro">'+
        '<div class="hero">'+
          '<div class="modnum">Módulo '+esc(D.num)+' · '+esc(D.block)+'</div>'+
          '<h1>'+D.title+'</h1>'+
          '<p class="lede">'+esc(D.description)+'</p>'+
          '<div class="obj"><h3>Al terminar este módulo podrás</h3><ul>'+obj+'</ul></div>'+
          '<div class="actions"><button class="btn btn-primary" data-go="contenido">Comenzar '+I.arrow+'</button></div>'+
        '</div>'+
      '</section>';

    /* contenido */
    var blocks = D.content.map(function(b){
      if(b.t==='subhead') return '<div class="subhead">'+esc(b.text)+'</div>';
      if(b.t==='stats') return '<div class="stats">'+b.items.map(function(s){
          return '<div class="stat"><div class="n tnum">'+esc(s.n)+'</div><div class="l">'+esc(s.l)+'</div></div>'; }).join('')+'</div>';
      if(b.t==='ex') { var exl = b.list ? '<ul>'+b.list.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>' : '';
        return '<div class="example"><span class="ex-tag">Ejemplo en obra</span>'+(b.title?'<h4>'+esc(b.title)+'</h4>':'')+(b.body?'<p>'+b.body+'</p>':'')+exl+'</div>'; }
      if(b.t==='fig') return '<figure class="figure"><div class="figscroll">'+b.svg+'</div>'+(b.caption?'<figcaption>'+esc(b.caption)+'</figcaption>':'')+'<span class="swipe-hint">Desliza para ver el diagrama completo &#8594;</span></figure>';
      if(b.t==='alert') return '<div class="alert '+b.k+'">'+(ALERT_ICON[b.k]||I.info)+
          (b.title?'<h4>'+esc(b.title)+'</h4>':'')+'<p>'+b.body+'</p></div>';
      // card
      var li = b.list ? '<ul>'+b.list.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>' : '';
      return '<div class="card '+(b.accent||'')+'"><h4>'+esc(b.title)+'</h4>'+(b.body?'<p>'+b.body+'</p>':'')+li+'</div>';
    }).join('');
    var contenido =
      '<section class="section" id="sec-contenido">'+
        '<div class="eyebrow">Contenido</div>'+
        '<h2 class="content-h">'+esc(D.contentTitle||D.titlePlain)+'</h2>'+
        (D.contentSub?'<p class="content-sub">'+esc(D.contentSub)+'</p>':'')+
        blocks+
        '<div class="actions"><button class="btn btn-ghost" data-go="intro">Atrás</button>'+
          '<button class="btn btn-primary" data-go="caso">Siguiente: caso práctico '+I.arrow+'</button></div>'+
      '</section>';

    /* caso */
    var copts = D.case.options.map(function(o,i){
      return '<button class="opt" data-i="'+i+'"><span class="mk">'+String.fromCharCode(65+i)+'</span><span>'+esc(o)+'</span></button>';
    }).join('');
    var caso =
      '<section class="section" id="sec-caso">'+
        '<div class="eyebrow">Caso práctico</div>'+
        '<div class="scenario"><div class="tag">Escenario</div><h3>'+esc(D.case.title)+'</h3>'+D.case.scenario+'</div>'+
        '<div class="q"><div class="qtext">'+esc(D.case.question)+'</div>'+
          '<div class="opts" id="case-opts">'+copts+'</div>'+
          '<div class="feedback" id="case-fb"></div></div>'+
        '<div class="actions"><button class="btn btn-ghost" data-go="contenido">Atrás</button>'+
          '<button class="btn btn-primary" id="case-next" data-go="examen" disabled>Ir al examen '+I.arrow+'</button></div>'+
      '</section>';

    /* examen */
    var examen =
      '<section class="section" id="sec-examen">'+
        '<div class="eyebrow">Examen</div>'+
        '<div class="exam-head"><h2 class="content-h" style="margin:0">Evalúa tu aprendizaje</h2>'+
          '<span class="count" id="exam-count"></span></div>'+
        '<div class="exam-bar"><i id="exam-bar"></i></div>'+
        '<div id="exam-body"></div>'+
        '<div class="actions">'+
          '<button class="btn btn-ghost" id="exam-prev">Anterior</button>'+
          '<button class="btn btn-primary" id="exam-next" disabled>Siguiente '+I.arrow+'</button></div>'+
      '</section>';

    /* resultados */
    var resultados =
      '<section class="section" id="sec-resultados">'+
        '<div class="eyebrow">Resultados</div>'+
        '<div class="result-top">'+
          '<div class="score-circle" id="score-circle"><div class="v"><b id="score-pct">0%</b><span>Calificación</span></div></div>'+
          '<div class="verdict" id="verdict"></div>'+
        '</div>'+
        '<div class="review"><h3>Revisión de respuestas</h3><div id="review"></div></div>'+
        '<div class="actions" id="result-actions"></div>'+
        '<div class="manual-close" id="manual-close">El curso ha sido completado. Puedes cerrar esta ventana manualmente.</div>'+
        '<div class="scorm-note" id="scorm-note">'+I.info+'<span></span></div>'+
      '</section>';

    root.innerHTML = steps + hero + contenido + caso + examen + resultados;
    wire();
    go('intro');
  }

  /* ---------- Navegación ---------- */
  function go(name){
    SECTIONS.forEach(function(s){
      document.getElementById('sec-'+s).classList.toggle('active', s===name);
    });
    var idx = SECTIONS.indexOf(name);
    document.querySelectorAll('.step').forEach(function(st,i){
      st.classList.toggle('active', i===idx);
      st.classList.toggle('done', i<idx);
    });
    document.getElementById('progress').style.width = ((idx)/(SECTIONS.length-1)*100)+'%';
    window.scrollTo({top:0, behavior:'smooth'});
    if(name==='examen') renderQuestion();
    if(name==='resultados') renderResults();
  }

  function wire(){
    document.querySelectorAll('[data-go]').forEach(function(b){
      b.addEventListener('click', function(){ go(b.getAttribute('data-go')); });
    });
    // caso
    document.querySelectorAll('#case-opts .opt').forEach(function(btn){
      btn.addEventListener('click', function(){ caseAnswer(parseInt(btn.getAttribute('data-i'),10)); });
    });
    document.getElementById('exam-prev').addEventListener('click', function(){ if(examIdx>0){examIdx--; renderQuestion();} });
    document.getElementById('exam-next').addEventListener('click', examNext);
  }

  /* ---------- Caso ---------- */
  function caseAnswer(i){
    var opts = document.querySelectorAll('#case-opts .opt');
    opts.forEach(function(o){ o.setAttribute('disabled','true'); });
    var correct = D.case.correct;
    opts[i].classList.add(i===correct?'correct':'wrong');
    if(i!==correct) opts[correct].classList.add('correct');
    var fb = document.getElementById('case-fb');
    fb.className = 'feedback show ' + (i===correct?'ok':'no');
    fb.innerHTML = '<strong>'+(i===correct?'Correcto':'Revisa esto')+'</strong>'+
                   (i===correct?D.case.feedbackOk:D.case.feedbackNo);
    document.getElementById('case-next').removeAttribute('disabled');
  }

  /* ---------- Examen ---------- */
  function renderQuestion(){
    var q = D.exam[examIdx];
    var body = document.getElementById('exam-body');
    document.getElementById('exam-count').textContent = 'Pregunta '+(examIdx+1)+' de '+D.exam.length;
    document.getElementById('exam-bar').style.width = ((examIdx)/(D.exam.length)*100)+'%';
    var type = q.type==='tf' ? 'Verdadero / Falso' : 'Opción múltiple';
    var options = q.type==='tf' ? ['Verdadero','Falso'] : q.options;
    var opts = options.map(function(o,i){
      var sel = answers[examIdx]===i ? ' sel' : '';
      return '<button class="opt'+sel+'" data-i="'+i+'"><span class="mk">'+
              (q.type==='tf'?(i===0?'V':'F'):String.fromCharCode(65+i))+'</span><span>'+esc(o)+'</span></button>';
    }).join('');
    body.innerHTML = '<span class="qtype">'+type+'</span>'+
      '<div class="q" style="border:none;padding:0"><div class="qtext">'+esc(q.q)+'</div>'+
      '<div class="opts">'+opts+'</div></div>';
    body.querySelectorAll('.opt').forEach(function(btn){
      btn.addEventListener('click', function(){
        answers[examIdx]=parseInt(btn.getAttribute('data-i'),10);
        body.querySelectorAll('.opt').forEach(function(o){o.classList.remove('sel');});
        btn.classList.add('sel');
        document.getElementById('exam-next').removeAttribute('disabled');
      });
    });
    document.getElementById('exam-prev').style.visibility = examIdx===0 ? 'hidden':'visible';
    var next = document.getElementById('exam-next');
    next.lastChild && (next.innerHTML = (examIdx===D.exam.length-1 ? 'Ver resultados ' : 'Siguiente ')+I.arrow);
    if(answers[examIdx]===null) next.setAttribute('disabled','true'); else next.removeAttribute('disabled');
  }
  function examNext(){
    if(answers[examIdx]===null) return;
    if(examIdx < D.exam.length-1){ examIdx++; renderQuestion(); }
    else { go('resultados'); }
  }

  /* ---------- Resultados + SCORM ---------- */
  function grade(){
    var correct=0;
    D.exam.forEach(function(q,i){ if(answers[i]===correctIndex(q)) correct++; });
    return Math.round(correct/D.exam.length*100);
  }
  function correctIndex(q){ return q.type==='tf' ? (q.correct?0:1) : q.correct; }

  function reportSCORM(pct, passed){
    if(!window.SCORM || !window.SCORM.initialized) return false;
    SCORM.setValue('cmi.core.score.raw', pct);
    SCORM.setValue('cmi.core.score.min', 0);
    SCORM.setValue('cmi.core.score.max', 100);
    SCORM.setValue('cmi.core.lesson_status', passed ? 'passed' : 'failed');
    SCORM.finish();
    return true;
  }

  function renderResults(){
    var pct = grade();
    var passed = pct >= PASS;
    var reported = reportSCORM(pct, passed);

    var circle = document.getElementById('score-circle');
    circle.style.setProperty('--p', pct);
    circle.style.setProperty('--ring', passed ? 'var(--pos)' : 'var(--escala-orange)');
    document.getElementById('score-pct').textContent = pct+'%';

    document.getElementById('verdict').innerHTML =
      '<span class="pill '+(passed?'pass':'fail')+'">'+(passed?I.cc:I.warn)+(passed?'Aprobado':'No aprobado')+'</span>'+
      '<h2>'+(passed?'Módulo superado':'Aún no llegas al mínimo')+'</h2>'+
      '<p>'+(passed
        ? 'Obtuviste '+pct+'% (mínimo '+PASS+'%). Puedes finalizar el módulo y registrar tu avance.'
        : 'Obtuviste '+pct+'% y el mínimo aprobatorio es '+PASS+'%. Revisa tus respuestas y repite el módulo.')+'</p>';

    // revisión
    var rev = document.getElementById('review');
    rev.innerHTML = D.exam.map(function(q,i){
      var ci = correctIndex(q);
      var ok = answers[i]===ci;
      var labels = q.type==='tf' ? ['Verdadero','Falso'] : q.options;
      var your = answers[i]==null ? '—' : labels[answers[i]];
      return '<div class="rev-item '+(ok?'ok':'no')+'">'+
        '<div class="rq">'+(ok?I.cc:I.x)+'<span>'+(i+1)+'. '+esc(q.q)+'</span></div>'+
        '<div class="ra"><span class="lab">Tu respuesta:</span> '+esc(your)+'</div>'+
        (ok?'':'<div class="ra"><span class="lab">Correcta:</span> '+esc(labels[ci])+'</div>')+
        '<div class="ex">'+q.explain+'</div></div>';
    }).join('');

    // acciones
    var act = document.getElementById('result-actions');
    if(passed){
      act.innerHTML = '<button class="btn btn-finish" id="btn-finish">Finalizar curso '+I.check+'</button>';
      document.getElementById('btn-finish').addEventListener('click', finishCourse);
    } else {
      act.innerHTML = '<button class="btn btn-primary" id="btn-repeat">'+I.repeat+' Repetir módulo</button>';
      document.getElementById('btn-repeat').addEventListener('click', repeatModule);
    }

    var note = document.querySelector('#scorm-note span');
    note.textContent = reported
      ? 'Tu calificación ('+pct+'%) se registró en la plataforma.'
      : 'Modo de vista previa: sin conexión a la plataforma no se registra calificación.';
  }

  function finishCourse(){
    if(window.SCORM && window.SCORM.initialized){
      SCORM.setValue('cmi.core.lesson_status','completed');
      SCORM.finish();   // LMSCommit
      SCORM.close();    // LMSFinish
    }
    var closed = false;
    try { window.top.close(); closed=true; } catch(e){}
    try { window.parent.close(); } catch(e){}
    try { window.close(); } catch(e){}
    setTimeout(function(){
      document.getElementById('manual-close').classList.add('show');
      var b=document.getElementById('btn-finish'); if(b){ b.disabled=true; b.style.opacity=.6; }
    }, 400);
  }

  function repeatModule(){
    examIdx = 0;
    answers = new Array(D.exam.length).fill(null);
    if(window.SCORM && window.SCORM.initialized){
      SCORM.setValue('cmi.core.lesson_status','incomplete');
      SCORM.finish();
    }
    go('examen');
  }

  document.addEventListener('DOMContentLoaded', build);
})();
