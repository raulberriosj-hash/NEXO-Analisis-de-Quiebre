/* ==========================================================================
   NEXO AI · Cierre Cliente — interfaz
   Navegación por hash (#/auditor, #/copiloto, #/continuidad,
   #/proyecto/CHI-02481/auditoria). Lee los datos de js/data.js.
   Índice:
     1. Utilidades           5. Vista de proyecto
     2. Estado y navegación  6. Copiloto JP y escalamiento
     3. Piezas comunes       7. Continuidad
     4. Auditor AI           8. Panel lateral, IA, eventos e inicio
   ========================================================================== */
(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Utilidades
     ------------------------------------------------------------------------ */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (id, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
  const P = Object.fromEntries(PROYECTOS.map(p => [p.id, p]));
  const store = {
    get(k, d) { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } },
  };

  function toast(texto, icono = 'i-circle-check') {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `${ic(icono)}<span>${esc(texto)}</span>`;
    $('#toasts').append(t);
    setTimeout(() => t.classList.add('toast--sale'), 2900);
    setTimeout(() => t.remove(), 3200);
  }

  async function copiar(texto, aviso) {
    try { await navigator.clipboard.writeText(texto); }
    catch (e) {
      const ta = document.createElement('textarea');
      ta.value = texto; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    toast(aviso);
  }

  /* ------------------------------------------------------------------------
     2. Estado y navegación
     ------------------------------------------------------------------------ */
  const state = {
    pe: { cat: 'todos', sit: 'todos' },
    rol: store.get('nexoai-rol', 'jp') === 'supervisor' ? 'supervisor' : 'jp',
    origen: null,                                  // vista desde la que se abrió un proyecto
    auditor: { filtro: 'todos', jp: '', q: '' },
    cont: { flujo: 'todos', jp: '' },
    chats: { copiloto: [], equipo: [] },           // preguntas ya respondidas, por pantalla
    borradores: {},                                // correos editados, por proyecto
    quiebres: {},                                  // quiebres en GIT editados, por proyecto
    chatOculto: store.get('nexoai-chat-oculto', '0') === '1', // panel del copiloto escondido
    chatAmplio: false,                             // copiloto a todo el ancho
  };
  /* Por ahora las tres pantallas se ven con ambos perfiles. Para volver a
     limitarlas, ajustar `roles` aquí y `data-roles` en el sidebar (index.html). */
  const VISTAS = {
    copiloto:    { titulo: 'Copiloto JP',  roles: ['jp', 'supervisor'] },
    equipo:      { titulo: 'Copiloto Supervisor', roles: ['jp', 'supervisor'] },
    auditor:     { titulo: 'Auditor AI',   roles: ['jp', 'supervisor'] },
    continuidad: { titulo: 'Continuidad',  roles: ['jp', 'supervisor'] },
  };
  const inicio = () => PERFILES[state.rol].inicio;

  function ruta() {
    const partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    return { vista: partes[0] || '', id: partes[1], tab: partes[2], sub: partes[3] };
  }
  const ir = h => { if (location.hash === h) render(); else location.hash = h; };

  /* Esqueletos de carga: imitan la estructura de cada pantalla mientras "llegan" los datos */
  const reducido = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sk = (w, h = '12px', cls = '') => `<span class="sk ${cls}" style="width:${w};height:${h}"></span>`;
  const skLineas = (n, anchos = ['92%', '78%', '64%']) => Array.from({ length: n }, (_, i) => sk(anchos[i % anchos.length])).join('');
  const skKpis = n => `<div class="kpis" style="--n:${n}">${Array.from({ length: n }, () => `<div class="kpi sk-kpi">${sk('28px', '28px', 'sk--r')}${sk('55%')}${sk('40%', '22px')}</div>`).join('')}</div>`;
  const skFilas = (n, cols = ['14%', '30%', '16%', '14%', '12%']) => Array.from({ length: n }, () => `<div class="sk-fila">${cols.map(w => sk(w)).join('')}</div>`).join('');
  function esqueleto(vista) {
    const head = (w = '30%') => `<div class="sk-head">${sk(w, '16px')}${sk('180px', '32px', 'sk--btn')}</div>`;
    if (vista === 'copiloto' || vista === 'equipo') {
      const chat = `<aside class="card copilot sk-copilot"><div class="sk-row">${sk('32px', '32px', 'sk--c')}<div class="sk-col">${sk('120px', '14px')}${sk('180px', '10px')}</div></div><div class="sk-chat">${sk('70%', '64px', 'sk--msg')}${sk('55%', '40px', 'sk--msg sk--der')}${sk('80%', '88px', 'sk--msg')}</div><div class="sk-col sk-prompts">${sk('100%', '44px', 'sk--btn')}${sk('100%', '44px', 'sk--btn')}${sk('100%', '44px', 'sk--btn')}</div></aside>`;
      return `<div class="${claseHome()} sk-wrap" aria-hidden="true"><div class="home__main">
        <section class="card hello"><div class="sk-row">${sk('48px', '48px', 'sk--c')}<div class="sk-col">${sk('220px', '18px')}${sk('300px')}</div></div>
          ${vista === 'equipo' ? `<div class="sk-tstats">${Array.from({ length: 4 }, () => `<div class="sk-col">${sk('60%', '10px')}${sk('40px', '24px')}${sk('70%', '10px')}</div>`).join('')}</div>${sk('100%', '12px', 'sk--pill')}` : skKpis(3)}
          <div class="sk-col">${skLineas(2)}</div></section>
        <section class="card"><div class="card__head">${sk('200px', '16px')}</div><div class="sk-lista">${Array.from({ length: 4 }, () => `<div class="sk-row sk-item">${sk('36px', '36px', 'sk--c')}<div class="sk-col">${sk('45%', '14px')}${sk('70%')}</div>${sk('80px', '24px', 'sk--pill')}</div>`).join('')}</div></section>
      </div>${chat}</div>`;
    }
    if (vista === 'auditor') return `<div class="sk-wrap" aria-hidden="true">${skKpis(4)}<div class="ai-block sk-ai">${sk('180px', '14px')}${skLineas(2)}</div>
      <section class="card">${head('22%')}<div class="sk-tabla">${skFilas(8)}</div></section></div>`;
    if (vista === 'continuidad') return `<div class="sk-wrap" aria-hidden="true"><section class="card">${head('34%')}<div class="card__body"><div class="board">${Array.from({ length: 3 }, (_, i) => `<div class="col">${sk('50%', '14px')}${Array.from({ length: 3 - (i === 2) }, () => `<div class="sk-kcard">${sk('40%', '12px')}${sk('85%', '14px')}${sk('60%')}<div class="sk-row">${sk('64px', '20px', 'sk--pill')}${sk('48px', '20px', 'sk--pill')}</div></div>`).join('')}</div>`).join('')}</div></div></section></div>`;
    return `<div class="sk-wrap" aria-hidden="true"><section class="card"><div class="proj-head">${sk('84px', '28px', 'sk--btn')}<div class="sk-col">${sk('220px', '22px')}${sk('360px')}</div>${skKpis(4)}</div>
      <div class="sk-tabs">${Array.from({ length: 6 }, () => sk('88px', '14px')).join('')}</div>
      <div class="sk-panel"><div class="sk-col">${sk('100%', '96px', 'sk--bloque')}${skFilas(5, ['30%', '40%', '18%'])}</div><div class="sk-col">${sk('100%', '160px', 'sk--bloque')}${sk('100%', '120px', 'sk--bloque')}</div></div></section></div>`;
  }

  /* Cuenta los números de los indicadores desde 0 al aparecer la pantalla */
  function animarNumeros(raiz) {
    if (reducido()) return;
    raiz.querySelectorAll('.kpi__value, .tstat__dd').forEach(el => {
      const m = el.textContent.trim().match(/^(\d+)(\D*)$/);
      if (!m || +m[1] < 2) return;
      const fin = +m[1], suf = m[2], t0 = performance.now(), dur = 650;
      const paso = t => {
        const k = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))) + suf;
        if (k < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    });
  }
  let pintado = null, claveVista = null, tabVista = null;

  function render() {
    cerrarModal(true); cerrarAi();
    const r = ruta();
    const main = $('#main');
    let html, titulo, crumbs = '';

    if (r.vista === 'proyecto' && P[r.id]) {
      const origen = state.origen && VISTAS[state.origen]?.roles.includes(state.rol) ? state.origen : inicio();
      titulo = r.id;
      crumbs = `<a href="#/${origen}">${esc(VISTAS[origen].titulo)}</a>${ic('i-chevron-right')}<span>Cierre Cliente</span>${ic('i-chevron-right')}<span>Detalle proyecto</span>`;
      html = vistaProyecto(P[r.id], r.tab || 'resumen', r.sub || 'oc');
    } else if (VISTAS[r.vista] && VISTAS[r.vista].roles.includes(state.rol)) {
      state.origen = r.vista;
      titulo = VISTAS[r.vista].titulo;
      crumbs = `<span>NEXO AI</span>${ic('i-chevron-right')}<span>Cierre Cliente</span>`;
      html = { auditor: vistaAuditor, copiloto: vistaCopiloto, equipo: vistaEquipo, continuidad: vistaContinuidad }[r.vista]();
    } else {
      location.replace(`#/${inicio()}`);
      return;
    }

    $('#titulo').textContent = titulo;
    $('#crumbs').innerHTML = crumbs;
    document.title = `${titulo} · NEXO AI`;
    const activa = r.vista === 'proyecto' ? null : r.vista;
    $$('.sidenav__link[data-ruta]').forEach(a => {
      if (a.dataset.ruta === activa) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });

    /* Pantalla nueva (o primera carga): esqueleto y luego el contenido. Misma pantalla: pintado inmediato */
    clearTimeout(pintado);
    const clave = r.vista === 'proyecto' ? `proyecto:${r.id}:${state.rol}` : `${r.vista}:${state.rol}`;
    const nueva = clave !== claveVista;
    const cambioTab = !nueva && r.vista === 'proyecto' && (r.tab || 'resumen') !== tabVista;
    const primera = claveVista === null;
    claveVista = clave; tabVista = r.tab || 'resumen';
    const pintar = () => {
      main.innerHTML = html;
      main.removeAttribute('aria-busy');
      if (nueva) { main.scrollTop = 0; main.classList.remove('page--entra'); void main.offsetWidth; main.classList.add('page--entra'); animarNumeros(main); }
      if (cambioTab) $('#panel')?.classList.add('tab-panel--entra');
      if (r.vista === 'copiloto' || r.vista === 'equipo') restaurarChat();
    };
    if (nueva) {
      main.classList.remove('page--entra');
      main.innerHTML = esqueleto(r.vista);
      main.setAttribute('aria-busy', 'true');
      main.scrollTop = 0;
      pintado = setTimeout(pintar, reducido() ? 0 : primera ? 700 : 420);
    } else pintar();
  }

  function setRol(rol) {
    state.rol = rol;
    state.cont.jp = ''; // el filtro por JP elegido desde el Copiloto Supervisor no pasa al otro perfil
    store.set('nexoai-rol', rol);
    $('#rol').value = rol;
    $('#perfil-nombre').textContent = PERFILES[rol].nombre;
    $$('.sidenav [data-roles]').forEach(li => { li.hidden = !li.dataset.roles.split(' ').includes(rol); });
  }

  /* ------------------------------------------------------------------------
     3. Piezas comunes
     ------------------------------------------------------------------------ */
  const tagResultado = (k, lg) => {
    const r = RESULTADOS[k];
    return `<span class="tag tag--${r.tono} tag--estado${lg ? ' tag--lg' : ''}">${ic(r.icono)}${esc(r.label)}</span>`;
  };
  const tagResp = k => {
    const r = RESPONSABLES[k] || { label: k, tono: 'neutral' };
    const icono = k === 'Finalizado' ? ic('i-circle-check') + ' ' : '';
    return `<span class="resp resp--${r.tono}">${icono}${esc(r.label)}</span>`;
  };
  const kpi = (tono, icono, label, valor, hint = '') => `
    <div class="kpi kpi--${tono}">
      <span class="kpi__icon">${ic(icono)}</span>
      <span class="kpi__label">${esc(label)}</span>
      <span class="kpi__value">${esc(valor)}</span>
      ${hint ? `<span class="kpi__hint">${esc(hint)}</span>` : ''}
    </div>`;

  /* Registro de explicaciones de la IA y de textos para copiar */
  const AI = {}; const COPIAS = {}; let n = 0;
  function aiLabel(info) {
    const k = `ai${++n}`;
    AI[k] = info;
    return `<button type="button" class="ai-label" data-ai="${k}" aria-expanded="false" aria-haspopup="dialog" title="Cómo se generó">${ic('i-sparkles')}IA</button>`;
  }
  /* El botón confirma la copia por 1,6 s (ícono y texto) */
  function confirmarCopia(btn) {
    if (!btn || btn.classList.contains('is-ok')) return;
    const antes = btn.innerHTML;
    btn.style.minWidth = `${btn.offsetWidth}px`;
    btn.classList.add('is-ok');
    btn.innerHTML = `${ic('i-check')}Copiado`;
    setTimeout(() => { btn.innerHTML = antes; btn.classList.remove('is-ok'); btn.style.minWidth = ''; }, 1600);
  }
  function botonCopiar(texto, label, aviso, cls = 'btn btn--secondary btn--sm') {
    const k = `c${++n}`;
    COPIAS[k] = { texto, aviso };
    return `<button type="button" class="${cls}" data-copy="${k}">${ic('i-copy')}${esc(label)}</button>`;
  }

  /* ------------------------------------------------------------------------
     4. Auditor AI (Supervisor)
     ------------------------------------------------------------------------ */
  function filasAuditor() {
    const f = state.auditor;
    const q = f.q.trim().toUpperCase();
    return PROYECTOS
      .filter(p => f.filtro === 'todos' || (f.filtro === 'hallazgos' ? p.resultado !== 'consistente' : p.resultado === 'consistente'))
      .filter(p => !f.jp || p.jp === f.jp)
      .filter(p => !q || p.id.includes(q) || p.cliente.toUpperCase().includes(q))
      .sort((a, b) => RESULTADOS[a.resultado].orden - RESULTADOS[b.resultado].orden || b.diasCC - a.diasCC);
  }

  function vistaAuditor() {
    const k = KPI_AUDITOR;
    const conteo = {
      todos: PROYECTOS.length,
      hallazgos: PROYECTOS.filter(p => p.resultado !== 'consistente').length,
      consistentes: PROYECTOS.filter(p => p.resultado === 'consistente').length,
    };
    const seg = (id, label) => `<button type="button" data-filtro="${id}" aria-pressed="${state.auditor.filtro === id}">${label} <span class="seg__n">${conteo[id === 'consistente' ? 'consistentes' : id]}</span></button>`;
    return `
      <section class="kpis" aria-label="Indicadores de auditoría">
        ${kpi('neutral', 'i-shield-check', 'Auditados', k.auditados, `Cierre Cliente · ${ANALISIS.fecha.toLowerCase()} ${ANALISIS.hora}`)}
        ${kpi('success', 'i-circle-check', 'Consistentes', k.consistentes, `${Math.round(k.consistentes / k.auditados * 100)}% de la cartera`)}
        ${kpi('error', 'i-circle-x', 'Inconsistencias', k.inconsistencias, 'Responsabilidad o quiebre incorrecto')}
        ${kpi('warning', 'i-search', 'Revisión manual', k.revision, 'Información insuficiente')}
      </section>

      <section class="ai-block" aria-label="Análisis de la cartera">
        <div class="ai-block__head">
          <h2 class="ai-block__title">Análisis de la cartera</h2>
          ${aiLabel({ que: 'Lectura de los 165 proyectos auditados en Cierre Cliente.', fuentes: 'GIT (tareas, notas y adjuntos), quiebres de NEXO e histórico.', reglas: 'Reglas de transición de responsabilidad de proveedores, facturación y monitoreo.' })}
        </div>
        <p class="ai-block__text">La mayor concentración de inconsistencias está en <strong>pago a proveedores</strong>: actividades que TIGO ya resolvió (actas y OC) sin continuidad del JP. Revisa primero los proyectos marcados como inconsistentes.</p>
      </section>

      <section class="card" aria-labelledby="t-auditados">
        <div class="card__head">
          <h2 class="card__title" id="t-auditados">${ic('i-list-checks')}Proyectos auditados</h2>
          <div class="toolbar">
            <div class="seg" role="group" aria-label="Filtrar por resultado">
              ${seg('todos', 'Todos')}${seg('hallazgos', 'Con hallazgos')}${seg('consistente', 'Consistentes')}
            </div>
            <div class="select" style="width:180px">
              <label for="f-jp" class="sr-only">Jefe de proyecto</label>
              <select id="f-jp" class="input" data-filtro-jp>
                <option value="">Todos los JP</option>
                ${JPS.map(j => `<option ${state.auditor.jp === j ? 'selected' : ''}>${esc(j)}</option>`).join('')}
              </select>${ic('i-chevron-down')}
            </div>
            <div class="search" style="width:220px">
              ${ic('i-search')}<label for="f-q" class="sr-only">Buscar proyecto</label>
              <input id="f-q" class="input" type="search" placeholder="Buscar CHI o cliente" value="${esc(state.auditor.q)}" data-filtro-q>
            </div>
          </div>
        </div>
        <div class="card__body" style="padding:var(--space-4) 0 0">
          <table class="table">
            <thead><tr>
              <th scope="col">Proyecto / JP</th><th scope="col">Quiebre reportado</th>
              <th scope="col">Reportado</th><th scope="col">Detectado</th>
              <th scope="col">Resultado</th><th scope="col"><span class="sr-only">Abrir</span></th>
            </tr></thead>
            <tbody id="tb-auditor">${filasAuditorHtml()}</tbody>
          </table>
        </div>
        <div class="table-foot">
          <span class="meta" id="pie-auditor">${piesAuditor()}</span>
          <span class="meta">Último análisis: ${ANALISIS.fecha.toLowerCase()} a las ${ANALISIS.hora}</span>
        </div>
      </section>`;
  }
  const piesAuditor = () => `Muestra de ${filasAuditor().length} de ${KPI_AUDITOR.auditados} proyectos · ordenados por prioridad de revisión`;

  function filasAuditorHtml() {
    const filas = filasAuditor();
    if (!filas.length) return `<tr><td colspan="6"><div class="empty"><span class="empty__icon">${ic('i-search')}</span><strong>Sin resultados</strong><span>Prueba con otro filtro o búsqueda.</span></div></td></tr>`;
    return filas.map(p => `
      <tr class="row" tabindex="0" data-preview="${p.id}" aria-label="Ver ${p.id}">
        <td><div class="cell-2"><span class="cell-id">${p.id}</span><span class="meta">${esc(p.jp)} · ${esc(p.cliente)}</span></div></td>
        <td>${esc(p.reportado.quiebre)}</td>
        <td>${tagResp(p.reportado.resp)}</td>
        <td>${tagResp(p.detectado.resp)}</td>
        <td><div class="cell-2">${tagResultado(p.resultado)}<span class="meta">${esc(p.motivo)}</span></div></td>
        <td class="cell-arrow">${ic('i-chevron-right')}</td>
      </tr>`).join('');
  }
  function refrescarAuditor() {
    $('#tb-auditor').innerHTML = filasAuditorHtml();
    $('#pie-auditor').textContent = piesAuditor();
    $$('[data-filtro]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filtro === state.auditor.filtro)));
  }

  /* ------------------------------------------------------------------------
     5. Vista de proyecto (Resumen AI · Auditoría · Tareas · Documentos ·
        Notas · PEP / OC · Histórico)
     ------------------------------------------------------------------------ */
  const TABS = [
    { id: 'resumen', label: 'Resumen AI', icono: 'i-sparkles' },
    { id: 'auditoria', label: 'Auditoría', icono: 'i-shield-check' },
    { id: 'tareas', label: 'Tareas', icono: 'i-list-checks' },
    { id: 'documentos', label: 'Documentos', icono: 'i-file-text' },
    { id: 'notas', label: 'Notas', icono: 'i-note' },
    { id: 'pep', label: 'PEP / OC', icono: 'i-clipboard-list' },
    { id: 'historico', label: 'Histórico', icono: 'i-history' },
  ];
  const SUBTABS = [
    { id: 'oc', label: 'OC / PEP' },
    { id: 'cf', label: 'Conceptos CF' },
    { id: 'correo', label: 'Correos' },
  ];

  function contadorTab(p, tab) {
    if (tab === 'auditoria') {
      const mal = p.validaciones.filter(v => v.estado === 'inconsistente').length;
      const pend = p.validaciones.filter(v => v.estado === 'pendiente').length;
      if (mal) return `<span class="tab__count tab__count--error" aria-label="${mal} inconsistentes">${mal + pend}</span>`;
      if (pend) return `<span class="tab__count tab__count--warning">${pend}</span>`;
      return `<span class="tab__count tab__count--ok">${ic('i-check')}</span>`;
    }
    if (tab === 'documentos') {
      const alertas = Object.values(p.docs).filter(d => d.estado === 'alerta').length;
      return alertas ? `<span class="tab__count tab__count--warning">${alertas}</span>` : `<span class="tab__count tab__count--ok">${ic('i-check')}</span>`;
    }
    if (tab === 'tareas') {
      const n = tareasDe(p).filter(t => t.estado === 'abierta').length;
      return faltanteDe(p) ? `<span class="tab__count tab__count--warning" aria-label="Falta una tarea">!</span>` : (n ? `<span class="tab__count tab__count--neutral">${n}</span>` : '');
    }
    if (tab === 'notas') {
      const n = notasDe(p).filter(x => x.alerta).length;
      return n ? `<span class="tab__count tab__count--warning" aria-label="${n} nota desactualizada">${n}</span>` : '';
    }
    return '';
  }

  function vistaProyecto(p, tab, sub) {
    if (!TABS.some(t => t.id === tab)) tab = 'resumen';
    const cuerpo = { resumen: panelResumen, auditoria: panelAuditoria, tareas: panelTareas, documentos: panelDocumentos, notas: panelNotas, pep: panelPep, historico: panelHistorico }[tab](p, sub);
    return `
      <section class="card">
        <div class="proj-head">
          <div class="proj-head__top">
            <a class="btn btn--secondary btn--sm proj-head__volver" href="#/${state.origen && VISTAS[state.origen]?.roles.includes(state.rol) ? state.origen : inicio()}">${ic('i-arrow-left')}Volver</a>
            <div>
              <div class="proj-head__id"><h2>${p.id}</h2><span class="tag tag--neutral">Cierre Cliente</span>${tagResultado(p.resultado)}</div>
              <p class="proj-head__sub">${esc(p.servicio)} · ${esc(p.cliente)} · JP ${esc(p.jp)}</p>
            </div>
          </div>
          <div class="kpis">
            ${kpi('success', 'i-activity', 'Implementación', `${p.implementacion}%`)}
            ${kpi('neutral', 'i-clock', 'Días en Cierre Cliente', p.diasCC)}
            ${kpi('brand', 'i-list-checks', 'Tareas abiertas', p.tareasAbiertas)}
            ${kpi('neutral', 'i-folder', 'Documentos', p.documentos)}
          </div>
        </div>
        <div class="tabs" role="tablist" aria-label="Secciones del proyecto">
          ${TABS.map(t => `<button type="button" role="tab" class="tab" id="tab-${t.id}" aria-selected="${t.id === tab}" aria-controls="panel" data-go="#/proyecto/${p.id}/${t.id}">${ic(t.icono)}${t.label}${contadorTab(p, t.id)}</button>`).join('')}
        </div>
        <div class="tab-panel" id="panel" role="tabpanel" aria-labelledby="tab-${tab}">${cuerpo}</div>
      </section>`;
  }

  /* --- Pestaña Resumen AI (pág. 1) --- */
  function panelResumen(p) {
    const estadoFlujo = r => r === 'Finalizado' ? `<span class="flow-state c-ok">${ic('i-circle-check')}Finalizado</span>` : tagResp(r);
    return `
      <div class="ai-block">
        <div class="ai-block__head">
          <h3 class="ai-block__title">Resumen inteligente del proyecto</h3>
          ${aiLabel({ que: 'Resumen de la situación actual a partir de notas, tareas, documentos y quiebre.', fuentes: 'GIT (tareas, notas y adjuntos), NEXO (quiebre y estado) e histórico.', reglas: p.reglas.join(' · ') })}
        </div>
        <p class="ai-block__text">${esc(p.resumen)}</p>
        <div class="ai-block__foot">
          <span class="meta">Generado ${ANALISIS.fecha.toLowerCase()} a las ${ANALISIS.hora} · Fuentes: GIT, NEXO, Histórico</span>
          ${botonCopiar(p.resumen, 'Copiar resumen', 'Resumen copiado al portapapeles')}
        </div>
      </div>

      <div class="grid-2">
        <div style="display:flex;flex-direction:column;gap:var(--space-5)">
          <section>
            <h3 class="section-title" style="margin-bottom:var(--space-3)">Situación por flujo</h3>
            <div class="answer-table">
              <table class="table compact">
                <thead><tr><th scope="col">Flujo</th><th scope="col">Situación actual</th><th scope="col">Responsabilidad</th></tr></thead>
                <tbody>${p.flujos.map(f => `<tr><td><strong>${esc(f.flujo)}</strong></td><td>${esc(f.situacion)}</td><td>${estadoFlujo(f.resp)}</td></tr>`).join('')}</tbody>
              </table>
            </div>
          </section>
          <section>
            <h3 class="section-title" style="margin-bottom:var(--space-3)">Cambios recientes</h3>
            <ol class="timeline">
              ${p.cambios.map(c => `<li><span class="timeline__date">${esc(c.fecha)}</span><div class="timeline__body"><span class="timeline__who">${esc(c.autor)}</span> <span class="meta">· ${esc(c.fuente)}</span><div>${esc(c.texto)}</div></div></li>`).join('')}
            </ol>
          </section>
        </div>
        <section>
          <h3 class="section-title" style="margin-bottom:var(--space-3)">Fuentes de información</h3>
          <div class="sources">
            ${FUENTES.map(f => `<div class="source source--${f.estado}"><span class="source__icon">${ic('i-database')}</span><span class="source__name">${esc(f.nombre)} ${ic(f.estado === 'ok' ? 'i-circle-check' : 'i-alert-triangle')}</span><span class="meta">${esc(f.detalle)}</span></div>`).join('')}
          </div>
        </section>
      </div>`;
  }

  /* --- Pestaña Auditoría (pág. 2) --- */
  const ICONO_VAL = { cumple: 'i-check', pendiente: 'i-clock', inconsistente: 'i-x' };
  const TEXTO_VAL = { cumple: ['Cumple', 'c-ok'], pendiente: ['Pendiente', 'c-warn'], inconsistente: ['Inconsistente', 'c-err'] };

  function panelAuditoria(p) {
    const cuenta = e => p.validaciones.filter(v => v.estado === e).length;
    const aiInfo = { que: 'Diagnóstico de la responsabilidad efectiva comparando el quiebre reportado con las evidencias de GIT.', fuentes: 'GIT (tareas, notas y adjuntos) y quiebre de NEXO.', reglas: p.reglas.join(' · ') };
    return `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:var(--space-3)">
        <h3 class="section-title">Resultado de la auditoría · ${esc(p.flujo === 'Cierre' ? 'Cierre del proyecto' : p.flujo)}</h3>
        <div style="display:flex;align-items:center;gap:var(--space-2)">${tagResultado(p.resultado, true)}<span class="muted">${esc(p.motivo)}</span></div>
      </div>

      <div class="vs">
        <div class="vs__box">
          <span class="vs__label">${ic('i-user')}Reportado por el JP en NEXO</span>
          <div>${tagResp(p.reportado.resp)}</div>
          <span class="vs__quiebre">${esc(p.reportado.quiebre)}</span>
        </div>
        <span class="vs__arrow">${ic('i-arrow-right')}</span>
        <div class="vs__box vs__box--ai">
          <span class="vs__label">${ic('i-sparkles')}Detectado por NEXO AI ${aiLabel(aiInfo)}</span>
          <div>${tagResp(p.detectado.resp)}</div>
          <span class="vs__quiebre">${esc(p.detectado.quiebre)}</span>
        </div>
      </div>

      <section>
        <div class="summary-strip" role="status">
          <span class="summary-strip__item">${p.validaciones.length} validaciones</span>
          <span class="summary-strip__item c-ok">${ic('i-circle-check')}${cuenta('cumple')} cumplen</span>
          ${cuenta('pendiente') ? `<span class="summary-strip__item c-warn">${ic('i-clock')}${cuenta('pendiente')} pendiente${cuenta('pendiente') > 1 ? 's' : ''}</span>` : ''}
          ${cuenta('inconsistente') ? `<span class="summary-strip__item c-err">${ic('i-circle-x')}${cuenta('inconsistente')} inconsistente${cuenta('inconsistente') > 1 ? 's' : ''}</span>` : ''}
        </div>
        <ul class="checks">
          ${p.validaciones.map(v => `
            <li>
              <span class="checks__icon checks__icon--${v.estado}">${ic(ICONO_VAL[v.estado])}</span>
              <div><div class="checks__title">${esc(v.titulo)}</div><div class="muted">${esc(v.detalle)}</div><span class="checks__ev">${ic('i-file-text')}${esc(v.evidencia)}</span></div>
              <span class="checks__state ${TEXTO_VAL[v.estado][1]}">${TEXTO_VAL[v.estado][0]}</span>
            </li>`).join('')}
        </ul>
      </section>

      <div class="ai-block">
        <div class="ai-block__head"><h3 class="ai-block__title">Diagnóstico</h3>${aiLabel(aiInfo)}</div>
        <p class="ai-block__text">${esc(p.diagnostico)}</p>
        <p class="caveat">${ic('i-info')}Resultado sujeto a las reglas de transición de responsabilidad aprobadas por el negocio.</p>
      </div>

      <div class="next">
        <div class="next__head">${ic('i-target')}Próxima acción</div>
        <p class="next__text">${esc(p.accion)}</p>
      </div>

      ${editorQuiebre(p.id, 'p', sugerenciasIA(p), motivoIA(p))}

      <details class="evid">
        <summary>Consultar evidencias de auditoría · ${p.validaciones.length} validaciones ejecutadas ${ic('i-chevron-down')}</summary>
        <table class="table compact">
          <thead><tr><th scope="col">Validación</th><th scope="col">Evidencia</th><th scope="col">Fuente</th><th scope="col">Resultado</th></tr></thead>
          <tbody>${p.validaciones.map(v => `<tr><td>${esc(v.titulo)}</td><td>${esc(v.evidencia)}</td><td>${/Quiebre/.test(v.evidencia) ? 'NEXO' : 'GIT'}</td><td><span class="checks__state ${TEXTO_VAL[v.estado][1]}">${TEXTO_VAL[v.estado][0]}</span></td></tr>`).join('')}</tbody>
        </table>
      </details>`;
  }

  /* --- Pestaña Documentos (págs. 5 a 7) --- */
  function marcaFila(fila) {
    const [campo, ref, ana, flag, diff] = fila;
    if (flag === 'monto') return { cls: 'is-diff', val: 'val-bad', diff, tip: `<span class="tip tip--warn" tabindex="0" role="img" aria-label="Diferencia" data-tip="El documento indica ${ana} y la referencia ${ref}: diferencia de ${diff.replace('−', '')}.">${ic('i-alert-triangle')}</span>` };
    if (flag === 'pendiente') return { cls: 'is-diff', val: 'val-bad', diff: 'Sin cambio', tip: `<span class="tip tip--warn" tabindex="0" role="img" aria-label="Corrección pendiente" data-tip="Se solicitó corregir ${campo.toLowerCase()} y la nueva versión lo mantiene igual.">${ic('i-alert-triangle')}</span>` };
    if (flag === 'sinRespuesta') return { cls: 'is-diff', val: 'val-bad', diff: '—', tip: `<span class="tip tip--warn" tabindex="0" role="img" aria-label="Sin respuesta" data-tip="No se encontró en GIT una respuesta que resuelva la solicitud.">${ic('i-alert-triangle')}</span>` };
    if (flag === 'corregido') return { cls: '', val: 'val-ok', diff: 'Corregido', tip: `<span class="tip tip--ok" role="img" aria-label="Corregido">${ic('i-check')}</span>` };
    return { cls: '', val: 'val-ok', diff: '—', tip: `<span class="tip tip--ok" role="img" aria-label="Coincide">${ic('i-check')}</span>` };
  }

  function panelDocumentos(p, sub) {
    if (!SUBTABS.some(s => s.id === sub)) sub = 'oc';
    const d = p.docs[sub];
    const nav = `
      <div class="subtabs" role="tablist" aria-label="Tipo de documento">
        ${SUBTABS.map(s => `<button type="button" role="tab" class="subtab" aria-selected="${s.id === sub}" data-go="#/proyecto/${p.id}/documentos/${s.id}"><span class="dot dot--${p.docs[s.id].estado}" aria-hidden="true"></span>${s.label}</button>`).join('')}
      </div>`;
    if (d.estado === 'na') {
      return `${nav}<div class="empty"><span class="empty__icon">${ic('i-file-text')}</span><strong>Sin documentos para analizar</strong><span>${esc(d.motivo)}</span></div>`;
    }
    const titulo = { oc: 'Comparación OC / PEP', cf: 'Comparación de conceptos facturables', correo: 'Validación de correo de escalamiento' }[sub];
    const aiInfo = { que: 'Lectura y comparación campo a campo de los documentos adjuntos en GIT.', fuentes: { oc: 'Datos PEP y orden de compra (PDF) de la pestaña Proveedores.', cf: 'Versiones del concepto facturable adjuntas en GIT.', correo: 'Correos adjuntos en GIT.' }[sub], reglas: { oc: 'PRV-02 · OC vs. PEP', cf: 'FAC-01 · CF corregido', correo: 'Seguimiento de escalamiento' }[sub] };
    return `
      ${nav}
      <div style="display:flex;align-items:center;justify-content:space-between;gap:var(--space-3)">
        <h3 class="section-title">${titulo}</h3>${aiLabel(aiInfo)}
      </div>
      <div class="compare-head">
        <div class="compare-head__box"><span class="meta">Fuente de referencia</span><strong>${esc(d.ref)}</strong></div>
        <span class="vs__arrow">${ic('i-arrow-right')}</span>
        <div class="compare-head__box"><span class="meta">Información analizada</span><strong>${esc(d.analizado)}</strong></div>
      </div>
      <div class="exception ${d.estado === 'ok' ? 'exception--ok' : ''}" role="status">
        ${ic(d.estado === 'ok' ? 'i-circle-check' : 'i-alert-triangle')}
        <div><strong>${esc(d.resultado)}.</strong> ${esc(d.analisis)}</div>
      </div>
      <div class="answer-table">
        <table class="table compact doc-table">
          <thead><tr><th scope="col">Campo</th><th scope="col">${esc(d.ref)}</th><th scope="col">${esc(d.analizado)}</th><th scope="col">Diferencia</th><th scope="col"><span class="sr-only">Estado</span></th></tr></thead>
          <tbody>${d.filas.map(f => { const m = marcaFila(f); return `<tr class="${m.cls}"><td><strong>${esc(f[0])}</strong></td><td>${esc(f[1])}</td><td class="${m.val}">${esc(f[2])}</td><td class="${m.cls ? 'diff' : 'meta'}">${esc(m.diff)}</td><td style="width:56px">${m.tip}</td></tr>`; }).join('')}</tbody>
        </table>
      </div>
      <div class="next" style="${d.estado === 'ok' ? '' : 'border-color:var(--border-default);background:var(--background-secondary)'}">
        <div class="next__head" style="${d.estado === 'ok' ? '' : 'color:var(--text-primary)'}">${ic('i-target')}Acción recomendada</div>
        <p class="next__text">${esc(d.accion)}</p>
      </div>`;
  }


  /* --- Datos de las pestañas Tareas, Notas, PEP / OC e Histórico (pág. 1) ---
     CHI-02481 los trae completos en data.js; el resto se arma a partir de los
     flujos, cambios y validaciones del proyecto. Hoy = 17/12. */
  const numId = id => parseInt(id.replace(/\D/g, ''), 10);
  const diasDesde = ddmm => {
    const [d, m] = ddmm.split('/').map(Number);
    return m === 12 ? 17 - d : 17 + (30 - d);
  };
  const TAREA_FIN = { 'Facturación': 'Facturación del servicio', Proveedores: 'Pago a proveedor', Monitoreo: 'Paso a monitoreo', Cierre: 'Cierre del proyecto' };

  function tareasDe(p) {
    if (p.tareas) return p.tareas;
    let k = 0;
    const nuevoN = () => String(47100 + (numId(p.id) * 7) % 800 + 41 * k++);
    const ev = p.validaciones.map(v => v.evidencia.match(/Tarea #(\d+) · (\d\d\/\d\d)/)).find(Boolean);
    const abiertas = [], cerradas = [];
    p.flujos.forEach(f => {
      if (f.resp === 'Finalizado') cerradas.push({ n: nuevoN(), titulo: TAREA_FIN[f.flujo] || f.situacion, flujo: f.flujo, resp: 'TIGO', creada: '18/11', estado: 'cerrada', cierre: '29/11' });
      else if (f.resp === 'TIGO' || f.resp === 'Compartida') {
        const creada = ev && !abiertas.length ? ev[2] : '04/12';
        abiertas.push({ n: ev && !abiertas.length ? ev[1] : nuevoN(), titulo: f.situacion, flujo: f.flujo, resp: f.resp, creada, estado: 'abierta', dias: diasDesde(creada) });
      }
    });
    const relleno = ['Seguimiento de Cierre Cliente', 'Validación de documentación final'];
    while (abiertas.length < p.tareasAbiertas) abiertas.push({ n: nuevoN(), titulo: relleno[abiertas.length % 2], flujo: 'Cierre', resp: 'Inelcom', creada: '09/12', estado: 'abierta', dias: 8 });
    return [...abiertas.slice(0, Math.max(p.tareasAbiertas, 0)), ...cerradas];
  }

  function faltanteDe(p) {
    if (p.tareaFaltante) return p.tareaFaltante;
    const v = p.validaciones.find(x => x.evidencia === 'Sin tarea');
    return v ? { titulo: v.titulo, detalle: v.detalle } : null;
  }

  function notasDe(p) {
    return p.notas || p.cambios.filter(c => c.fuente === 'GIT').map(c => ({ fecha: c.fecha, autor: c.autor, texto: c.texto }));
  }

  function quiebresDe(p) {
    if (p.quiebres) return p.quiebres;
    const ev = p.validaciones.map(v => v.evidencia.match(/Quiebre NEXO · (\d\d\/\d\d)/)).find(Boolean);
    return [{ desde: ev ? ev[1] : '01/12', hasta: null, quiebre: p.reportado.quiebre, resp: p.reportado.resp }];
  }

  function ocDe(p) {
    const d = p.docs.oc.estado === 'na' ? DOC_OC_OK : p.docs.oc;
    const campo = c => d.filas.find(f => f[0] === c) || [];
    const ev = p.validaciones.map(v => v.evidencia.match(/(OC_\d+)\.pdf · (\d\d\/\d\d)/)).find(Boolean);
    const [archivo, fecha] = d.archivo ? d.archivo.replace('.pdf', '').split(' · ') : ev ? [ev[1], ev[2]] : [`OC_4500${String(numId(p.id) % 1000).padStart(3, '0')}`, '28/11'];
    return { d, campo, numero: archivo.replace('OC_', ''), fecha };
  }

  /* --- Pestaña Tareas (pág. 1) --- */
  function panelTareas(p) {
    const tareas = tareasDe(p); const falta = faltanteDe(p);
    const abiertas = tareas.filter(t => t.estado === 'abierta').length;
    return `
      ${falta ? `
        <div class="exception" role="status">
          ${ic('i-alert-triangle')}
          <div><strong>Tarea esperada no encontrada: ${esc(falta.titulo)}.</strong> ${esc(falta.detalle)}</div>
          ${aiLabel({ que: 'Comparación entre las tareas de GIT y la secuencia esperada del flujo.', fuentes: 'Tareas de GIT y quiebre de NEXO.', reglas: p.reglas.join(' · ') })}
        </div>` : ''}
      <div style="display:flex;align-items:center;justify-content:space-between;gap:var(--space-3)">
        <h3 class="section-title">Tareas del proyecto en GIT</h3>
        <span class="muted">${abiertas} abierta${abiertas === 1 ? '' : 's'} · ${tareas.length - abiertas} cerrada${tareas.length - abiertas === 1 ? '' : 's'}</span>
      </div>
      <div class="answer-table">
        <table class="table compact">
          <thead><tr><th scope="col">N° tarea</th><th scope="col">Tarea</th><th scope="col">Flujo</th><th scope="col">Asignada a</th><th scope="col">Creada</th><th scope="col">Estado</th></tr></thead>
          <tbody>${tareas.map(t => `
            <tr>
              <td class="mono">#${esc(t.n)}</td>
              <td><strong>${esc(t.titulo)}</strong></td>
              <td>${esc(t.flujo)}</td>
              <td>${tagResp(t.resp)}</td>
              <td>${esc(t.creada)}</td>
              <td>${t.estado === 'abierta'
                ? `<span class="flow-state ${t.dias >= 7 ? 'c-warn' : ''}">${ic('i-clock')}Abierta · ${t.dias} día${t.dias === 1 ? '' : 's'}</span>`
                : `<span class="flow-state c-ok">${ic('i-circle-check')}Cerrada ${esc(t.cierre)}</span>`}</td>
            </tr>`).join('')}</tbody>
        </table>
      </div>
      <p class="caveat">${ic('i-info')}Información leída desde GIT ${ANALISIS.fecha.toLowerCase()} a las ${ANALISIS.hora}. Las tareas se gestionan en GIT.</p>`;
  }

  /* --- Pestaña Notas (pág. 1) --- */
  function panelNotas(p) {
    const notas = notasDe(p);
    if (!notas.length) return `<div class="empty"><span class="empty__icon">${ic('i-note')}</span><strong>Sin notas registradas</strong><span>No hay notas en GIT para este proyecto.</span></div>`;
    const alertas = notas.filter(n => n.alerta).length;
    return `
      ${alertas ? `
        <div class="exception" role="status">
          ${ic('i-alert-triangle')}
          <div><strong>${alertas} nota no refleja el estado actual.</strong> La última nota del JP contradice los documentos adjuntos en GIT.</div>
          ${aiLabel({ que: 'Contraste entre el contenido de las notas y los documentos y tareas registrados después.', fuentes: 'Notas, tareas y adjuntos de GIT.', reglas: p.reglas.join(' · ') })}
        </div>` : ''}
      <h3 class="section-title">Notas del proyecto</h3>
      <ol class="timeline">
        ${notas.map(n => `
          <li>
            <span class="timeline__date">${esc(n.fecha)}</span>
            <div class="timeline__body">
              <span class="timeline__who">${esc(n.autor)}</span> <span class="meta">· GIT</span>
              <div>${esc(n.texto)}</div>
              ${n.alerta ? `<div class="note-flag">${ic('i-alert-triangle')}${esc(n.alerta)}</div>` : ''}
            </div>
          </li>`).join('')}
      </ol>
      <p class="caveat">${ic('i-info')}NEXO AI no modifica las notas: actualízalas en GIT si corresponde.</p>`;
  }

  /* --- Pestaña PEP / OC (pág. 1) --- */
  function panelPep(p) {
    const { d, campo, numero, fecha } = ocDe(p);
    const ok = d.estado === 'ok';
    return `
      <section>
        <h3 class="section-title" style="margin-bottom:var(--space-3)">Datos PEP</h3>
        <div class="facts facts--row">
          ${[['PEP', campo('PEP')[1]], ['Proveedor', campo('Proveedor')[1]], ['Monto neto', campo('Monto neto')[1]], ['Moneda', campo('Moneda')[1]], ['Cantidad', campo('Cantidad')[1]]]
            .map(([l, v]) => `<div class="fact"><span class="fact__label">${l}</span><span class="fact__value">${esc(v || '—')}</span></div>`).join('')}
        </div>
      </section>
      <section>
        <h3 class="section-title" style="margin-bottom:var(--space-3)">Órdenes de compra</h3>
        <div class="answer-table">
          <table class="table compact">
            <thead><tr><th scope="col">N° OC</th><th scope="col">Fecha</th><th scope="col">Proveedor</th><th scope="col">Monto neto</th><th scope="col">Validación NEXO AI</th><th scope="col"><span class="sr-only">Acción</span></th></tr></thead>
            <tbody>
              <tr>
                <td class="mono">${esc(numero)}</td>
                <td>${esc(fecha)}</td>
                <td>${esc(campo('Proveedor')[2])}</td>
                <td class="${ok ? '' : 'val-bad'}">${esc(campo('Monto neto')[2])}</td>
                <td>${ok ? `<span class="tag tag--success">${ic('i-circle-check')}Consistente con PEP</span>` : `<span class="tag tag--warning">${ic('i-alert-triangle')}${esc(campo('Monto neto')[4] || 'Diferencia')} vs. PEP</span>`}</td>
                <td style="text-align:right"><button type="button" class="btn btn--secondary btn--sm" data-go="#/proyecto/${p.id}/documentos/oc">Ver comparación</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>`;
  }

  /* --- Pestaña Histórico (pág. 1) --- */
  function panelHistorico(p) {
    const h = HISTORICO_FLUJO[p.flujo] || HISTORICO_FLUJO.Cierre;
    const paso = p.kanban && p.kanban.accion;
    const sobre = p.diasCC - h.diasCC;
    const quiebres = quiebresDe(p);
    const texto = paso
      ? `En ${h.casos} proyectos similares del flujo ${p.flujo === 'Cierre' ? 'de cierre' : p.flujo}, el siguiente paso fue «${paso}» y tomó en promedio ${h.dias} días. Este proyecto lleva ${p.diasCC} días en Cierre Cliente, ${sobre > 0 ? `${sobre} días sobre` : sobre < 0 ? `${-sobre} días bajo` : 'igual a'} el promedio de esos casos.`
      : `No hay casos similares suficientes para sugerir un siguiente paso. Se recomienda revisión manual del supervisor.`;
    return `
      <div class="ai-block">
        <div class="ai-block__head">
          <h3 class="ai-block__title">Comparación con casos similares</h3>
          ${aiLabel({ que: 'Comparación con proyectos del mismo flujo ya validados.', fuentes: 'Histórico de proyectos y casos validados.', reglas: 'Solo se consideran casos cerrados y validados por un supervisor.' })}
        </div>
        <p class="ai-block__text">${esc(texto)}</p>
      </div>
      <div class="kpis" style="--n:3">
        ${kpi(sobre > 10 ? 'warning' : 'neutral', 'i-clock', 'Días en Cierre Cliente', p.diasCC, `Promedio casos similares: ${h.diasCC}`)}
        ${kpi('neutral', 'i-database', 'Casos similares', h.casos, `Flujo ${p.flujo}`)}
        ${kpi('brand', 'i-timer', 'Duración típica del paso', `${h.dias} días`, paso || 'Sin paso sugerido')}
      </div>
      <section>
        <h3 class="section-title" style="margin-bottom:var(--space-3)">Historial de quiebres en NEXO</h3>
        <div class="answer-table">
          <table class="table compact">
            <thead><tr><th scope="col">Desde</th><th scope="col">Hasta</th><th scope="col">Quiebre</th><th scope="col">Responsabilidad</th><th scope="col">Duración</th></tr></thead>
            <tbody>${quiebres.map(q => `
              <tr>
                <td>${esc(q.desde)}</td>
                <td>${q.hasta ? esc(q.hasta) : '<span class="tag tag--brand">Vigente</span>'}</td>
                <td><strong>${esc(q.quiebre)}</strong></td>
                <td>${tagResp(q.resp)}</td>
                <td>${q.hasta ? `${diasDesde(q.desde) - diasDesde(q.hasta)} días` : `${diasDesde(q.desde)} días`}</td>
              </tr>`).join('')}</tbody>
          </table>
        </div>
      </section>`;
  }

  /* ------------------------------------------------------------------------
     6. Copiloto JP (págs. 10 y 11) y asistente de escalamiento (pág. 12)
     ------------------------------------------------------------------------ */
  function vistaCopiloto() {
    const k = KPI_CARTERA_JP, h = HOME_JP;
    const nombre = PERFILES.jp.nombre;
    const iniciales = nombre.split(' ').map(x => x[0]).join('').slice(0, 2);
    const hoy = COPILOTO.find(c => c.id === 'hoy');
    const facturables = PROYECTOS.filter(p => p.jp === JP_ACTUAL && p.kanban && p.kanban.facturable);
    const aiResumen = { que: 'Resumen del día a partir del análisis de tu cartera.', fuentes: 'GIT (tareas, notas y adjuntos), quiebres de NEXO y plazos de cada flujo.', reglas: 'Reglas de proveedores, facturación, monitoreo y cierre.' };
    return `
      <div class="${claseHome()}">
        <div class="home__main">
          <section class="card hello" aria-label="Tu resumen">
            <div class="hello__top">
              <span class="hello__avatar" aria-hidden="true">${esc(iniciales)}</span>
              <div>
                <h2 class="hello__title">Buenos días, ${esc(nombre.split(' ')[0])}</h2>
                <p class="muted">${esc(PERFILES.jp.rol)} · Cierre Cliente · ${esc(h.fecha)}</p>
              </div>
            </div>
            <div class="hello__summary">
              <p>${esc(h.resumen)}</p>
              ${aiLabel(aiResumen)}
            </div>
            <div class="mix">
              <div class="mix__head"><h3 class="section-title">Tu cartera</h3><span class="muted"><strong class="mix__total">${k.cartera}</strong> proyectos en Cierre Cliente</span></div>
              <div class="mix__bar" role="img" aria-label="${h.cartera.map(s => `${s.n} ${s.label.toLowerCase()}`).join(', ')}">
                ${h.cartera.map(s => `<span class="mix__seg mix__seg--${s.tono}" style="flex:${s.n}"></span>`).join('')}
              </div>
              <ul class="mix__legend">
                ${h.cartera.map(s => `<li><span class="mix__dot mix__seg--${s.tono}" aria-hidden="true"></span><strong>${s.n}</strong> ${esc(s.label)}</li>`).join('')}
              </ul>
            </div>
            <div class="billing">
              <span class="billing__icon">${ic('i-file-spreadsheet')}</span>
              <div class="billing__text">
                <strong>Posible facturación · ${facturables.length} proyectos</strong>
                <span class="muted">Al avanzar su gestión se habilita la facturación.</span>
              </div>
              <div class="billing__ids">
                ${facturables.map(p => `<button type="button" class="chip chip--plain" data-go="#/proyecto/${p.id}/resumen" title="${esc(p.kanban.accion)}">${p.id}</button>`).join('')}
              </div>
            </div>
          </section>

          <section class="card" aria-labelledby="t-hoy">
            <div class="card__head">
              <h2 class="card__title" id="t-hoy">${ic('i-target')}Para hoy</h2>
              <span class="muted">${hoy.items.length} de ${k.acciones} acciones · <button type="button" class="btn-link" data-go="#/continuidad">Ver todas</button></span>
            </div>
            <div class="card__body">
              <ol class="today">
                ${hoy.items.map((it, i) => `
                  <li>
                    <button type="button" class="today__item" data-go="#/proyecto/${it.id}/auditoria">
                      <span class="prio__n">${i + 1}</span>
                      <span class="today__text"><strong>${esc(it.accion)}</strong><span class="muted">${esc(it.motivo)}</span></span>
                      <span class="tag tag--${it.tono}">${esc(it.etiqueta)}</span>
                      <span class="today__id">${it.id}${ic('i-chevron-right')}</span>
                    </button>
                  </li>`).join('')}
              </ol>
            </div>
          </section>

          <section class="card" aria-labelledby="t-nov">
            <div class="card__head">
              <h2 class="card__title" id="t-nov">${ic('i-inbox')}Novedades en tu cartera</h2>
              <span class="muted">${h.novedades.length} novedades · actualizado ${ANALISIS.fecha.toLowerCase()} ${ANALISIS.hora}</span>
            </div>
            <div class="card__body">
              <ul class="feed">
                ${h.novedades.map(n => `
                  <li class="feed__item">
                    <button type="button" class="feed__main" data-go="#/proyecto/${n.id}/resumen">
                      <span class="feed__icon feed__icon--${n.tono}">${ic(n.icono)}</span>
                      <span class="feed__text">${esc(n.texto)}<span class="meta">${n.id} · ${esc(n.cuando)}</span></span>
                    </button>
                    ${n.escalar ? `<button type="button" class="btn btn--secondary btn--sm" data-escalar="${n.id}">${ic('i-mail')}Generar correo</button>` : ''}
                  </li>`).join('')}
              </ul>
            </div>
          </section>
        </div>

        ${copilotHtml('Consultas sobre tu cartera')}
      </div>`;
  }

  /* Consultas y conversación de la pantalla actual (JP o supervisor) */
  const deEquipo = () => ruta().vista === 'equipo';
  const consultas = () => (deEquipo() ? COPILOTO_SUP : COPILOTO);
  const chat = () => state.chats[deEquipo() ? 'equipo' : 'copiloto'];
  function copilotHtml(sub) {
    return `
        <aside class="card copilot" aria-label="NEXO Copilot">
          <div class="copilot__head">
            <span class="bot">${ic('i-sparkles')}</span>
            <div class="copilot__name"><div class="chat__name">NEXO Copilot</div><div class="meta">${esc(sub)}</div></div>
            <button type="button" class="icon-btn" data-limpiar-chat title="Nueva consulta" aria-label="Nueva consulta" ${chat().length ? '' : 'hidden'}>${ic('i-refresh')}</button>
            ${botonAmpliar()}
            <button type="button" class="icon-btn" data-ocultar-chat title="Ocultar chat" aria-label="Ocultar chat">${ic('i-panel-close')}</button>
          </div>
          <div class="copilot__log" id="chat-log" aria-live="polite">
            <div class="chat__inner" id="chat-inner">
              <div class="msg">
                <span class="bot bot--sm">${ic('i-sparkles')}</span>
                <div class="msg__body">
                  <span class="msg__who">NEXO Copilot</span>
                  <p class="msg__text">¿En qué te ayudo? Elige una consulta.</p>
                  <div class="prompts" role="group" aria-label="Consultas disponibles">
                    ${consultas().map(c => `<button type="button" class="prompt" data-ask="${c.id}">${ic(c.icono)}${esc(c.pregunta)}</button>`).join('')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>
        <button type="button" class="copilot-abrir" data-mostrar-chat>${ic('i-sparkles')}NEXO Copilot</button>`;
  }
  const claseHome = () => `home${state.chatAmplio ? ' home--amplio' : ''}${state.chatOculto ? ' home--sin-chat' : ''}`;
  function ocultarChat(oculto) {
    state.chatOculto = oculto;
    if (oculto) state.chatAmplio = false;
    store.set('nexoai-chat-oculto', oculto ? '1' : '0');
    $('.home').className = claseHome();
    $('[data-ampliar-chat]').outerHTML = botonAmpliar();
    (oculto ? $('[data-mostrar-chat]') : $('[data-ocultar-chat]')).focus();
  }

  const botonAmpliar = () => {
    const txt = state.chatAmplio ? 'Contraer chat' : 'Expandir chat';
    return `<button type="button" class="icon-btn" data-ampliar-chat title="${txt}" aria-label="${txt}" aria-pressed="${!!state.chatAmplio}">${ic(state.chatAmplio ? 'i-minimize' : 'i-maximize')}</button>`;
  };
  function ampliarChat() {
    state.chatAmplio = !state.chatAmplio;
    $('.home').classList.toggle('home--amplio', state.chatAmplio);
    $('[data-ampliar-chat]').outerHTML = botonAmpliar();
    $('[data-ampliar-chat]').focus();
  }

  function respuestaHtml(c) {
    const aiInfo = { que: `Respuesta a "${c.pregunta}" a partir del análisis de ${deEquipo() ? 'las carteras de tu equipo' : 'tu cartera'}.`, fuentes: 'GIT (tareas, notas y adjuntos), quiebres de NEXO y plazos de cada flujo.', reglas: 'Reglas de proveedores, facturación, monitoreo y cierre.' };
    let cuerpo = '';
    if (c.tipo === 'prioridades') {
      cuerpo = `<div class="prio">${c.items.map((it, i) => `
        <button type="button" class="prio__card" data-go="#/proyecto/${it.id}/auditoria">
          <span class="prio__n">${i + 1}</span>
          <span class="prio__title">${esc(it.accion)}</span>
          <span class="prio__id">${it.id}${ic('i-chevron-right')}</span>
          <span class="muted">${esc(it.motivo)}</span>
        </button>`).join('')}</div>
        <p class="meta">${esc(c.pie)} <button type="button" class="btn-link" data-go="#/continuidad">Ver tablero de Continuidad</button></p>`;
    } else if (c.tipo === 'texto') {
      cuerpo = `<ul class="puntos">${c.puntos.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    } else if (c.tipo === 'equipo') {
      cuerpo = `<ul class="alist">${c.items.map(it => `
        <li class="alist__item">
          <button type="button" class="alist__main" ${it.id && P[it.id] ? `data-go="#/proyecto/${it.id}/resumen"` : `data-jp="${esc(it.jp)}"`}>
            <span class="alist__id">${esc(it.id || it.jp)}</span>
            <strong>${esc(it.accion)}</strong>
            <span class="muted">${esc(it.motivo)}</span>
            <span class="tag tag--${it.tono}">${esc(it.etiqueta)}</span>
          </button>
          ${ic('i-chevron-right')}
        </li>`).join('')}</ul>`;
    } else {
      const esEscalar = c.tipo === 'escalar';
      cuerpo = `<ul class="alist">${c.items.map(it => `
        <li class="alist__item">
          <button type="button" class="alist__main" data-go="#/proyecto/${it.id}/resumen">
            <span class="alist__id">${it.id}</span>
            <strong>${esc(it.accion)}</strong>
            <span class="muted">${esc(it.motivo)}</span>
            ${esEscalar ? `<span class="tag tag--warning">${ic('i-clock')}Hace ${it.dias} días</span>` : ''}
          </button>
          ${esEscalar ? `<button type="button" class="btn btn--primary btn--sm" data-escalar="${it.id}">${ic('i-mail')}Generar correo</button>` : ic('i-chevron-right')}
        </li>`).join('')}</ul>`;
    }
    const otras = consultas().filter(o => o.id !== c.id);
    return `
      <div class="msg">
        <span class="bot bot--sm">${ic('i-sparkles')}</span>
        <div class="msg__body">
          <span class="msg__who">NEXO Copilot ${aiLabel(aiInfo)}</span>
          <p class="msg__text">${esc(c.intro)}</p>
          ${cuerpo}
          <div class="followups" aria-label="Otras consultas">
            ${otras.map(o => `<button type="button" class="chip" data-ask="${o.id}">${ic(o.icono)}${esc(o.pregunta)}</button>`).join('')}
          </div>
        </div>
      </div>`;
  }

  const burbuja = c => `<div class="msg--user"><div class="bubble">${esc(c.pregunta)}</div></div>`;

  let escribiendo = false;
  function preguntar(id) {
    if (escribiendo) return;
    const c = consultas().find(x => x.id === id);
    const cont = $('#chat-inner');
    if (!c || !cont) return;
    escribiendo = true;
    cont.insertAdjacentHTML('beforeend', burbuja(c));
    const t = document.createElement('div');
    t.className = 'msg';
    t.innerHTML = `<span class="bot bot--sm">${ic('i-sparkles')}</span><div class="msg__body"><span class="typing" role="status"><span></span><span></span><span></span>Analizando ${deEquipo() ? 'tu equipo' : 'tu cartera'}…</span></div>`;
    cont.append(t);
    desplazarA(t, 'fin');
    setTimeout(() => {
      t.outerHTML = respuestaHtml(c);
      chat().push(id);
      escribiendo = false;
      const limpiar = $('[data-limpiar-chat]'); if (limpiar) limpiar.hidden = false;
      const ult = cont.lastElementChild;
      desplazarA(ult.previousElementSibling || ult, 'inicio');
    }, 900);
  }
  /* Desplaza solo el historial del panel del copiloto */
  function desplazarA(el, donde) {
    const log = $('#chat-log');
    const r = el.getBoundingClientRect(), m = log.getBoundingClientRect();
    const top = donde === 'fin'
      ? log.scrollTop + r.bottom - m.bottom + 16
      : log.scrollTop + r.top - m.top - 12;
    log.scrollTo({ top, behavior: 'smooth' });
  }
  function restaurarChat() {
    const cont = $('#chat-inner');
    chat().forEach(id => {
      const c = consultas().find(x => x.id === id);
      cont.insertAdjacentHTML('beforeend', burbuja(c) + respuestaHtml(c));
    });
  }

  /* ------------------------------------------------------------------------
     Copiloto Supervisor: avance de los JP
     ------------------------------------------------------------------------ */
  const EQ = Object.fromEntries(EQUIPO.map(j => [j.nombre, j]));
  const iniciales = nombre => nombre.split(' ').map(x => x[0]).join('').slice(0, 2);
  const suma = xs => xs.reduce((a, b) => a + b, 0);
  const vencido = d => d.dias > SLA_EQUIPO[d.cat].sla;
  function situacionJP(j) {
    const vencidos = j.detenidos.filter(vencido).length;
    const riesgo = j.detenidos.length - vencidos;
    const pct = Math.round(vencidos / j.cartera * 100);
    const estado = pct >= UMBRAL_APOYO ? 'apoyo' : (vencidos || riesgo) ? 'riesgo' : 'aldia';
    const mov = suma(j.mov);
    return { vencidos, riesgo, pct, estado, mov, tendencia: Math.round((mov - j.movAnt) / j.movAnt * 100) };
  }
  const ESTADO_JP = {
    apoyo: { label: 'Detenido',       tono: 'error',   icono: 'i-alert-triangle', orden: 0 },
    riesgo: { label: 'En riesgo',     tono: 'warning', icono: 'i-clock',          orden: 1 },
    aldia: { label: 'Al día',         tono: 'success', icono: 'i-circle-check',   orden: 2 },
  };
  const tagEstadoJP = (k, lg) => `<span class="tag tag--${ESTADO_JP[k].tono} tag--estado${lg ? ' tag--lg' : ''}">${ic(ESTADO_JP[k].icono)}${ESTADO_JP[k].label}</span>`;
  const avatar = (nombre, cls = '') => `<span class="av ${cls}" aria-hidden="true">${esc(iniciales(nombre))}</span>`;
  const mixBar = j => `<span class="mix__bar mix__bar--sm" role="img" aria-label="${MIX_EQUIPO.map((m, i) => `${j.mix[i]} ${m.label.toLowerCase()}`).join(', ')}">${MIX_EQUIPO.map((m, i) => `<span class="mix__seg mix__seg--${m.tono}" style="flex:${j.mix[i]}"></span>`).join('')}</span>`;
  const spark = j => {
    const max = Math.max(...j.mov, 1);
    return `<span class="spark ${suma(j.mov) ? '' : 'spark--cero'}" aria-hidden="true">${j.mov.map(v => `<span style="height:${Math.max(8, v / max * 100)}%"></span>`).join('')}</span>`;
  };
  const tendencia = s => s.tendencia === 0 ? '' : `<span class="trend ${s.tendencia < 0 ? 'c-err' : 'c-ok'}">${ic(s.tendencia < 0 ? 'i-trending-down' : 'i-trending-up')}${Math.abs(s.tendencia)} %</span>`;
  const equipoOrdenado = () => EQUIPO.map(j => ({ j, s: situacionJP(j) }))
    .sort((a, b) => ESTADO_JP[a.s.estado].orden - ESTADO_JP[b.s.estado].orden || b.s.pct - a.s.pct || b.s.riesgo - a.s.riesgo);

  function vistaEquipo() {
    const filas = equipoOrdenado();
    const total = suma(EQUIPO.map(j => j.cartera));
    const global = MIX_EQUIPO.map((m, i) => suma(EQUIPO.map(j => j.mix[i])));
    const vencidos = suma(filas.map(f => f.s.vencidos));
    const riesgo = suma(filas.map(f => f.s.riesgo));
    const mov = suma(filas.map(f => f.s.mov)), movAnt = suma(EQUIPO.map(j => j.movAnt));
    const tend = Math.round((mov - movAnt) / movAnt * 100);
    const fact = EQUIPO.map(j => ({ j, n: j.detenidos.filter(d => d.fact && vencido(d)).length })).filter(x => x.n).sort((a, b) => b.n - a.n);
    const nombre = PERFILES.supervisor.nombre;
    const apoyo = filas.filter(f => f.s.estado !== 'aldia').length;
    const aiResumen = { que: 'Resumen del día a partir del avance de las carteras de tu equipo.', fuentes: 'Movimientos en GIT (tareas, notas y adjuntos) y cambios de quiebre en NEXO.', reglas: `Proyecto detenido: supera el SLA de su estado sin movimientos. ${Object.values(SLA_EQUIPO).map(c => `${c.corto} ${c.sla} días`).join(' · ')}.` };
    return `
      <div class="${claseHome()}">
        <div class="home__main">
          <section class="card hello" aria-label="Resumen del equipo">
            <div class="hello__top">
              <span class="hello__avatar" aria-hidden="true">${esc(iniciales(nombre))}</span>
              <div>
                <h2 class="hello__title">Buenos días, ${esc(nombre.split(' ')[0])}</h2>
                <p class="muted">${esc(PERFILES.supervisor.rol)} · Cierre Cliente · ${esc(HOME_SUP.fecha)}</p>
              </div>
            </div>
            <div class="tstats">
              <button type="button" class="tstat" data-pe-abrir="todos"><span class="tstat__dt">En Cierre Cliente</span><span class="tstat__dd">${total}</span><span class="meta">${EQUIPO.length} JP</span></button>
              <button type="button" class="tstat" data-pe-abrir="vencido"><span class="tstat__dt">Detenidos</span><span class="tstat__dd c-err">${vencidos}</span><span class="meta">${Math.round(vencidos / total * 100)} % sobre el SLA</span></button>
              <button type="button" class="tstat" data-pe-abrir="riesgo"><span class="tstat__dt">Por vencer</span><span class="tstat__dd c-warn">${riesgo}</span><span class="meta">en las próximas 24 h</span></button>
              <button type="button" class="tstat" data-movimientos><span class="tstat__dt">Movimientos (7 días)</span><span class="tstat__dd">${mov}</span><span class="meta ${tend < 0 ? 'c-err' : 'c-ok'}">${tend < 0 ? '' : '+'}${tend} % vs. sem. anterior</span></button>
            </div>
            <div class="mix">
              <div class="mix__head"><h3 class="section-title">Cartera del equipo</h3><span class="muted"><strong class="mix__total">${total}</strong> proyectos en Cierre Cliente</span></div>
              <div class="mix__bar mix__bar--btn">
                ${MIX_EQUIPO.map((m, i) => `<button type="button" class="mix__seg mix__seg--${m.tono}" style="flex:${global[i]}" data-pe-cat="${m.tono}" aria-label="Ver ${global[i]} proyectos: ${esc(m.label)}" title="${global[i]} · ${esc(m.label)}"></button>`).join('')}
              </div>
              <ul class="mix__legend">
                ${MIX_EQUIPO.map((m, i) => `<li><button type="button" class="mix__item" data-pe-cat="${m.tono}"><span class="mix__dot mix__seg--${m.tono}" aria-hidden="true"></span><strong>${global[i]}</strong> ${esc(m.label)}</button></li>`).join('')}
              </ul>
            </div>
            <div class="billing">
              <span class="billing__icon">${ic('i-file-spreadsheet')}</span>
              <div class="billing__text">
                <strong>Facturación detenida · ${suma(fact.map(x => x.n))} proyectos</strong>
                <span class="muted">Habilitados para facturar y sin movimiento.</span>
              </div>
              <div class="billing__ids">
                ${fact.map(x => `<button type="button" class="chip chip--plain" data-jp="${esc(x.j.nombre)}">${esc(x.j.nombre)} · ${x.n}</button>`).join('')}
              </div>
            </div>
            <div class="hello__summary">
              <p>${esc(HOME_SUP.resumen)}</p>
              ${aiLabel(aiResumen)}
            </div>
          </section>

          <section class="card" aria-labelledby="t-eq">
            <div class="card__head">
              <h2 class="card__title" id="t-eq">${ic('i-users')}Tu equipo</h2>
              <span class="muted">${apoyo} de ${EQUIPO.length} requieren atención</span>
            </div>
            <div class="card__body">${listaEquipo(filas)}</div>
          </section>

          <section class="card" aria-labelledby="t-mov">
            <div class="card__head">
              <h2 class="card__title" id="t-mov">${ic('i-inbox')}Novedades del equipo</h2>
              <span class="muted">Actualizado ${ANALISIS.fecha.toLowerCase()} ${ANALISIS.hora}</span>
            </div>
            <div class="card__body">
              <ul class="feed">
                ${HOME_SUP.novedades.map(n => `
                  <li class="feed__item">
                    <button type="button" class="feed__main" data-jp="${esc(n.jp)}">
                      <span class="feed__icon feed__icon--${n.tono}">${ic(n.icono)}</span>
                      <span class="feed__text">${esc(n.texto)}<span class="meta">${esc(n.cuando)}</span></span>
                    </button>
                  </li>`).join('')}
              </ul>
            </div>
          </section>
        </div>
        ${copilotHtml('Consultas sobre tu equipo')}
      </div>`;
  }

  function listaEquipo(filas) {
    return `<ul class="team">${filas.map(({ j, s }) => `
      <li>
        <button type="button" class="team__row" data-jp="${esc(j.nombre)}">
          ${avatar(j.nombre, `av--${s.estado}`)}
          <span class="team__body">
            <span class="team__head"><strong class="team__name">${esc(j.nombre)}</strong><span class="meta">${j.cartera} proyectos</span>${mixBar(j)}${tagEstadoJP(s.estado)}</span>
            <span class="team__alerta team__alerta--${s.estado}">${ic(ESTADO_JP[s.estado].icono)}<strong>${esc(j.alerta)}</strong>${j.extra ? `<span class="team__extra">${esc(j.extra)}</span>` : ''}</span>
            <span class="team__mov"><span><strong>${s.mov}</strong> movimientos en 7 días</span><span class="meta">· Último: ${esc(j.ultimoMov)}</span></span>
          </span>
          ${ic('i-chevron-right', 'team__arrow')}
        </button>
      </li>`).join('')}</ul>`;
  }

  /* Ficha del JP: identidad, alerta, cifras clave, dónde está detenido y por qué */
  function abrirJP(nombre) {
    const j = EQ[nombre]; if (!j) return;
    const s = situacionJP(j);
    const e = ESTADO_JP[s.estado];
    const primero = nombre.split(' ')[0];
    const enContinuidad = PROYECTOS.some(p => p.jp === nombre);
    const fila = d => {
      const txt = `<span class="slist__id">${d.id}</span><span class="slist__txt"><strong>${esc(d.accion)}</strong><span class="muted">${esc(d.cliente)}</span></span><span class="dias dias--${vencido(d) ? 'error' : 'warning'}">${d.dias} d</span>`;
      return `<li>${P[d.id] ? `<button type="button" class="slist__row" data-preview="${d.id}">${txt}${ic('i-chevron-right')}</button>` : `<div class="slist__row">${txt}</div>`}</li>`;
    };
    const grupos = Object.keys(SLA_EQUIPO)
      .map(cat => ({ cat, ds: j.detenidos.filter(d => d.cat === cat).sort((a, b) => b.dias - a.dias) }))
      .filter(g => g.ds.length).sort((a, b) => b.ds.length - a.ds.length);
    abrirModal({
      ruta: `<span>${ic('i-users')}Tu equipo</span><span class="modal__sep" aria-hidden="true">/</span><span>Jefe de proyecto</span>`,
      abrir: enContinuidad ? `<button type="button" class="btn btn--secondary btn--sm" data-ir-cont="${esc(nombre)}">${ic('i-kanban')}Ver su cartera en Continuidad</button>` : '',
      cabeza: `
        <div class="ficha__cab">
          ${avatar(nombre, 'av--lg')}
          <div class="ficha__id">
            <h2 class="modal__title" id="modal-title">${esc(nombre)}</h2>
            <span class="muted">${j.cartera} proyectos en Cierre Cliente · Último movimiento: ${esc(j.ultimoMov)}</span>
          </div>
          ${tagEstadoJP(s.estado, true)}
        </div>`,
      cuerpo: `
        <div class="ficha__alerta ficha__alerta--${s.estado}">
          <span class="ficha__alerta-ic">${ic(e.icono)}</span>
          <div>
            <p class="ficha__alerta-tit">${esc(j.alerta)}${j.extra ? `<span class="team__extra">${esc(j.extra)}</span>` : ''}</p>
            <p class="ficha__alerta-txt">${esc(j.detalle)}</p>
          </div>
        </div>

          <section class="modal__sec">
            <h3 class="ficha__h">${ic('i-clock')}Dónde está detenido</h3>
            ${grupos.length ? grupos.map(g => `
              <div class="fgrupo fgrupo--${g.ds.some(vencido) ? 'error' : 'warning'}">
                <div class="fgrupo__head"><strong>${esc(SLA_EQUIPO[g.cat].label)}</strong><span class="fgrupo__n">${g.ds.length} ${g.ds.length === 1 ? 'proyecto' : 'proyectos'}</span></div>
                <ul class="slist">${g.ds.slice(0, 3).map(fila).join('')}</ul>
                ${g.ds.length > 3 ? `<details class="slist__mas"><summary>Ver ${g.ds.length - 3} más${ic('i-chevron-down')}</summary><ul class="slist">${g.ds.slice(3).map(fila).join('')}</ul></details>` : ''}
              </div>`).join('') : `
              <p class="ficha__vacio">${ic('i-circle-check')}Ningún proyecto supera el SLA de su estado.</p>`}
          </section>

        ${j.mensaje ? `
        <section class="ficha__msg">
          <div class="modal__sec-head"><h3 class="ficha__h">${ic('i-message')}Mensaje sugerido para ${esc(primero)}</h3>${aiLabel({ que: 'Borrador de mensaje de apoyo a partir de los proyectos detenidos del JP.', fuentes: 'Movimientos en GIT y quiebres de NEXO.', reglas: 'SLA de proyecto detenido por estado.' })}</div>
          <div class="field"><label for="msg-jp" class="sr-only">Mensaje</label><textarea id="msg-jp" class="input" rows="7">${esc(j.mensaje)}</textarea></div>
          <div class="modal__acciones">
            <button type="button" class="btn btn--primary" data-copiar-msg>${ic('i-copy')}Copiar mensaje</button>
          </div>
        </section>` : ''}`,
      lado: `
        <div class="modal__card ficha__lado">
            <section class="modal__sec">
              <h3 class="ficha__h">${ic('i-briefcase')}Su cartera</h3>
              ${mixBar(j)}
              <ul class="mix__legend mix__legend--col">${MIX_EQUIPO.map((m, i) => `<li><span class="mix__dot mix__seg--${m.tono}" aria-hidden="true"></span><strong>${j.mix[i]}</strong> ${esc(m.label)}</li>`).join('')}</ul>
            </section>
            <section class="modal__sec">
              <h3 class="ficha__h">${ic('i-history')}Actividad reciente</h3>
              <ol class="timeline timeline--corta">${j.actividad.map(a => `<li><span class="timeline__date">${esc(a.fecha)}</span><div class="timeline__body">${esc(a.texto)}</div></li>`).join('')}</ol>
            </section>
        </div>`,
    });
  }

  /* Cartera de ejemplo del equipo: respeta la composición de cada JP (mix),
     sus proyectos detenidos y los proyectos reales de NEXO. El resto se
     genera con una semilla fija para que el prototipo sea estable. */
  const CAT_MIX = MIX_EQUIPO.map(m => m.tono); // tigo, inelcom, cierre, neutral
  const ACCIONES_EQ = {
    tigo: ['HEM en proceso', 'OC pendiente', 'Acta en revisión de TIGO', 'Corrección de CF en TIGO'],
    inelcom: ['Solicitar acta', 'Revisar CF', 'Gestionar firmas', 'Enviar a monitoreo'],
    cierre: ['Gestionar término', 'Adjuntar evidencia final', 'Cerrar en NEXO', 'Paso a producción'],
    neutral: ['Implementación en curso', 'Validación técnica', 'En monitoreo', 'Habilitación de servicio'],
  };
  const CLIENTES_EQ = ['Aguas Andinas Sur', 'Hospital Base Osorno', 'Viña Concha Sur', 'Puerto Lirquén', 'Clínica Bío Bío', 'Forestal Mininco', 'Retail Centro SpA', 'Colegio Alemán Sur', 'Municipalidad de Penco', 'Banco Austral', 'Pesquera Itata', 'Universidad del Mar', 'Constructora Sur', 'Hotel Patagonia', 'Agrícola Ñuble', 'Transportes Andes', 'Minera Antucoya', 'Farmacias Sur', 'Laboratorio Bío', 'Inmobiliaria Penco', 'Supermercados Ñuble', 'Celulosa Arauco Sur', 'Clínica Puerto Montt', 'Logística Central', 'Energía Austral', 'Cementos Bío Bío', 'Frigorífico Sur', 'Correos Regional', 'Telecom Valdivia', 'Seguros del Sur'];
  const BASE_ID = { 'Juan Herrera': 1850, 'Matías Fuentes': 1940, 'Camila Rojas': 700, 'Valentina Soto': 2070, 'Diego Muñoz': 2120, 'Fernanda Lagos': 2210 };
  const catProyecto = p => p.resultado === 'oportunidad' ? 'cierre' : p.detectado?.resp === 'TIGO' ? 'tigo' : p.detectado?.resp === 'Inelcom' ? 'inelcom' : 'neutral';
  const CAT_DETENIDO = { tigo: 'tigo', habilitado: 'inelcom', cierre: 'cierre' };
  const SLA_MIX = { tigo: 7, inelcom: 3, cierre: 5, neutral: null };
  let carteraEq = null;
  function carteraEquipo() {
    if (carteraEq) return carteraEq;
    let semilla = 17;
    const azar = n => { semilla = (semilla * 9301 + 49297) % 233280; return Math.floor(semilla / 233280 * n); };
    const usados = new Set(PROYECTOS.map(p => p.id));
    EQUIPO.forEach(j => j.detenidos.forEach(d => usados.add(d.id)));
    carteraEq = [];
    EQUIPO.forEach(j => {
      let sig = BASE_ID[j.nombre];
      const nuevoId = () => { let id; do { id = `CHI-${String(sig++).padStart(5, '0')}`; } while (usados.has(id)); usados.add(id); return id; };
      CAT_MIX.forEach((cat, i) => {
        const lista = j.detenidos.filter(d => (CAT_DETENIDO[d.cat] || (P[d.id] ? catProyecto(P[d.id]) : 'inelcom')) === cat)
          .map(d => ({ id: d.id, cliente: d.cliente, accion: d.accion, dias: d.dias, situacion: vencido(d) ? 'vencido' : 'riesgo', sla: d.cat }));
        PROYECTOS.filter(p => p.jp === j.nombre && catProyecto(p) === cat && !lista.some(x => x.id === p.id)).forEach(p =>
          lista.push({ id: p.id, cliente: p.cliente, accion: p.tituloAccion || p.kanban?.accion || p.detectado?.quiebre || 'Revisar quiebre', dias: azar(SLA_MIX[cat] ? SLA_MIX[cat] - 1 : 3), situacion: 'plazo' }));
        while (lista.length < j.mix[i]) {
          lista.push({ id: nuevoId(), cliente: CLIENTES_EQ[azar(CLIENTES_EQ.length)], accion: ACCIONES_EQ[cat][azar(4)], dias: azar(SLA_MIX[cat] ? SLA_MIX[cat] - 1 : 3), situacion: 'plazo' });
        }
        lista.forEach(x => carteraEq.push({ ...x, jp: j.nombre, cat }));
      });
    });
    return carteraEq;
  }

  const SIT_EQ = {
    todos: { label: 'Todas' },
    vencido: { label: 'Detenidos', tag: 'error', texto: 'Detenido' },
    riesgo: { label: 'Por vencer', tag: 'warning', texto: 'Por vencer' },
    plazo: { label: 'En plazo', texto: 'En plazo' },
  };
  const ORDEN_SIT = { vencido: 0, riesgo: 1, plazo: 2 };

  function cuerpoCarteraEq() {
    const f = state.pe;
    const todo = carteraEquipo();
    const porSit = todo.filter(x => f.sit === 'todos' || x.situacion === f.sit);
    const porCat = todo.filter(x => f.cat === 'todos' || x.cat === f.cat);
    const filas = porSit.filter(x => f.cat === 'todos' || x.cat === f.cat)
      .sort((a, b) => ORDEN_SIT[a.situacion] - ORDEN_SIT[b.situacion] || b.dias - a.dias || a.id.localeCompare(b.id));
    const mixDe = t => MIX_EQUIPO.find(m => m.tono === t);
    const segCat = (id, label, n, dot) => `<button type="button" class="pe-chip" data-pe-f="cat:${id}" aria-pressed="${f.cat === id}">${dot ? `<span class="mix__dot mix__seg--${id}" aria-hidden="true"></span>` : ''}${label}<span class="pe-chip__n">${n}</span></button>`;
    const segSit = (id, n) => `<button type="button" class="pe-tab" data-pe-f="sit:${id}" aria-pressed="${f.sit === id}">${SIT_EQ[id].label}<span class="pe-tab__n pe-tab__n--${id}">${n}</span></button>`;
    const fila = x => {
      const sit = SIT_EQ[x.situacion];
      const m = mixDe(x.cat);
      const abre = P[x.id] ? ` class="row" data-preview="${x.id}"` : '';
      return `<tr${abre}>
        <td>${P[x.id] ? `<button type="button" class="cell-id link-id" data-preview="${x.id}">${x.id}</button>` : `<span class="cell-id">${x.id}</span>`}</td>
        <td><div class="cell-2"><strong>${esc(x.accion)}</strong><span class="muted">${esc(x.cliente)}</span></div></td>
        <td><span class="pe-estado"><span class="mix__dot mix__seg--${x.cat}" aria-hidden="true"></span>${esc(m.label)}</span></td>
        <td><button type="button" class="pe-jp" data-jp="${esc(x.jp)}">${avatar(x.jp, 'av--sm')}${esc(x.jp)}</button></td>
        <td class="pe-dias">${x.dias} ${x.dias === 1 ? 'día' : 'días'}</td>
        <td>${sit.tag ? `<span class="dias dias--${sit.tag}">${sit.texto}</span>` : `<span class="muted">${sit.texto}</span>`}</td>
      </tr>`;
    };
    return `
      <div class="pe-filtros">
        <div class="pe-tabs" role="group" aria-label="Situación respecto del SLA">
          ${['todos', 'vencido', 'riesgo', 'plazo'].map(id => segSit(id, id === 'todos' ? porCat.length : porCat.filter(x => x.situacion === id).length)).join('')}
        </div>
        <div class="pe-chips" role="group" aria-labelledby="pe-chips-l">
          <span class="pe-chips__l" id="pe-chips-l">Estado</span>
          ${segCat('todos', 'Todos', porSit.length, false)}
          ${MIX_EQUIPO.map(m => segCat(m.tono, esc(m.label), porSit.filter(x => x.cat === m.tono).length, true)).join('')}
        </div>
      </div>

      <section class="modal__sec">
        <div class="modal__sec-head"><h3 class="ficha__h">${ic('i-list')}${filas.length} ${filas.length === 1 ? 'proyecto' : 'proyectos'}</h3><span class="muted">Ordenados por situación y días sin movimiento</span></div>
        ${filas.length ? `
        <div class="pe-tabla">
          <table class="table">
            <thead><tr><th>ID</th><th>Próxima acción</th><th>Estado</th><th>JP</th><th>Sin movimiento</th><th>Situación</th></tr></thead>
            <tbody>${filas.map(fila).join('')}</tbody>
          </table>
        </div>` : `<p class="ficha__vacio">${ic('i-circle-check')}No hay proyectos con estos filtros.</p>`}
      </section>`;
  }

  function abrirCarteraEq(filtro) {
    state.pe = { cat: 'todos', sit: 'todos', ...filtro };
    abrirModal({
      ruta: `<span>${ic('i-users')}Tu equipo</span><span class="modal__sep" aria-hidden="true">/</span><span>Cartera del equipo</span>`,
      abrir: '',
      cabeza: `
        <div class="ficha__cab">
          <div class="ficha__id">
            <h2 class="modal__title" id="modal-title">Proyectos del equipo</h2>
            <span class="muted">${carteraEquipo().length} proyectos en Cierre Cliente · ${EQUIPO.length} jefes de proyecto</span>
          </div>
        </div>`,
      cuerpo: `<div id="pe-cuerpo" class="pe">${cuerpoCarteraEq()}</div>`,
      lado: '',
    });
  }

  function refrescarCarteraEq(foco) {
    $('#pe-cuerpo').innerHTML = cuerpoCarteraEq();
    const b = foco && $(`#pe-cuerpo [data-pe-f="${CSS.escape(foco)}"]`);
    (b || $('#modal')).focus();
  }

  /* Movimientos de los últimos 7 días, por día y por JP */
  function abrirMovimientos() {
    const dias = ['11', '12', '13', '14', '15', '16', '17'];
    const porDia = dias.map((_, i) => suma(EQUIPO.map(j => j.mov[i])));
    const maxDia = Math.max(1, ...porDia);
    const total = suma(porDia), ant = suma(EQUIPO.map(j => j.movAnt));
    const tend = Math.round((total - ant) / ant * 100);
    const filas = EQUIPO.map(j => { const s = situacionJP(j); return { j, mov: s.mov, ant: j.movAnt, t: s.tendencia }; }).sort((a, b) => a.t - b.t);
    const max = Math.max(...filas.map(x => Math.max(x.mov, x.ant)));
    abrirModal({
      ruta: `<span>${ic('i-users')}Tu equipo</span><span class="modal__sep" aria-hidden="true">/</span><span>Movimientos</span>`,
      abrir: '',
      cabeza: `
        <div class="ficha__cab">
          <div class="ficha__id">
            <h2 class="modal__title" id="modal-title">Movimientos de los últimos 7 días</h2>
            <span class="muted">${total} movimientos en GIT y NEXO · <span class="${tend < 0 ? 'c-err' : 'c-ok'}">${tend < 0 ? '' : '+'}${tend} % vs. semana anterior (${ant})</span></span>
          </div>
        </div>`,
      cuerpo: `
        <section class="modal__sec">
          <h3 class="ficha__h">${ic('i-bar-chart')}Por día</h3>
          <div class="mv-dias" role="img" aria-label="${dias.map((d, i) => `${d} de diciembre: ${porDia[i]}`).join(', ')}">
            ${dias.map((d, i) => `<div class="mv-dia"><strong>${porDia[i]}</strong><span class="mv-dia__barra"><span style="height:${porDia[i] / maxDia * 100}%"></span></span><span class="muted">${d} dic</span></div>`).join('')}
          </div>
        </section>
        <section class="modal__sec">
          <div class="modal__sec-head"><h3 class="ficha__h">${ic('i-users')}Por jefe de proyecto</h3>
            <span class="mv-ley"><span><i class="mv-ley__a"></i>Esta semana</span><span><i class="mv-ley__b"></i>Semana anterior</span></span></div>
          <ul class="mv-jps">
            ${filas.map(x => `
              <li><button type="button" class="mv-jp" data-jp="${esc(x.j.nombre)}">
                ${avatar(x.j.nombre, 'av--sm')}
                <span class="mv-jp__nombre">${esc(x.j.nombre)}</span>
                <span class="mv-jp__barras">
                  <span class="mv-jp__a" style="width:${x.mov / max * 100}%"></span>
                  <span class="mv-jp__b" style="width:${x.ant / max * 100}%"></span>
                </span>
                <span class="mv-jp__n"><strong>${x.mov}</strong> <span class="muted">/ ${x.ant}</span></span>
                <span class="mv-jp__t ${x.t <= -20 ? 'c-err' : x.t < 0 ? 'c-warn' : 'c-ok'}">${x.t > 0 ? '+' : ''}${x.t} %</span>
              </button></li>`).join('')}
          </ul>
        </section>`,
      lado: '',
    });
  }

  function abrirEscalamiento(id) {
    const m = CORREOS[id]; const p = P[id];
    const item = COPILOTO.find(c => c.id === 'escalar').items.find(i => i.id === id);
    const borrador = state.borradores[id] || m;
    const aiInfo = { que: 'Borrador de correo de seguimiento según el estado de la solicitud y el destinatario responsable.', fuentes: 'Notas, correos y tareas de GIT; plazo del flujo.', reglas: 'Seguimiento de escalamiento' };
    abrirModal({
      ruta: `<button type="button" class="modal__id" data-preview="${id}">${ic('i-briefcase')}${id}</button><span class="modal__sep" aria-hidden="true">/</span><span>${ic('i-mail')}Correo de seguimiento</span>`,
      abrir: `<a class="btn btn--secondary btn--sm" href="#/proyecto/${id}/documentos/correo">Ver correos del proyecto</a>`,
      titulo: item.accion,
      cuerpo: `
        <section class="modal__sec">
          <div class="modal__sec-head"><h3 class="section-title">1. Envía el correo</h3>${aiLabel(aiInfo)}</div>
          <div class="field"><label for="mail-asunto">Asunto</label><input id="mail-asunto" class="input" data-borrador="${id}" value="${esc(borrador.asunto)}"></div>
          <div class="field"><label for="mail-cuerpo">Mensaje</label><textarea id="mail-cuerpo" class="input" data-borrador="${id}" rows="13">${esc(borrador.cuerpo)}</textarea></div>
          <div class="modal__acciones">
            <button type="button" class="btn btn--primary" data-copiar-correo>${ic('i-copy')}Copiar correo</button>
            <span class="caveat">NEXO AI no envía correos: pégalo en el tuyo.</span>
          </div>
        </section>
        <section class="modal__sec">
          <h3 class="section-title">2. Actualiza el quiebre en GIT</h3>
          ${editorQuiebre(id, 'e', { comentario: m.quiebre, accion: `Seguimiento escalado a ${m.destinatario}.`, accionFecha: '17-12-2026' }, 'Registra en el quiebre el seguimiento que acabas de enviar.')}
        </section>`,
      lado: `
        <div class="modal__estado"><span class="tag tag--warning tag--estado tag--lg">${ic('i-clock')}Sin respuesta</span><span class="muted">${item.dias} días</span></div>
        <section class="modal__card">
          <h3 class="section-title">Detalles</h3>
          <dl class="props">
            ${prop('Enviar a', esc(m.destinatario))}
            ${prop('Último seguimiento', esc(m.ultimo))}
            ${prop('Solicitud', esc(m.tema))}
            ${prop('Responsable actual', tagResp(p.detectado.resp))}
            ${prop('Cliente', esc(p.cliente))}
            ${prop('Flujo', esc(p.flujo))}
            ${prop('En Cierre Cliente', `${p.diasCC} días`)}
          </dl>
        </section>
        ${actividad(p, true)}`,
    });
  }

  /* ------------------------------------------------------------------------
     7. Continuidad (pág. 8)
     ------------------------------------------------------------------------ */
  const FLUJOS = ['Proveedores', 'Facturación', 'Monitoreo', 'Cierre'];

  function tarjetasContinuidad() {
    const f = state.cont;
    return PROYECTOS
      .filter(p => p.kanban)
      .filter(p => f.jp ? p.jp === f.jp : (state.rol === 'supervisor' || p.jp === JP_ACTUAL))
      .filter(p => f.flujo === 'todos' || p.flujo === f.flujo);
  }

  function vistaContinuidad() {
    const esJP = state.rol === 'jp' && !state.cont.jp; // con un JP elegido desde el Copiloto Supervisor se muestra el filtro
    return `
      <section class="card">
        <div class="card__head">
          <h2 class="card__title">${ic('i-kanban')}Centro de continuidad operacional</h2>
          <div class="toolbar">
            <div class="seg" role="group" aria-label="Filtrar por flujo">
              ${['todos', ...FLUJOS].map(fl => `<button type="button" data-flujo="${fl}" aria-pressed="${state.cont.flujo === fl}">${fl === 'todos' ? 'Todos' : fl}</button>`).join('')}
            </div>
            ${esJP ? '' : `<div class="select" style="width:180px"><label for="c-jp" class="sr-only">Jefe de proyecto</label>
              <select id="c-jp" class="input" data-cont-jp><option value="">Todos los JP</option>${JPS.map(j => `<option ${state.cont.jp === j ? 'selected' : ''}>${esc(j)}</option>`).join('')}</select>${ic('i-chevron-down')}</div>`}
          </div>
        </div>
        <div class="card__body"><div class="board" id="board">${tableroHtml()}</div></div>
      </section>`;
  }

  function tableroHtml() {
    const cards = tarjetasContinuidad();
    const esSup = state.rol === 'supervisor';
    return COLUMNAS.map(col => {
      const items = cards.filter(p => p.kanban.col === col.id);
      return `
        <section class="col col--${col.tono}" aria-label="${esc(col.titulo)}">
          <div class="col__head">
            <h3 class="col__title"><span class="col__mark" aria-hidden="true"></span>${esc(col.titulo)}<span class="col__count">${items.length}</span></h3>
          </div>
          ${items.length ? items.map(p => `
            <button type="button" class="kcard" data-preview="${p.id}">
              <span class="kcard__top"><span class="kcard__id">${p.id}</span>${tagResp(col.id === 'espera' ? 'TIGO' : 'Inelcom')}</span>
              <span class="kcard__title">${esc(p.kanban.accion)}</span>
              <span class="muted">${esc(p.kanban.motivo)}</span>
              <span class="kcard__foot">
                <span class="kcard__chips"><span class="tag tag--neutral">${esc(p.flujo)}</span>${p.kanban.facturable ? `<span class="tag tag--brand">${ic('i-file-spreadsheet')}Posible facturación</span>` : ''}</span>
                <span class="meta">${esSup ? esc(p.jp) + ' · ' : ''}${p.diasCC} d en CC</span>
              </span>
            </button>`).join('') : '<p class="col__empty">Sin proyectos con este filtro</p>'}
        </section>`;
    }).join('');
  }

  /* ------------------------------------------------------------------------
     8. Modal, explicación de la IA, eventos e inicio
     ------------------------------------------------------------------------ */
  /* Modal de dos columnas: a la izquierda lo que hay que hacer y por qué;
     a la derecha el estado y los datos de consulta. */
  let foco = null;
  function abrirModal({ ruta, abrir, titulo, cabeza, cuerpo, lado }) {
    cerrarAi();
    if ($('#modal-backdrop').hidden) foco = document.activeElement;
    $('#modal-ruta').innerHTML = ruta;
    $('#modal-abrir').innerHTML = abrir;
    $('#modal-cab').innerHTML = cabeza || `<h2 class="modal__title" id="modal-title">${esc(titulo)}</h2>`;
    $('#modal').classList.toggle('modal--una', !lado);
    $('#modal-main').innerHTML = cuerpo;
    $('#modal-side').innerHTML = lado;
    $('#modal-backdrop').hidden = false;
    $$('.sidebar, .app').forEach(x => { x.inert = true; });
    $$('#modal-body, .modal__main, #modal-side').forEach(x => { x.scrollTop = 0; });
    $('#modal').focus();
  }
  function cerrarModal(silencio) {
    if ($('#modal-backdrop').hidden) return;
    $('#modal-backdrop').hidden = true;
    $$('.sidebar, .app').forEach(x => { x.inert = false; });
    cerrarAi();
    $$('.row.is-open').forEach(r => r.classList.remove('is-open'));
    if (!silencio && foco && document.contains(foco)) foco.focus();
  }
  /* El tabulador no sale del modal */
  function retenerFoco(e) {
    const els = $$('#modal a[href], #modal button, #modal input, #modal textarea, #modal summary').filter(x => x.getClientRects().length);
    const i = els.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); els[els.length - 1].focus(); }
    else if (!e.shiftKey && i === els.length - 1) { e.preventDefault(); els[0].focus(); }
  }

  const prop = (label, valor) => `<div class="props__row"><dt>${label}</dt><dd>${valor}</dd></div>`;
  const actividad = (p, plegada) => {
    const lista = `<ol class="timeline${plegada ? ' timeline--corta' : ''}">${p.cambios.map(c => `<li><span class="timeline__date">${esc(c.fecha)}</span><div class="timeline__body"><span class="timeline__who">${esc(c.autor)}</span> <span class="meta">· ${esc(c.fuente)}</span><div>${esc(c.texto)}</div></div></li>`).join('')}</ol>`;
    return plegada
      ? `<details class="modal__card modal__fold"><summary>Actividad reciente${ic('i-chevron-right')}</summary>${lista}</details>`
      : `<section class="modal__sec"><h3 class="section-title">Actividad reciente</h3>${lista}</section>`;
  };

  /* --- Mantenedor del quiebre en GIT ---
     El JP edita los campos de la planilla de quiebres; NEXO arma el texto
     con la plantilla y la automatización lo carga en GIT cada hora.
     NEXO AI solo sugiere valores: el JP decide qué aplicar y envía. */
  const RESP_GIT = Object.fromEntries(QUIEBRE_GIT.responsabilidades.map(r => [r.nombre, r]));
  const CAMPOS_Q = {
    resp: 'Responsabilidad', causa: 'Tipo de causa', comentario: 'Comentario JP', accion: 'Acción', accionFecha: 'Fecha de la acción',
    avance: '% de avance', termometro: 'Termómetro cliente', multa: 'Multa', valor: 'Valor multa', informa: 'Informa a cliente',
    contactoFecha: 'Fecha', contacto: 'Nombre contacto', telefono: 'Teléfono',
  };
  const hashTxt = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
  const isoDe = ddmm => `2026-${ddmm.slice(3, 5)}-${ddmm.slice(0, 2)}`;
  const fechaGit = iso => (iso ? iso.split('-').reverse().join('-') : '');
  const isoDeGit = f => (/^\d{2}-\d{2}-\d{4}$/.test(f) ? f.split('-').reverse().join('-') : '');
  const mapaQuiebre = (quiebre, resp) => QUIEBRE_MAPA[quiebre] || (resp === 'TIGO' ? ['Comercial Cliente', 'Otros'] : ['Gestión de Proyecto', 'Otros']);

  /* Lo que hoy está cargado en GIT para el proyecto */
  function quiebreBase(p) {
    const [resp, causa] = mapaQuiebre(p.reportado.quiebre, p.reportado.resp);
    const h = hashTxt(p.id);
    return {
      resp, causa,
      comentario: `${p.reportado.quiebre}.`,
      accion: 'Seguimiento del flujo con el responsable.',
      accionFecha: fechaGit(isoDe(quiebresDe(p)[0].desde)),
      avance: '90% - Cierre cliente',
      termometro: 'Tranquilo',
      multa: 'NO', valor: '0',
      informa: 'SI',
      contactoFecha: fechaGit(isoDe(`${String(2 + h % 12).padStart(2, '0')}/12`)),
      contacto: CONTACTOS_CLIENTE[h % CONTACTOS_CLIENTE.length],
      telefono: `+56 9 ${5000 + h % 4999} ${1000 + (h * 7) % 8999}`,
    };
  }

  /* Valores que NEXO AI propone según la responsabilidad detectada en GIT */
  function sugerenciasIA(p) {
    const base = quiebreBase(p);
    const s = {};
    if (p.detectado.resp !== 'Determinar' && p.detectado.quiebre !== p.reportado.quiebre) {
      [s.resp, s.causa] = mapaQuiebre(p.detectado.quiebre, p.detectado.resp);
      if (p.quiebreSugerido) s.comentario = p.quiebreSugerido;
      s.accion = p.accion;
      s.accionFecha = '17-12-2026';
      if (p.detectado.quiebre === 'Cerrar en NEXO') s.avance = '100% - Cierre de proyecto';
    }
    return Object.fromEntries(Object.entries(s).filter(([k, v]) => v !== base[k]));
  }
  const motivoIA = p => p.detectado.resp === 'Determinar'
    ? null
    : `Según las evidencias de GIT, el quiebre corresponde a ${p.detectado.resp}: ${p.detectado.quiebre.toLowerCase()}.`;

  function quiebreGit(id) {
    if (!state.quiebres[id]) {
      const base = quiebreBase(P[id]);
      state.quiebres[id] = { base, valores: { ...base }, estado: 'cargado', cuando: quiebresDe(P[id])[0].desde, ia: {}, abierto: {}, ocultas: {} };
    }
    return state.quiebres[id];
  }

  const textoQuiebre = v => [
    `Responsable: ${v.resp}`,
    `Tipo de Causa: ${v.causa}`,
    `Comentario JP: ${v.comentario}`,
    `Acción: ${v.accionFecha} - ${v.accion}`,
    `Multa: ${v.multa}`,
    `Valor Multa: ${v.multa === 'SI' ? v.valor : 0}`,
    `Ult. Contacto: ${v.contactoFecha} - ${v.contacto} - ${v.telefono}`,
    `Termometro: ${v.termometro}`,
  ].join('|\n');

  const textoSug = (c, v) => c === 'resp' ? `${v} · ${RESP_GIT[v].lado}` : v;

  /* ctx distingue dónde se muestra (m: modal, p: página, e: correo) */
  function editorQuiebre(id, ctx, sug, motivo) {
    const q = quiebreGit(id);
    if (sug) q.ia[ctx] = { sug, motivo };
    ({ sug, motivo } = q.ia[ctx] || { sug: {}, motivo: null });
    const ocultas = q.ocultas[ctx] || [];
    const todas = sug;
    sug = Object.fromEntries(Object.entries(sug).filter(([k]) => !ocultas.includes(k)));
    const v = q.valores;
    const cambios = Object.keys(v).filter(k => v[k] !== q.base[k]);
    const pendientes = Object.keys(sug).filter(k => v[k] !== sug[k]);
    const fid = c => `qg-${ctx}-${c}`;
    const marca = c => (v[c] !== q.base[c] ? '<span class="qg__mod">Modificado</span>' : '');
    const label = c => `<label for="${fid(c)}">${CAMPOS_Q[c]}${marca(c)}</label>`;
    const rotulo = c => `<span class="field__label" id="${fid(c)}">${CAMPOS_Q[c]}${marca(c)}</span>`;
    const hint = c => sug[c] === undefined ? '' : v[c] === sug[c]
      ? `<span class="qg__sug qg__sug--ok">${ic('i-check')}Sugerencia aplicada</span>`
      : `<div class="qg__sugw"><button type="button" class="qg__sug" data-q-sug="${c}">${ic('i-sparkles')}<span class="qg__sug-txt">Sugerido: <strong>${esc(textoSug(c, sug[c]))}</strong></span><span class="qg__aplicar">Aplicar</span></button><button type="button" class="qg__x" data-q-nosug="${c}" aria-label="Descartar sugerencia de ${CAMPOS_Q[c].toLowerCase()}" title="Descartar sugerencia">${ic('i-x')}</button></div>`;
    const campo = (c, control, cls = '') => `<div class="field qg__campo ${cls}" data-qwrap="${c}">${/^(termometro|multa|informa)$/.test(c) ? rotulo(c) : label(c)}${control}<div class="qg__hint">${hint(c)}</div></div>`;
    const select = (c, opciones) => `<div class="select"><select id="${fid(c)}" class="input" data-qf="${c}">${opciones}</select>${ic('i-chevron-down')}</div>`;
    const opcion = (valor, actual) => `<option value="${esc(valor)}"${valor === actual ? ' selected' : ''}>${esc(valor)}</option>`;
    const fecha = c => `<div class="qg__fecha"><input id="${fid(c)}" class="input" data-qf="${c}" value="${esc(v[c])}" placeholder="dd-mm-aaaa" inputmode="numeric" maxlength="10" autocomplete="off"><span class="qg__cal" title="Elegir en el calendario">${ic('i-calendar')}<input type="date" data-qf-nat="${c}" value="${isoDeGit(v[c])}" tabindex="-1" aria-hidden="true"></span></div>`;
    const radios = (c, ops) => `<div class="qg__opts" role="radiogroup" aria-labelledby="${fid(c)}">${ops.map(([val, txt]) => `<label class="qg__opt"><input type="radio" name="${fid(c)}" value="${val}" data-qf="${c}"${v[c] === val ? ' checked' : ''}><span>${txt}</span></label>`).join('')}</div>`;
    const causas = RESP_GIT[v.resp].causas;
    const optResp = ['Inelcom', 'TIGO'].map(l => `<optgroup label="Responsabilidad de ${l}">${QUIEBRE_GIT.responsabilidades.filter(r => r.lado === l).map(r => opcion(r.nombre, v.resp)).join('')}</optgroup>`).join('');
    const optCausa = (causas.includes(v.causa) ? '' : '<option value="" selected disabled>Selecciona un tipo de causa</option>') + causas.map(c => opcion(c, v.causa)).join('');
    const estado = cambios.length
      ? ['borrador', 'Borrador sin enviar']
      : q.estado === 'pendiente' ? ['pendiente', `Pendiente GIT · se carga a las ${QUIEBRE_GIT.ejecucion.proxima}`] : ['cargado', `Cargado en GIT · ${q.cuando}`];
    const banner = ocultas.length && !pendientes.length
      ? `<p class="qg__nota qg__nota--neutra">${ic('i-x')}Descartaste ${ocultas.length === 1 ? 'una sugerencia' : `${ocultas.length} sugerencias`} de NEXO AI.<button type="button" class="qg__link" data-q-sug-ver>Ver de nuevo</button></p>`
      : Object.keys(sug).length
      ? pendientes.length
        ? `<div class="qg__ai">${ic('i-sparkles')}<div class="qg__ai-txt"><strong>NEXO AI sugiere cambiar ${pendientes.length} ${pendientes.length === 1 ? 'campo' : 'campos'}</strong><span>${esc(motivo || '')}</span></div><div class="qg__ai-btns"><button type="button" class="btn btn--secondary btn--sm" data-q-sug-todo>Aplicar sugerencias</button><button type="button" class="btn btn--ghost btn--sm" data-q-nosug-todo>Descartar</button></div></div>`
        : cambios.length ? `<p class="qg__nota">${ic('i-circle-check')}Aplicaste las sugerencias de NEXO AI. Revisa los campos y envía el quiebre a GIT.</p>` : ''
      : Object.keys(todas).length ? ''
      : `<p class="qg__nota">${ic(motivo === null && P[id].detectado.resp === 'Determinar' ? 'i-info' : 'i-circle-check')}${P[id].detectado.resp === 'Determinar' ? 'NEXO AI no tiene evidencia suficiente en GIT para sugerir cambios.' : 'El quiebre es consistente con las evidencias de GIT: NEXO AI no sugiere cambios.'}</p>`;
    return `
      <details class="qg" data-qg="${id}" data-ctx="${ctx}"${q.abierto[ctx] ? ' open' : ''}>
        <summary class="qg__head">
          ${ic('i-chevron-right')}
          <span class="qg__tit">
            <span class="section-title section-title--ic">${ic('i-flag')}Quiebre en GIT${aiLabel({ que: 'Sugerencias de cambio para el quiebre según la última gestión identificada.', fuentes: 'Tareas, notas y adjuntos de GIT; quiebre actual.', reglas: 'Reglas de transición de responsabilidad · Plantilla de quiebre de la planilla JP' })}</span>
            <span class="qg__resumen">${esc(v.resp)} · ${esc(v.causa || 'Sin tipo de causa')}</span>
          </span>
          <span class="qg__badge"${pendientes.length ? '' : ' hidden'}>${ic('i-sparkles')}${pendientes.length} ${pendientes.length === 1 ? 'sugerencia' : 'sugerencias'}</span>
          <span class="qg__estado qg__estado--${estado[0]}"><span class="qg__dot" aria-hidden="true"></span>${estado[1]}</span>
        </summary>
        <div class="qg__body">
        <div class="qg__banner">${banner}</div>
        <div class="qg__grid">
          ${campo('resp', `${select('resp', optResp)}<span class="qg__lado">${tagResp(RESP_GIT[v.resp].lado)}</span>`)}
          ${campo('causa', select('causa', optCausa))}
          ${campo('comentario', `<textarea id="${fid('comentario')}" class="input" rows="2" data-qf="comentario">${esc(v.comentario)}</textarea>`, 'qg__full')}
          ${campo('accion', `<textarea id="${fid('accion')}" class="input" rows="2" data-qf="accion">${esc(v.accion)}</textarea>`, 'qg__ancho')}
          ${campo('accionFecha', fecha('accionFecha'))}
          ${campo('avance', select('avance', QUIEBRE_GIT.avance.map(a => opcion(a, v.avance)).join('')))}
          ${campo('termometro', radios('termometro', QUIEBRE_GIT.termometro.map(t => [t, t])))}
          ${campo('multa', `<div class="qg__multa">${radios('multa', [['NO', 'No'], ['SI', 'Sí']])}<input type="number" min="0" step="1000" id="${fid('valor')}" class="input" data-qf="valor" value="${esc(v.valor)}" aria-label="Valor multa" placeholder="Valor"${v.multa === 'SI' ? '' : ' disabled'}></div>`)}
          ${campo('informa', radios('informa', [['SI', 'Sí'], ['NO', 'No']]))}
        </div>
        <fieldset class="qg__grupo">
          <legend>Último contacto con el cliente</legend>
          <div class="qg__grid qg__grid--3">
            ${campo('contactoFecha', fecha('contactoFecha'))}
            ${campo('contacto', `<input id="${fid('contacto')}" class="input" data-qf="contacto" value="${esc(v.contacto)}">`)}
            ${campo('telefono', `<input type="tel" id="${fid('telefono')}" class="input" data-qf="telefono" value="${esc(v.telefono)}">`)}
          </div>
        </fieldset>
        <details class="qg__prev">
          <summary>${ic('i-chevron-right')}Ver plantilla quiebre</summary>
          <pre>${esc(textoQuiebre(v))}</pre>
        </details>
        <div class="qg__foot">
          <span class="qg__cambios">${cambios.length ? `<strong>${cambios.length}</strong> ${cambios.length === 1 ? 'cambio' : 'cambios'} sin enviar` : 'Sin cambios por enviar'}</span>
          ${cambios.length ? `<button type="button" class="btn btn--secondary" data-q-descartar>Descartar</button>` : ''}
          <button type="button" class="btn btn--primary" data-q-enviar${cambios.length ? '' : ' disabled'}>${ic('i-send')}Enviar a GIT</button>
        </div>
        <p class="caveat">La automatización carga los quiebres en GIT cada hora. Próxima ejecución: ${QUIEBRE_GIT.ejecucion.proxima}.</p>
        </div>
      </details>`;
  }

  /* Rehace el editor completo (cambios de opciones) o solo sus partes derivadas (mientras se escribe) */
  function refrescarQG(caja, { completo = false, foco = null } = {}) {
    const { qg: id, ctx } = caja.dataset;
    const tmp = document.createElement('div');
    tmp.innerHTML = editorQuiebre(id, ctx);
    const nuevo = tmp.firstElementChild;
    if (completo) {
      nuevo.open = caja.open;
      const prevAbierto = caja.querySelector('.qg__prev')?.open;
      caja.replaceWith(nuevo);
      if (prevAbierto) nuevo.querySelector('.qg__prev').open = true;
      const f = foco && (nuevo.querySelector(`[data-qf="${foco}"]:checked`) || nuevo.querySelector(`[data-qf="${foco}"]`) || nuevo.querySelector(foco));
      f?.focus();
      return;
    }
    ['.qg__head .qg__estado', '.qg__resumen', '.qg__banner', '.qg__prev pre', '.qg__foot'].forEach(sel => { caja.querySelector(sel).innerHTML = nuevo.querySelector(sel).innerHTML; });
    const b = caja.querySelector('.qg__badge'), nb = nuevo.querySelector('.qg__badge');
    b.innerHTML = nb.innerHTML; b.hidden = nb.hidden;
    caja.querySelectorAll('[data-qwrap]').forEach(w => {
      const n = nuevo.querySelector(`[data-qwrap="${w.dataset.qwrap}"]`);
      w.querySelector('.qg__hint').innerHTML = n.querySelector('.qg__hint').innerHTML;
      const l = w.querySelector(':scope > label, :scope > .field__label');
      l.innerHTML = n.querySelector(':scope > label, :scope > .field__label').innerHTML;
    });
  }

  function accionQG(t) {
    const caja = t.closest('.qg'); if (!caja) return false;
    const q = quiebreGit(caja.dataset.qg);
    const { sug } = q.ia[caja.dataset.ctx] || { sug: {} };
    const v = q.valores;
    const aplicar = c => {
      v[c] = sug[c];
      if (c === 'resp' && !RESP_GIT[v.resp].causas.includes(v.causa)) v.causa = sug.causa && RESP_GIT[v.resp].causas.includes(sug.causa) ? sug.causa : '';
    };
    const ctx = caja.dataset.ctx;
    const no = t.closest('[data-q-nosug]');
    if (no) { q.ocultas[ctx] = [...(q.ocultas[ctx] || []), no.dataset.qNosug]; refrescarQG(caja, { completo: true, foco: no.dataset.qNosug }); return true; }
    if (t.closest('[data-q-nosug-todo]')) { q.ocultas[ctx] = Object.keys(sug); refrescarQG(caja, { completo: true, foco: '[data-q-sug-ver]' }); toast('Sugerencias descartadas', 'i-x'); return true; }
    if (t.closest('[data-q-sug-ver]')) { q.ocultas[ctx] = []; refrescarQG(caja, { completo: true, foco: '[data-q-sug-todo]' }); return true; }
    const uno = t.closest('[data-q-sug]');
    const resaltar = campos => {
      const nueva = document.querySelector(`.qg[data-qg="${caja.dataset.qg}"][data-ctx="${ctx}"]`);
      campos.forEach(c => nueva?.querySelector(`[data-qwrap="${c}"]`)?.classList.add('qg__campo--ok'));
    };
    if (uno) { const c = uno.dataset.qSug; aplicar(c); refrescarQG(caja, { completo: true, foco: c }); resaltar(c === 'resp' ? ['resp', 'causa'] : [c]); return true; }
    if (t.closest('[data-q-sug-todo]')) { const cs = ['resp', ...Object.keys(sug).filter(c => c !== 'resp')].filter(c => c in sug); cs.forEach(aplicar); refrescarQG(caja, { completo: true, foco: '[data-q-enviar]' }); resaltar(cs.includes('resp') ? [...cs, 'causa'] : cs); return true; }
    if (t.closest('[data-q-descartar]')) { q.valores = { ...q.base }; refrescarQG(caja, { completo: true, foco: '[data-q-enviar]' }); toast('Cambios descartados', 'i-rotate'); return true; }
    if (t.closest('[data-q-enviar]')) {
      if (!v.causa) { toast('Elige el tipo de causa antes de enviar', 'i-alert-circle'); caja.querySelector('[data-qf="causa"]').focus(); return true; }
      const btn = t.closest('[data-q-enviar]');
      if (btn.classList.contains('is-cargando')) return true;
      btn.classList.add('is-cargando'); btn.setAttribute('aria-busy', 'true');
      btn.innerHTML = '<span class="spinner" aria-hidden="true"></span>Enviando…';
      setTimeout(() => {
        q.base = { ...v }; q.estado = 'pendiente';
        refrescarQG(caja, { completo: true, foco: '.qg__estado' });
        document.querySelector(`.qg[data-qg="${caja.dataset.qg}"][data-ctx="${ctx}"] .qg__estado`)?.classList.add('qg__estado--ok');
        toast(`Quiebre enviado. Se carga en GIT a las ${QUIEBRE_GIT.ejecucion.proxima}.`, 'i-send');
      }, reducido() ? 0 : 800);
      return true;
    }
    return false;
  }

  function inputQG(e) {
    const nat = e.target.closest('[data-qf-nat]');
    if (nat) {
      if (!nat.value) return;
      quiebreGit(nat.closest('.qg').dataset.qg).valores[nat.dataset.qfNat] = fechaGit(nat.value);
      refrescarQG(nat.closest('.qg'), { completo: true, foco: nat.dataset.qfNat });
      return;
    }
    const el = e.target.closest('[data-qf]'); if (!el) return;
    const caja = el.closest('.qg');
    const q = quiebreGit(caja.dataset.qg);
    const c = el.dataset.qf;
    q.valores[c] = el.value;
    if (c === 'resp' && !RESP_GIT[el.value].causas.includes(q.valores.causa)) q.valores.causa = '';
    if (c === 'resp' || c === 'multa') refrescarQG(caja, { completo: true, foco: c });
    else refrescarQG(caja);
  }

  /* Vista rápida de proyecto (Auditor y Continuidad) */
  function abrirVistaPrevia(id) {
    const p = P[id];
    $$('.row.is-open').forEach(r => r.classList.remove('is-open'));
    $(`.row[data-preview="${id}"]`)?.classList.add('is-open');
    const faltan = p.validaciones.filter(v => v.estado !== 'cumple');
    const cumplen = p.validaciones.length - faltan.length;
    const check = v => `
      <li>
        <span class="checks__icon checks__icon--${v.estado}">${ic(ICONO_VAL[v.estado])}</span>
        <div><div class="checks__title">${esc(v.titulo)}</div><div class="muted">${esc(v.detalle)}</div></div>
        <span class="checks__state ${TEXTO_VAL[v.estado][1]}">${TEXTO_VAL[v.estado][0]}</span>
      </li>`;
    const mismo = p.reportado.quiebre === p.detectado.quiebre;
    abrirModal({
      ruta: `<span>${esc(p.flujo)}</span><span class="modal__sep" aria-hidden="true">/</span><a class="modal__id" href="#/proyecto/${id}/resumen">${ic('i-briefcase')}${id}</a>`,
      abrir: '',
      titulo: p.tituloAccion || p.kanban?.accion || p.detectado.quiebre,
      cuerpo: `
        <section class="modal__sec">
          <h3 class="section-title section-title--ic">${ic('i-target')}Próxima acción</h3>
          <p class="modal__lead">${esc(p.accion)}</p>
          ${CORREOS[id] ? `<div class="modal__acciones"><button type="button" class="btn btn--primary btn--sm" data-escalar="${id}">${ic('i-mail')}Generar correo</button></div>` : ''}
        </section>
        <section class="modal__sec">
          <div class="modal__sec-head"><h3 class="section-title section-title--ic">${ic('i-activity')}Diagnóstico</h3>${aiLabel({ que: 'Diagnóstico de la responsabilidad efectiva.', fuentes: 'GIT (tareas, notas y adjuntos) y quiebre de NEXO.', reglas: p.reglas.join(' · ') })}</div>
          <p>${esc(p.diagnostico)}</p>
        </section>
        ${editorQuiebre(id, 'm', sugerenciasIA(p), motivoIA(p))}
        <section class="modal__sec">
          <h3 class="section-title section-title--ic">${ic('i-shield-check')}Validaciones de auditoría</h3>
          <ul class="checks">${p.validaciones.map(check).join('')}</ul>
        </section>`,
      lado: `
        <a class="btn btn--primary modal__ver" href="#/proyecto/${id}/resumen">${ic('i-briefcase')}Ver proyecto completo${ic('i-arrow-right')}</a>
        <div class="modal__estado">${tagResultado(p.resultado, true)}<span class="muted">${esc(p.motivo)}</span></div>
        <section class="modal__card">
          <h3 class="section-title">Detalles</h3>
          <dl class="props">
            ${prop('Responsable actual', tagResp(p.detectado.resp))}
            ${prop('Quiebre en NEXO', `${tagResp(p.reportado.resp)}<span>${esc(p.reportado.quiebre)}</span>`)}
            ${mismo || p.detectado.resp === 'Determinar' ? '' : prop('Quiebre detectado', esc(p.detectado.quiebre))}
            ${prop('Cliente', esc(p.cliente))}
            ${prop('Servicio', esc(p.servicio))}
            ${prop('Jefe de proyecto', esc(p.jp))}
            ${prop('En Cierre Cliente', `${p.diasCC} días`)}
            ${prop('Tareas abiertas', p.tareasAbiertas)}
            ${prop('Documentos', p.documentos)}
          </dl>
        </section>
        <details class="modal__card modal__fold">
          <summary>Situación por flujo${ic('i-chevron-right')}</summary>
          <dl class="props">${p.flujos.map(f => prop(esc(f.flujo), `<span>${esc(f.situacion)}</span>${tagResp(f.resp)}`)).join('')}</dl>
        </details>
        ${actividad(p, true)}`,
    });
  }

  /* Explicación de la etiqueta ✦ IA */
  let aiBoton = null;
  function abrirAi(btn) {
    const info = AI[btn.dataset.ai];
    const pop = $('#ai-pop');
    if (aiBoton === btn) { cerrarAi(); return; }
    cerrarAi();
    pop.innerHTML = `
      <div class="ai-pop__title">${ic('i-sparkles')}Generado por NEXO AI</div>
      <dl>
        <div><dt>Qué es</dt><dd>${esc(info.que)}</dd></div>
        <div><dt>Fuentes consultadas</dt><dd>${esc(info.fuentes)}</dd></div>
        ${info.reglas ? `<div><dt>Reglas aplicadas</dt><dd>${esc(info.reglas)}</dd></div>` : ''}
        <div><dt>Último análisis</dt><dd>${ANALISIS.fecha} a las ${ANALISIS.hora}</dd></div>
      </dl>`;
    pop.hidden = false;
    const r = btn.getBoundingClientRect();
    const w = pop.offsetWidth, h = pop.offsetHeight;
    let left = Math.min(r.left, innerWidth - w - 16);
    let top = r.bottom + 8;
    if (top + h > innerHeight - 16) top = r.top - h - 8;
    pop.style.left = `${Math.max(16, left)}px`; pop.style.top = `${Math.max(16, top)}px`;
    btn.setAttribute('aria-expanded', 'true');
    aiBoton = btn;
  }
  function cerrarAi() {
    $('#ai-pop').hidden = true;
    if (aiBoton) aiBoton.setAttribute('aria-expanded', 'false');
    aiBoton = null;
  }

  /* Sidebar: expandido por defecto en el prototipo para mostrar las pestañas nuevas */
  function setSidebar(contraido) {
    document.body.classList.toggle('sb-collapsed', contraido);
    const b = $('#sidebar-toggle');
    b.setAttribute('aria-expanded', String(!contraido));
    b.setAttribute('aria-label', contraido ? 'Expandir menú' : 'Contraer menú');
    $$('.sidenav__link').forEach(a => { a.title = contraido ? $('.sidenav__label', a).textContent : ''; });
    store.set('nexoai-sb', contraido ? '1' : '0');
  }

  /* --- Eventos (delegados) --- */
  document.addEventListener('click', e => {
    const t = e.target;
    const ai = t.closest('[data-ai]');
    if (ai) { e.stopPropagation(); if (ai.closest('summary')) e.preventDefault(); abrirAi(ai); return; }
    if (!t.closest('#ai-pop')) cerrarAi();

    const soon = t.closest('[data-soon]');
    if (soon) { e.preventDefault(); toast('Este módulo de NEXO no forma parte de NEXO AI.', 'i-info'); return; }

    const copy = t.closest('[data-copy]');
    if (copy) { const c = COPIAS[copy.dataset.copy]; copiar(c.texto, c.aviso); confirmarCopia(copy); return; }
    if (t.closest('[data-copiar-correo]')) { confirmarCopia(t.closest('[data-copiar-correo]')); copiar(`Asunto: ${$('#mail-asunto').value}\n\n${$('#mail-cuerpo').value}`, 'Correo copiado al portapapeles'); return; }

    const esc_ = t.closest('[data-escalar]');
    if (esc_) { e.stopPropagation(); abrirEscalamiento(esc_.dataset.escalar); return; }
    if (t.closest('[data-limpiar-chat]')) { chat().length = 0; render(); return; }
    if (t.closest('[data-ampliar-chat]')) { ampliarChat(); return; }
    if (t.closest('[data-ocultar-chat]')) { ocultarChat(true); return; }
    if (t.closest('[data-mostrar-chat]')) { ocultarChat(false); return; }
    const ask = t.closest('[data-ask]');
    if (ask) { preguntar(ask.dataset.ask); return; }
    const cal = t.closest('.qg [data-qf-nat]');
    if (cal) { try { cal.showPicker?.(); } catch (err) { /* el navegador abre su propio selector */ } return; }
    if (accionQG(t)) return;
    const peF = t.closest('[data-pe-f]');
    if (peF) {
      const [clave, valor] = peF.dataset.peF.split(/:(.*)/s);
      state.pe[clave] = valor;
      refrescarCarteraEq(peF.dataset.peF);
      return;
    }
    const peA = t.closest('[data-pe-abrir]');
    if (peA) { const v = peA.dataset.peAbrir; abrirCarteraEq(v === 'todos' ? {} : { sit: v }); return; }
    const peC = t.closest('[data-pe-cat]');
    if (peC) { abrirCarteraEq({ cat: peC.dataset.peCat }); return; }
    if (t.closest('[data-movimientos]')) { abrirMovimientos(); return; }
    const jp = t.closest('[data-jp]');
    if (jp) { abrirJP(jp.dataset.jp); return; }
    const irCont = t.closest('[data-ir-cont]');
    if (irCont) { state.cont = { flujo: 'todos', jp: irCont.dataset.irCont }; ir('#/continuidad'); return; }
    if (t.closest('[data-copiar-msg]')) { confirmarCopia(t.closest('[data-copiar-msg]')); copiar($('#msg-jp').value, 'Mensaje copiado al portapapeles'); return; }
    const prev = t.closest('[data-preview]');
    if (prev) { abrirVistaPrevia(prev.dataset.preview); return; }
    const go = t.closest('[data-go]');
    if (go) { ir(go.dataset.go); return; }

    const filtro = t.closest('[data-filtro]');
    if (filtro) { state.auditor.filtro = filtro.dataset.filtro; refrescarAuditor(); return; }
    const flujo = t.closest('[data-flujo]');
    if (flujo) {
      state.cont.flujo = flujo.dataset.flujo;
      $('#board').innerHTML = tableroHtml();
      $$('[data-flujo]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.flujo === state.cont.flujo)));
      return;
    }
    if (t.closest('#modal-close') || t.closest('#modal a[href]')) cerrarModal();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!$('#ai-pop').hidden) cerrarAi(); else cerrarModal(); }
    if (e.key === 'Tab' && !$('#modal-backdrop').hidden && $('#ai-pop').hidden) retenerFoco(e);
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('tr.row')) { e.preventDefault(); e.target.click(); }
  });
  document.addEventListener('input', e => {
    if (e.target.closest('.qg [data-qf], .qg [data-qf-nat]')) { inputQG(e); return; }
    if (e.target.matches('[data-borrador]')) state.borradores[e.target.dataset.borrador] = { asunto: $('#mail-asunto').value, cuerpo: $('#mail-cuerpo').value };
    if (e.target.matches('[data-filtro-q]')) { state.auditor.q = e.target.value; refrescarAuditor(); }
  });
  document.addEventListener('change', e => {
    if (e.target.matches('[data-filtro-jp]')) { state.auditor.jp = e.target.value; refrescarAuditor(); }
    if (e.target.matches('[data-cont-jp]')) { state.cont.jp = e.target.value; $('#board').innerHTML = tableroHtml(); }
  });
  document.addEventListener('click', e => {
    const d = e.target.closest('summary')?.parentElement;
    if (!d || d.tagName !== 'DETAILS' || d.open || e.target.closest('[data-ai]')) return;
    d.classList.add('details--abre');
    setTimeout(() => d.classList.remove('details--abre'), 300);
  }, true);
  document.addEventListener('toggle', e => {
    if (!e.target.matches?.('details.qg')) return;
    quiebreGit(e.target.dataset.qg).abierto[e.target.dataset.ctx] = e.target.open;
  }, true);
  $('#main').addEventListener('scroll', cerrarAi);
  $('#modal').addEventListener('scroll', cerrarAi, true);
  /* Cierra solo si el clic empieza fuera del modal (no al seleccionar texto y soltar afuera) */
  $('#modal-backdrop').addEventListener('mousedown', e => { if (e.target.id === 'modal-backdrop') { e.preventDefault(); cerrarModal(); } });
  window.addEventListener('resize', cerrarAi);

  $('#rol').addEventListener('change', e => { setRol(e.target.value); state.origen = null; ir(`#/${inicio()}`); });
  $('#sidebar-toggle').addEventListener('click', () => setSidebar(!document.body.classList.contains('sb-collapsed')));
  window.addEventListener('hashchange', render);

  /* --- Inicio --- */
  setSidebar(store.get('nexoai-sb', '0') === '1');
  setRol(state.rol);
  render();
})();
