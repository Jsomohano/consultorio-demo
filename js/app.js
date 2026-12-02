/* Demo del consultorio dental. Sin servidor: todo se guarda en localStorage. */
(function () {
  'use strict';

  var D = window.DATOS;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* ---------- Fechas y horas ---------- */
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var key = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var parse = function (k) { var p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  var addDays = function (k, n) { var d = parse(k); d.setDate(d.getDate() + n); return key(d); };
  var todayKey = function () { return key(new Date()); };
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var mes3 = function (d) { return MESES[d.getMonth()].slice(0, 3); };
  var longDate = function (k) { var d = parse(k); return DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear(); };
  var shortDate = function (k) { var d = parse(k); return d.getDate() + ' ' + mes3(d); };
  var t12 = function (hhmm) {
    var p = hhmm.split(':').map(Number), h = p[0], ap = h >= 12 ? 'pm' : 'am';
    h = h % 12 || 12; return h + ':' + pad(p[1]) + ' ' + ap;
  };
  var toMin = function (hhmm) { var p = hhmm.split(':').map(Number); return p[0] * 60 + p[1]; };
  var fromMin = function (n) { return pad(Math.floor(n / 60)) + ':' + pad(n % 60); };
  var START = 9 * 60, CLOSE = 19 * 60;
  var SLOTS = []; for (var m = START; m < CLOSE; m += 30) SLOTS.push(m);
  var weekStart = function (k) { var dow = (parse(k).getDay() + 6) % 7; return addDays(k, -dow); };

  /* ---------- Íconos ---------- */
  var P = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17.5 14c2.6 0 4 1.8 4 4.5"/>',
    bell: '<path d="M6 17v-6a6 6 0 1112 0v6l1.5 2h-15z"/><path d="M10 21a2 2 0 004 0"/>',
    cam: '<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    left: '<path d="M15 6l-6 6 6 6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>',
    chat: '<path d="M4 20l1.3-4.2A8 8 0 1112 20a8 8 0 01-3.8-1z"/>',
    insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".8" fill="currentColor"/>',
    spark: '<path d="M12 3l2 5.5L19.5 10 14 12l-2 5.5L10 12 4.5 10 10 8.5z"/><path d="M19 16v4M17 18h4"/>',
    img: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>'
  };
  var ic = function (n) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + P[n] + '</svg>'; };
  var TOOTH = '<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="#0E7C7B" d="M30 14C19 14 12 25 13 41c1 14 8 20 11 37 1 8 7 12 12 3 4-9 6-17 14-17s10 8 14 17c5 9 11 5 12-3 3-17 10-23 11-37 1-16-6-27-17-27-8 0-13 6-20 6s-12-6-20-6z"/></svg>';

  /* ---------- Datos ---------- */
  var KEY = 'consultorio-demo-v1';
  function saveS(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* sin espacio o modo privado */ } }
  function reseed() { var s = D.crearDatos(todayKey()); saveS(s); return s; }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 1 && s.seedDay === todayKey()) return s;
    } catch (e) { /* datos dañados: se reinician */ }
    return reseed();
  }
  var S = load();
  var persist = function () { saveS(S); };
  var newId = function (p) { return p + (S.nextId++); };

  var pat = function (id) { return S.patients.filter(function (p) { return p.id === id; })[0]; };
  var apptById = function (id) { return S.appts.filter(function (a) { return a.id === id; })[0]; };
  var active = function (a) { return a.status !== 'cancelada'; };
  var apptsOn = function (k) {
    return S.appts.filter(function (a) { return a.date === k; }).sort(function (a, b) { return a.time.localeCompare(b.time); });
  };
  var fmtPhone = function (d) { d = String(d || '').replace(/\D/g, '').slice(-10); return d.length === 10 ? d.slice(0, 2) + ' ' + d.slice(2, 6) + ' ' + d.slice(6) : d; };
  var initials = function (n) { return n.split(' ').filter(Boolean).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase(); };
  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var waLink = function (phone, text) {
    var d = String(phone || '').replace(/\D/g, '').slice(-10);
    return 'https://wa.me/52' + d + (text ? '?text=' + encodeURIComponent(text) : '');
  };

  function check(date, time, dur, ignoreId) {
    var s = toMin(time), e = s + dur;
    if (e > CLOSE) return { fuera: true };
    var hit = S.appts.filter(function (x) {
      return x.id !== ignoreId && active(x) && x.date === date && toMin(x.time) < e && toMin(x.time) + x.dur > s;
    })[0];
    return hit ? { appt: hit } : null;
  }
  function checkMsg(c) {
    if (c.fuera) return 'Esa cita terminaría después de las 7:00 pm. Elige una hora más temprano.';
    var a = c.appt, p = pat(a.patientId);
    return 'Esa hora ya está ocupada: ' + p.name + ' a las ' + t12(a.time) + ' (' + a.reason + '). Elige otra hora.';
  }
  function libres(date) {
    var as = apptsOn(date).filter(active), n = 0;
    SLOTS.forEach(function (m) {
      if (!as.some(function (a) { return toMin(a.time) <= m && toMin(a.time) + a.dur > m; })) n++;
    });
    return n;
  }
  var tomorrowPending = function () {
    return apptsOn(addDays(todayKey(), 1)).filter(function (a) { return active(a) && !a.reminded; });
  };

  /* ---------- Estado de la interfaz ---------- */
  var tab = 'hoy';
  var stack = [];
  var agenda = { mode: 'semana', ref: todayKey() };
  var F = null;            // formulario de nueva cita
  var sheet = null;        // hoja inferior abierta
  var awaiting = null;     // recordatorio que se está enviando
  var queue = [];          // recordatorios en fila (Enviar todos)
  var openIdea = null;
  var pq = '';             // búsqueda de pacientes

  var TABS = [
    { id: 'hoy', label: 'Hoy', icon: 'home' },
    { id: 'agenda', label: 'Agenda', icon: 'cal' },
    { id: 'pacientes', label: 'Pacientes', icon: 'users' },
    { id: 'recordatorios', label: 'Recordatorios', icon: 'bell' },
    { id: 'contenido', label: 'Contenido', icon: 'cam' }
  ];

  function header(o) {
    var left = o.back
      ? '<button class="back" data-act="back">' + ic('left') + '<span>Atrás</span></button>'
      : '<div class="brand" data-act="brand">' + TOOTH + '<span>Consultorio</span></div>';
    return '<div class="top-row">' + left + (o.right || '') + '</div>' +
      '<h1>' + esc(o.title) + '</h1>' + (o.sub ? '<p class="sub">' + esc(o.sub) + '</p>' : '');
  }
  var pill = function (a) {
    var map = { 'pendiente': ['pendiente', 'Pendiente'], 'en curso': ['curso', 'En curso'], 'terminada': ['terminada', 'Terminada'], 'cancelada': ['cancelada', 'Cancelada'] };
    var m = map[a.status];
    return '<span class="pill ' + m[0] + '">' + (a.status === 'terminada' ? ic('check') : '') + m[1] + '</span>';
  };
  var stCls = function (a) { return a.status === 'en curso' ? 'curso' : a.status; };

  // withDate: muestra la fecha; ownPage: en la ficha del paciente no se repite su nombre.
  function apptRow(a, withDate, ownPage) {
    var p = pat(a.patientId);
    var main = ownPage ? esc(a.reason) : esc(p.name);
    var second = ownPage ? esc(a.detail) : esc(a.reason) + (a.detail ? ' · ' + esc(a.detail) : '');
    return '<li><button class="appt st-' + stCls(a) + '" data-act="appt" data-id="' + a.id + '">' +
      '<div class="at"><b>' + t12(a.time) + '</b>' + (withDate ? '<small>' + shortDate(a.date) + '</small>' : '') + '</div>' +
      '<div class="ai"><b>' + main + '</b><span>' + second + '</span></div>' +
      '<div class="as">' + pill(a) + '</div></button></li>';
  }

  /* ---------- Pantallas ---------- */
  function vHoy() {
    var t = todayKey(), list = apptsOn(t);
    var pend = tomorrowPending().length;
    var tmAll = apptsOn(addDays(t, 1)).filter(active).length;
    var hr = new Date().getHours();
    var saludo = hr < 12 ? 'Buenos días' : hr < 19 ? 'Buenas tardes' : 'Buenas noches';
    var h = '';
    if (pend > 0) {
      var tit = pend === tmAll ? 'Mañana tienes ' + pend + (pend === 1 ? ' cita' : ' citas') : 'Te faltan ' + pend + (pend === 1 ? ' recordatorio' : ' recordatorios') + ' de mañana';
      h += '<button class="alert-card" data-act="tab" data-tab="recordatorios"><div class="alert-ico">' + ic('bell') + '</div>' +
        '<div><b>' + tit + '</b><span>Toca para enviar recordatorios</span></div>' + ic('chev') + '</button>';
    } else if (tmAll > 0) {
      h += '<div class="ok-card">' + ic('check') + 'Los recordatorios de mañana ya se enviaron</div>';
    }
    h += '<h2 class="sec">Citas de hoy</h2>';
    if (!list.length) {
      h += '<div class="card empty"><b>Hoy no tienes citas</b><p>Aprovecha para descansar o agenda una nueva.</p>' +
        '<button class="btn primary" data-act="nueva">' + ic('plus') + 'Nueva cita</button></div>';
    } else {
      h += '<ul class="appt-list">' + list.map(function (a) { return apptRow(a); }).join('') + '</ul>';
    }
    return { head: header({ title: saludo, sub: cap(longDate(t)) }), body: h };
  }

  function vAgenda() {
    var t = todayKey(), h = '';
    h += '<div class="seg"><button class="' + (agenda.mode === 'semana' ? 'on' : '') + '" data-act="ag-mode" data-mode="semana">Semana</button>' +
      '<button class="' + (agenda.mode === 'mes' ? 'on' : '') + '" data-act="ag-mode" data-mode="mes">Mes</button></div>';
    var label;
    if (agenda.mode === 'semana') {
      var s = weekStart(agenda.ref), e = addDays(s, 6), ds = parse(s), de = parse(e);
      label = ds.getDate() + (ds.getMonth() !== de.getMonth() ? ' ' + mes3(ds) : '') + ' – ' + de.getDate() + ' ' + mes3(de) + ' ' + de.getFullYear();
    } else {
      var dr = parse(agenda.ref); label = cap(MESES[dr.getMonth()]) + ' ' + dr.getFullYear();
    }
    h += '<div class="nav-row"><button class="round" data-act="ag-prev" aria-label="Anterior">' + ic('left') + '</button>' +
      '<div class="lbl">' + label + '</div><button class="round" data-act="ag-next" aria-label="Siguiente">' + ic('chev') + '</button></div>';

    if (agenda.mode === 'semana') {
      h += '<div class="wk-list">';
      for (var i = 0; i < 7; i++) {
        var k = addDays(weekStart(agenda.ref), i), d = parse(k), as = apptsOn(k).filter(active), lib = libres(k);
        h += '<button class="wk-day' + (k === t ? ' today' : '') + '" data-act="dia" data-date="' + k + '">' +
          '<div class="wk-date"><span>' + DIAS[d.getDay()].slice(0, 3) + '</span><b>' + d.getDate() + '</b></div><div class="wk-body">';
        if (!as.length) h += '<div class="none">Sin citas</div>';
        as.forEach(function (a) {
          h += '<div class="blk ' + (a.status === 'terminada' ? 'terminada' : '') + '"><b>' + t12(a.time) + '</b><span>' + esc(pat(a.patientId).name) + '</span></div>';
        });
        h += '<div class="libres">' + lib + (lib === 1 ? ' horario libre' : ' horarios libres') + '</div></div></button>';
      }
      h += '</div>';
    } else {
      var first = parse(agenda.ref); first.setDate(1);
      var fk = key(first), cur = weekStart(fk), mon = first.getMonth();
      h += '<div class="month"><div class="mgrid">' + ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(function (x) { return '<div class="mh">' + x + '</div>'; }).join('');
      for (var n = 0; n < 42; n++) {
        var ck = addDays(cur, n), cd = parse(ck);
        if (n >= 35 && cd.getMonth() !== mon) break;
        var cnt = apptsOn(ck).filter(active).length;
        h += '<button class="mc' + (cd.getMonth() !== mon ? ' out' : '') + (ck === t ? ' today' : '') + '" data-act="dia" data-date="' + ck + '">' +
          cd.getDate() + (cnt ? '<span class="n">' + cnt + '</span>' : '') + '</button>';
      }
      h += '</div></div><p class="hint">Toca un día para ver su detalle.</p>';
    }
    var right = '<button class="chip-btn" data-act="ag-hoy">Hoy</button>';
    return { head: header({ title: 'Agenda', right: right }), body: h };
  }

  function vDia(date) {
    var as = apptsOn(date).filter(active), cells = '';
    SLOTS.forEach(function (m, i) { cells += '<div class="tl" style="grid-row:' + (i + 1) + '">' + t12(fromMin(m)) + '</div>'; });
    SLOTS.forEach(function (m, i) {
      var cov = as.some(function (a) { return toMin(a.time) <= m && toMin(a.time) + a.dur > m; });
      if (!cov) cells += '<button class="free-slot" style="grid-row:' + (i + 1) + '" data-act="free-slot" data-date="' + date + '" data-time="' + fromMin(m) + '">Libre</button>';
    });
    as.forEach(function (a) {
      var i = (toMin(a.time) - START) / 30, n = a.dur / 30;
      cells += '<button class="blk-appt ' + stCls(a) + '" style="grid-row:' + (i + 1) + ' / span ' + n + '" data-act="appt" data-id="' + a.id + '">' +
        '<b>' + esc(pat(a.patientId).name) + '</b><span>' + t12(a.time) + ' · ' + esc(a.reason) + (a.detail ? ' · ' + esc(a.detail) : '') + '</span></button>';
    });
    var lib = libres(date);
    var sub = as.length + (as.length === 1 ? ' cita' : ' citas') + ' · ' + lib + (lib === 1 ? ' horario libre' : ' horarios libres');
    return {
      head: header({ title: cap(DIAS[parse(date).getDay()]) + ' ' + parse(date).getDate(), sub: cap(MESES[parse(date).getMonth()]) + ' de ' + parse(date).getFullYear() + ' · ' + sub, back: true }),
      body: '<div class="tl-grid">' + cells + '</div>'
    };
  }

  /* --- Nueva cita --- */
  function openNueva(o) {
    o = o || {};
    F = { patientId: o.patientId || null, creating: false, name: '', phone: '', q: '', date: o.date || todayKey(), time: o.time || '', reason: 'Revisión', dur: D.DUR['Revisión'], error: '' };
    sheet = null;
    stack.push({ name: 'nueva' });
    render();
  }
  function resultsHtml() {
    var q = norm(F.q.trim());
    var list = S.patients.slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'es'); })
      .filter(function (p) { return !q || norm(p.name).indexOf(q) >= 0 || p.phone.indexOf(q.replace(/\s/g, '')) >= 0; });
    if (!list.length) return '<div class="res none">No encontré a nadie con ese nombre</div>';
    return list.map(function (p) {
      return '<button class="res" data-act="pick-pat" data-id="' + p.id + '"><div class="avatar">' + initials(p.name) + '</div><div><b>' + esc(p.name) + '</b><span>' + fmtPhone(p.phone) + '</span></div></button>';
    }).join('');
  }
  function patSection() {
    if (F.patientId) {
      var p = pat(F.patientId);
      return '<div class="chosen"><div class="avatar">' + initials(p.name) + '</div><div><b>' + esc(p.name) + '</b><span>' + fmtPhone(p.phone) + '</span></div>' +
        '<button class="link" data-act="change-pat">Cambiar</button></div>';
    }
    if (F.creating) {
      return '<input id="f-name" class="inp" placeholder="Nombre del paciente" autocomplete="off" value="' + esc(F.name) + '">' +
        '<input id="f-phone" class="inp" type="tel" inputmode="tel" placeholder="Teléfono (10 dígitos)" autocomplete="off" value="' + esc(F.phone) + '">' +
        '<button class="link" data-act="cancel-new">Mejor buscar en la lista</button>';
    }
    return '<input id="f-q" class="inp" type="search" placeholder="Buscar paciente por nombre" autocomplete="off" value="' + esc(F.q) + '">' +
      '<div id="f-results" class="results">' + resultsHtml() + '</div>' +
      '<button class="btn secondary small" data-act="new-pat">' + ic('plus') + 'Paciente nuevo</button>';
  }
  function timeGrid(date, dur, sel, ignoreId) {
    if (!date) return '<p class="hint" style="grid-column:1/-1">Elige primero la fecha.</p>';
    return SLOTS.map(function (m) {
      var t = fromMin(m), c = check(date, t, dur, ignoreId);
      return '<button type="button" class="slot' + (t === sel ? ' sel' : '') + (c ? ' busy' : '') + '" data-act="pick-time" data-time="' + t + '">' +
        t12(t) + (c ? '<small>' + (c.fuera ? 'No cabe' : 'Ocupada') + '</small>' : '') + '</button>';
    }).join('');
  }
  function reasonChips(sel) {
    return D.MOTIVOS.map(function (r) { return '<button type="button" class="chip' + (r === sel ? ' sel' : '') + '" data-act="pick-reason" data-r="' + r + '">' + r + '</button>'; }).join('');
  }
  function durChips(sel) {
    return [[30, '30 minutos'], [60, '1 hora']].map(function (d) {
      return '<button type="button" class="chip' + (d[0] === sel ? ' sel' : '') + '" data-act="pick-dur" data-d="' + d[0] + '">' + d[1] + '</button>';
    }).join('');
  }
  function formMsg() {
    var m = F.error;
    if (!m && F.time && F.date) { var c = check(F.date, F.time, F.dur); if (c) m = checkMsg(c); }
    return m ? '<div class="err" role="alert">' + esc(m) + '</div>' : '';
  }
  function refreshForm() {
    $('#f-slots').innerHTML = timeGrid(F.date, F.dur, F.time);
    $('#f-reasons').innerHTML = reasonChips(F.reason);
    $('#f-dur').innerHTML = durChips(F.dur);
    $('#f-msg').innerHTML = formMsg();
  }
  function vNueva() {
    var body = '<div class="form"><div class="lbl">Paciente</div><div id="f-pat">' + patSection() + '</div>' +
      '<div class="lbl">Motivo</div><div id="f-reasons" class="chips">' + reasonChips(F.reason) + '</div>' +
      '<div class="lbl">Duración</div><div id="f-dur" class="chips">' + durChips(F.dur) + '</div>' +
      '<div class="lbl">Fecha</div><input id="f-date" class="inp" type="date" value="' + esc(F.date) + '">' +
      '<div class="quick"><button data-act="date-quick" data-d="0">Hoy</button><button data-act="date-quick" data-d="1">Mañana</button></div>' +
      '<div class="lbl">Hora</div><div id="f-slots" class="slots">' + timeGrid(F.date, F.dur, F.time) + '</div>' +
      '<div id="f-msg" class="msg">' + formMsg() + '</div></div>';
    return { head: header({ title: 'Nueva cita', back: true }), body: body, bar: '<button class="btn primary" data-act="guardar-cita">Guardar cita</button>' };
  }
  function guardarCita() {
    var pid = F.patientId;
    if (!pid) {
      if (F.creating && F.name.trim()) {
        var ph = F.phone.replace(/\D/g, '').slice(-10);
        var np = { id: newId('p'), first: F.name.trim().split(/\s+/)[0], name: F.name.trim(), phone: ph, note: '' };
        S.patients.push(np); pid = np.id;
      } else { F.error = F.creating ? 'Escribe el nombre del paciente.' : 'Elige un paciente o crea uno nuevo.'; $('#f-msg').innerHTML = formMsg(); return; }
    }
    if (!F.date) { F.error = 'Elige la fecha de la cita.'; $('#f-msg').innerHTML = formMsg(); return; }
    if (!F.time) { F.error = 'Elige una hora para la cita.'; $('#f-msg').innerHTML = formMsg(); return; }
    var c = check(F.date, F.time, F.dur);
    if (c) { F.error = ''; $('#f-msg').innerHTML = formMsg(); return; }
    S.appts.push({ id: newId('a'), patientId: pid, date: F.date, time: F.time, reason: F.reason, detail: '', dur: F.dur, status: 'pendiente', reminded: false });
    persist();
    var p = pat(pid), when = F.date === todayKey() ? 'hoy' : F.date === addDays(todayKey(), 1) ? 'mañana' : shortDate(F.date);
    F = null; stack.pop(); render(); toast('Cita guardada: ' + p.first + ', ' + when);
  }

  /* --- Pacientes --- */
  function patientsList() {
    var q = norm(pq.trim());
    var list = S.patients.slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'es'); })
      .filter(function (p) { return !q || norm(p.name).indexOf(q) >= 0 || p.phone.indexOf(q.replace(/\s/g, '')) >= 0; });
    if (!list.length) return '<div class="card empty"><b>No encontré a nadie</b><p>Revisa cómo escribiste el nombre.</p></div>';
    var out = '', letter = '', open = false;
    list.forEach(function (p) {
      var l = norm(p.name).charAt(0).toUpperCase();
      if (l !== letter) { if (open) out += '</div>'; letter = l; out += '<div class="alpha">' + l + '</div><div class="plist">'; open = true; }
      out += '<button class="res" data-act="pac" data-id="' + p.id + '"><div class="avatar">' + initials(p.name) + '</div><div><b>' + esc(p.name) + '</b><span>' + fmtPhone(p.phone) + '</span></div><span class="chev">' + ic('chev') + '</span></button>';
    });
    return out + '</div>';
  }
  function vPacientes() {
    return {
      head: header({ title: 'Pacientes', sub: S.patients.length + ' pacientes' }),
      body: '<div class="search-wrap"><input id="p-search" class="inp" type="search" placeholder="Buscar paciente" autocomplete="off" value="' + esc(pq) + '"></div><div id="p-list">' + patientsList() + '</div>'
    };
  }
  function vPaciente(id) {
    var p = pat(id);
    var all = S.appts.filter(function (a) { return a.patientId === id; });
    var up = all.filter(function (a) { return a.status === 'pendiente' || a.status === 'en curso'; }).sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
    var past = all.filter(function (a) { return up.indexOf(a) < 0; }).sort(function (a, b) { return (b.date + b.time).localeCompare(a.date + a.time); });
    var h = '<div class="pbox"><div class="avatar">' + initials(p.name) + '</div><h2>' + esc(p.name) + '</h2><p>' + (fmtPhone(p.phone) || 'Sin teléfono') + '</p></div>' +
      '<div class="pactions">' +
      (p.phone ? '<a class="btn wa" href="' + waLink(p.phone) + '" target="_blank" rel="noopener">' + ic('chat') + 'Escribir por WhatsApp</a>' : '') +
      '<button class="btn primary" data-act="nueva-pac" data-id="' + p.id + '">' + ic('plus') + 'Agendar cita</button></div>' +
      '<h2 class="sec">Nota</h2><textarea id="p-note" class="inp" placeholder="Escribe una nota sobre este paciente">' + esc(p.note) + '</textarea><div id="note-ok" class="note-ok"></div>' +
      '<h2 class="sec">Próximas citas</h2>' +
      (up.length ? '<ul class="appt-list">' + up.map(function (a) { return apptRow(a, true, true); }).join('') + '</ul>' : '<div class="card"><span style="color:var(--muted)">No tiene citas próximas.</span></div>') +
      '<h2 class="sec">Citas pasadas</h2>' +
      (past.length ? '<ul class="appt-list">' + past.map(function (a) { return apptRow(a, true, true); }).join('') + '</ul>' : '<div class="card"><span style="color:var(--muted)">Todavía no hay citas pasadas.</span></div>');
    return { head: header({ title: p.first, back: true }), body: h };
  }

  /* --- Recordatorios --- */
  function msgRec(a) {
    var p = pat(a.patientId);
    return 'Hola ' + p.first + ', te recordamos tu cita mañana ' + DIAS[parse(a.date).getDay()] + ' a las ' + t12(a.time) + ' en el consultorio. ¿Nos confirmas? Gracias.';
  }
  function vRecordatorios() {
    var tm = addDays(todayKey(), 1), list = apptsOn(tm).filter(active);
    var pend = list.filter(function (a) { return !a.reminded; });
    var h = '';
    if (queue.length && !awaiting) {
      var nx = apptById(queue[0]);
      h += '<div class="queue"><p><b>Listo.</b> Quedan ' + queue.length + ' por enviar. Siguiente: ' + esc(pat(nx.patientId).first) + '.</p>' +
        '<button class="btn primary small" data-act="rec-next">Enviar siguiente</button>' +
        '<button class="btn outline small" data-act="rec-stop">Dejar el resto para después</button></div>';
    }
    if (!list.length) {
      h += '<div class="card empty"><b>Mañana no tienes citas</b><p>No hay recordatorios por enviar.</p></div>';
    } else {
      if (pend.length > 1 && !queue.length) h += '<button class="btn secondary" data-act="rec-all" style="margin-bottom:6px">' + ic('chat') + 'Enviar todos los pendientes (' + pend.length + ')</button>';
      list.forEach(function (a) {
        var p = pat(a.patientId);
        h += '<div class="rem"><div class="rem-top"><div class="time">' + t12(a.time) + '</div><div><b>' + esc(p.name) + '</b><span>' + esc(a.reason) + (a.detail ? ' · ' + esc(a.detail) : '') + '</span></div></div>';
        if (a.reminded) {
          h += '<div class="done">' + ic('check') + 'Recordada<button class="link redo" data-act="rec-send" data-id="' + a.id + '">Enviar otra vez</button></div>';
        } else {
          h += '<div class="preview">' + esc(msgRec(a)) + '</div>' +
            '<button class="btn wa" data-act="rec-send" data-id="' + a.id + '">' + ic('chat') + 'Enviar recordatorio</button>';
        }
        h += '</div>';
      });
    }
    return { head: header({ title: 'Recordatorios', sub: 'Citas de ' + longDate(tm) }), body: h };
  }
  function openExternal(url) {
    var a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  }
  function sendRem(id) {
    var a = apptById(id); if (!a) return;
    awaiting = { id: id, sawHidden: false };
    openExternal(waLink(pat(a.patientId).phone, msgRec(a)));
    // Si la página nunca pasa a segundo plano (por ejemplo, en una computadora), se marca igual.
    setTimeout(function () { if (awaiting && awaiting.id === id && !awaiting.sawHidden) completeAwait(); }, 2200);
  }
  function completeAwait() {
    if (!awaiting) return;
    var a = apptById(awaiting.id); awaiting = null;
    if (a) { a.reminded = true; persist(); toast('Recordatorio enviado a ' + pat(a.patientId).first); }
    render(true);
  }

  /* --- Contenido --- */
  function ideaDate(c) { return c.slot == null ? null : addDays(todayKey(), c.slot); }
  function ideaCard(c) {
    var open = openIdea === c.id, d = ideaDate(c);
    var when = d ? (c.slot === 0 ? 'Hoy · ' : '') + cap(DIAS[parse(d).getDay()]) + ' ' + shortDate(d) : 'Idea guardada';
    var h = '<div class="idea' + (open ? ' open' : '') + '" id="idea-' + c.id + '"><button class="idea-head" data-act="idea-toggle" data-id="' + c.id + '">' +
      '<div><small>' + when + '</small><b>' + esc(c.topic) + '</b></div>' +
      '<span class="pill ' + (c.status === 'Publicada' ? 'terminada' : 'pendiente') + '">' + (c.status === 'Publicada' ? ic('check') : '') + c.status + '</span>' +
      '<span class="chev">' + ic('chev') + '</span></button>';
    if (open) {
      h += '<div class="idea-body"><div class="idea-text">' + esc(c.text) + '</div>' +
        '<div class="idea-media">' + ic('img') + '<div><b>Qué foto o video tomar</b><br>' + esc(c.media) + '</div></div>' +
        '<div class="idea-actions"><button class="btn secondary small" data-act="idea-copy" data-id="' + c.id + '">' + ic('copy') + 'Copiar texto</button>' +
        '<a class="btn secondary small" href="https://www.instagram.com/" target="_blank" rel="noopener">' + ic('insta') + 'Abrir Instagram</a>' +
        '<button class="btn ' + (c.status === 'Publicada' ? 'outline' : 'primary') + ' small full" data-act="idea-pub" data-id="' + c.id + '">' +
        (c.status === 'Publicada' ? 'Volver a pendiente' : ic('check') + 'Marcar como publicada') + '</button></div></div>';
    }
    return h + '</div>';
  }
  function vContenido() {
    var t = todayKey(), h = '';
    var hoyIdea = S.content.filter(function (c) { return c.slot === 0; })[0];
    if (hoyIdea) {
      h += hoyIdea.status === 'Publicada'
        ? '<button class="today-post done" data-act="idea-go" data-id="' + hoyIdea.id + '"><div><b>Hoy ya publicaste</b><span>Toca para ver la idea</span></div>' + ic('check') + '</button>'
        : '<button class="today-post" data-act="idea-go" data-id="' + hoyIdea.id + '">' + ic('bell') + '<div><b>Hoy toca publicar</b><span>Toca para ver la idea</span></div>' + ic('chev') + '</button>';
    }
    h += '<h2 class="sec">Próximas dos semanas</h2><div class="cal">';
    for (var i = 0; i < 14; i++) {
      var k = addDays(t, i), d = parse(k), idea = S.content.filter(function (c) { return c.slot === i; })[0];
      var cls = 'cc' + (idea ? ' post' + (idea.status === 'Publicada' ? ' pub' : '') : '') + (i === 0 ? ' today' : '');
      var inner = '<span>' + DIAS[d.getDay()].slice(0, 1) + '</span><b>' + d.getDate() + '</b>' + (idea ? (idea.status === 'Publicada' ? ic('check') : '<i></i>') : '');
      h += idea ? '<button class="' + cls + '" data-act="idea-go" data-id="' + idea.id + '">' + inner + '</button>' : '<div class="' + cls + '">' + inner + '</div>';
    }
    h += '</div><div class="legend"><i></i>Días que toca publicar</div>';
    var prog = S.content.filter(function (c) { return c.slot != null; }).sort(function (a, b) { return a.slot - b.slot; });
    var rest = S.content.filter(function (c) { return c.slot == null; });
    h += '<h2 class="sec">Publicaciones sugeridas</h2>' + prog.map(ideaCard).join('');
    h += '<h2 class="sec">Más ideas listas</h2>' + rest.map(ideaCard).join('');
    h += '<h2 class="sec">Muy pronto</h2><button class="teaser" data-act="asistente"><div><span class="soon">Próximamente</span><b>Asistente de contenido automático</b>' +
      '<span>Prepara tus borradores cada semana y tú los apruebas con un toque.</span></div>' + ic('chev') + '</button>';
    h += '<p class="legal">Revisa cada texto antes de publicar. Las fotos de pacientes, los antes y después y las reseñas necesitan el permiso por escrito del paciente.</p>';
    return { head: header({ title: 'Contenido', sub: 'Qué publicar en redes sociales' }), body: h };
  }
  function vAsistente() {
    var h = '<span class="soon">Próximamente</span>' +
      '<p style="font-size:18px;margin:6px 0 4px">Un asistente podría preparar los borradores de tus publicaciones cada semana, para que no tengas que pensar qué publicar.</p>' +
      '<ol class="steps"><li>Cada semana te prepara los borradores.</li><li>Tú los revisas y apruebas con un toque.</li><li>Se publican solos en tus redes.</li></ol>' +
      '<div class="card"><span style="color:var(--muted)">Esta pantalla es solo un adelanto: todavía no funciona.</span></div>' +
      '<button class="btn primary" data-act="back" style="margin-top:16px">Entendido</button>';
    return { head: header({ title: 'Asistente de contenido', back: true }), body: h };
  }

  /* ---------- Hoja inferior ---------- */
  function renderSheet() {
    var el = $('#sheet');
    if (!sheet) { el.hidden = true; el.innerHTML = ''; return; }
    var a = apptById(sheet.id), p = pat(a.patientId), h = '';
    h += '<div class="sh-head"><div class="avatar big">' + initials(p.name) + '</div><div><h3>' + esc(p.name) + '</h3>' +
      '<p>' + cap(DIAS[parse(a.date).getDay()]) + ' ' + parse(a.date).getDate() + ' de ' + MESES[parse(a.date).getMonth()] + '</p><p>' + t12(a.time) + ' · ' + esc(a.reason) + (a.detail ? ' · ' + esc(a.detail) : '') + '</p></div></div>';
    if (sheet.mode === 'main') {
      h += '<div class="sh-status">' + pill(a) + '</div>';
      if (a.status === 'pendiente' || a.status === 'en curso') {
        h += '<button class="btn primary" data-act="sh-done">' + ic('check') + 'Marcar como terminada</button>' +
          '<button class="btn outline" data-act="sh-move">Mover a otra fecha u hora</button>' +
          '<button class="btn danger" data-act="sh-cancel-ask">Cancelar cita</button>';
      } else {
        h += '<button class="btn outline" data-act="sh-undo">Volver a poner como pendiente</button>';
      }
      h += '<button class="btn outline" data-act="sheet-close" style="margin-top:14px">Cerrar</button>';
    } else if (sheet.mode === 'cancel') {
      h += '<div class="sh-confirm"><b>¿Cancelar esta cita?</b>Se liberará el horario. Puedes volver a ponerla como pendiente después.</div>' +
        '<button class="btn danger" data-act="sh-cancel-yes">Sí, cancelar la cita</button>' +
        '<button class="btn outline" data-act="sh-back">No, dejarla como está</button>';
    } else if (sheet.mode === 'move') {
      h += '<div class="lbl">Nueva fecha</div><input id="m-date" class="inp" type="date" value="' + esc(sheet.mv.date) + '">' +
        '<div class="lbl">Nueva hora</div><div id="m-slots" class="slots">' + timeGrid(sheet.mv.date, a.dur, sheet.mv.time, a.id) + '</div>' +
        '<div id="m-msg" class="msg">' + moveMsg() + '</div>' +
        '<button class="btn primary" data-act="sh-move-save" style="margin-top:16px">Guardar cambio</button>' +
        '<button class="btn outline" data-act="sh-back">Volver</button>';
    }
    el.innerHTML = '<div class="backdrop" data-act="sheet-close"></div><div class="panel"><div class="grab"></div>' + h + '</div>';
    el.hidden = false;
  }
  function moveMsg() {
    var a = apptById(sheet.id), m = sheet.error;
    if (!m && sheet.mv.time && sheet.mv.date) { var c = check(sheet.mv.date, sheet.mv.time, a.dur, a.id); if (c) m = checkMsg(c); }
    return m ? '<div class="err" role="alert">' + esc(m) + '</div>' : '';
  }
  function refreshMove() {
    var a = apptById(sheet.id);
    $('#m-slots').innerHTML = timeGrid(sheet.mv.date, a.dur, sheet.mv.time, a.id);
    $('#m-msg').innerHTML = moveMsg();
  }

  /* ---------- Render principal ---------- */
  function render(keep) {
    var top = stack[stack.length - 1], scr = top || { name: tab }, v = $('#view');
    var prev = keep ? v.scrollTop : 0, r;
    switch (scr.name) {
      case 'hoy': r = vHoy(); break;
      case 'agenda': r = vAgenda(); break;
      case 'pacientes': r = vPacientes(); break;
      case 'recordatorios': r = vRecordatorios(); break;
      case 'contenido': r = vContenido(); break;
      case 'dia': r = vDia(scr.date); break;
      case 'paciente': r = vPaciente(scr.id); break;
      case 'nueva': r = vNueva(); break;
      case 'asistente': r = vAsistente(); break;
    }
    $('#top').innerHTML = r.head;
    v.innerHTML = r.body;
    v.scrollTop = prev;
    var nav = $('#nav');
    if (r.bar) { nav.hidden = false; nav.className = 'bar'; nav.innerHTML = r.bar; }
    else if (top) { nav.hidden = true; nav.innerHTML = ''; }
    else {
      nav.hidden = false; nav.className = '';
      var pend = tomorrowPending().length;
      nav.innerHTML = TABS.map(function (t) {
        return '<button class="tab' + (t.id === tab ? ' on' : '') + '" data-act="tab" data-tab="' + t.id + '">' + ic(t.icon) + '<span>' + t.label + '</span>' +
          (t.id === 'recordatorios' && pend ? '<span class="badge">' + pend + '</span>' : '') + '</button>';
      }).join('');
    }
    var fab = $('#fab');
    fab.hidden = !(!top && (tab === 'hoy' || tab === 'agenda'));
    fab.innerHTML = ic('plus') + 'Nueva cita';
    renderSheet();
  }

  var toastTimer;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function copyText(txt) {
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(ta);
      ta.select(); ta.setSelectionRange(0, 99999);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove(); toast(ok ? 'Texto copiado' : 'No se pudo copiar. Mantén presionado el texto para copiarlo.');
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(function () { toast('Texto copiado'); }, fallback);
    else fallback();
  }

  /* ---------- Acciones ---------- */
  var brandTaps = [];
  var ACT = {
    tab: function (el) { tab = el.dataset.tab; stack = []; render(); },
    back: function () { stack.pop(); F = null; render(); },
    nueva: function () { openNueva({}); },
    'nueva-pac': function (el) { openNueva({ patientId: el.dataset.id }); },
    brand: function () {
      var n = Date.now(); brandTaps = brandTaps.filter(function (t) { return n - t < 3000; }); brandTaps.push(n);
      if (brandTaps.length >= 5) {
        brandTaps = [];
        if (confirm('¿Restablecer los datos de ejemplo? Se borrarán los cambios que hiciste.')) {
          S = reseed(); stack = []; tab = 'hoy'; F = null; sheet = null; queue = []; awaiting = null; openIdea = null; pq = '';
          render(); toast('Datos de ejemplo restablecidos');
        }
      }
    },
    appt: function (el) { sheet = { id: el.dataset.id, mode: 'main' }; renderSheet(); },
    'sheet-close': function () { sheet = null; renderSheet(); },
    'sh-back': function () { sheet.mode = 'main'; sheet.error = ''; renderSheet(); },
    'sh-done': function () { var a = apptById(sheet.id); a.status = 'terminada'; persist(); sheet = null; render(true); toast('Cita terminada'); },
    'sh-cancel-ask': function () { sheet.mode = 'cancel'; renderSheet(); },
    'sh-cancel-yes': function () { var a = apptById(sheet.id); a.status = 'cancelada'; persist(); sheet = null; render(true); toast('Cita cancelada'); },
    'sh-undo': function () {
      var a = apptById(sheet.id);
      var c = check(a.date, a.time, a.dur, a.id);
      if (c) { sheet.mode = 'move'; sheet.mv = { date: a.date, time: '' }; sheet.error = 'Ese horario ya lo ocupa otra cita. Elige una nueva hora.'; renderSheet(); return; }
      a.status = 'pendiente'; persist(); sheet = null; render(true); toast('Cita pendiente otra vez');
    },
    'sh-move': function () { var a = apptById(sheet.id); sheet.mode = 'move'; sheet.mv = { date: a.date, time: a.time }; sheet.error = ''; renderSheet(); },
    'sh-move-save': function () {
      var a = apptById(sheet.id);
      if (!sheet.mv.date || !sheet.mv.time) { sheet.error = 'Elige la fecha y la hora.'; $('#m-msg').innerHTML = moveMsg(); return; }
      var c = check(sheet.mv.date, sheet.mv.time, a.dur, a.id);
      if (c) { sheet.error = ''; $('#m-msg').innerHTML = moveMsg(); return; }
      a.date = sheet.mv.date; a.time = sheet.mv.time; if (a.status === 'cancelada') a.status = 'pendiente'; a.reminded = false;
      persist(); sheet = null; render(true); toast('Cita movida al ' + shortDate(a.date) + ', ' + t12(a.time));
    },
    'pick-time': function (el) {
      if (el.closest('#sheet')) { sheet.mv.time = el.dataset.time; sheet.error = ''; refreshMove(); }
      else { F.time = el.dataset.time; F.error = ''; refreshForm(); }
    },
    'pick-reason': function (el) { F.reason = el.dataset.r; F.dur = D.DUR[F.reason]; F.error = ''; refreshForm(); },
    'pick-dur': function (el) { F.dur = Number(el.dataset.d); F.error = ''; refreshForm(); },
    'date-quick': function (el) { F.date = addDays(todayKey(), Number(el.dataset.d)); $('#f-date').value = F.date; F.error = ''; refreshForm(); },
    'pick-pat': function (el) { F.patientId = el.dataset.id; F.error = ''; $('#f-pat').innerHTML = patSection(); $('#f-msg').innerHTML = formMsg(); },
    'change-pat': function () { F.patientId = null; $('#f-pat').innerHTML = patSection(); },
    'new-pat': function () { F.creating = true; $('#f-pat').innerHTML = patSection(); var n = $('#f-name'); if (n) n.focus(); },
    'cancel-new': function () { F.creating = false; $('#f-pat').innerHTML = patSection(); },
    'guardar-cita': guardarCita,
    dia: function (el) { stack.push({ name: 'dia', date: el.dataset.date }); render(); },
    'free-slot': function (el) { openNueva({ date: el.dataset.date, time: el.dataset.time }); },
    'ag-mode': function (el) { agenda.mode = el.dataset.mode; render(true); },
    'ag-prev': function () { agenda.ref = agenda.mode === 'semana' ? addDays(agenda.ref, -7) : shiftMonth(agenda.ref, -1); render(true); },
    'ag-next': function () { agenda.ref = agenda.mode === 'semana' ? addDays(agenda.ref, 7) : shiftMonth(agenda.ref, 1); render(true); },
    'ag-hoy': function () { agenda.ref = todayKey(); render(true); },
    pac: function (el) { stack.push({ name: 'paciente', id: el.dataset.id }); render(); },
    'rec-send': function (el) { sendRem(el.dataset.id); },
    'rec-all': function () { var ids = tomorrowPending().map(function (a) { return a.id; }); queue = ids.slice(1); sendRem(ids[0]); },
    'rec-next': function () { var id = queue.shift(); if (id) sendRem(id); },
    'rec-stop': function () { queue = []; render(true); },
    'idea-toggle': function (el) { openIdea = openIdea === el.dataset.id ? null : el.dataset.id; render(true); },
    'idea-go': function (el) {
      openIdea = el.dataset.id; render(true);
      var c = $('#idea-' + openIdea); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); c.classList.add('flash'); }
    },
    'idea-copy': function (el) { copyText(S.content.filter(function (c) { return c.id === el.dataset.id; })[0].text); },
    'idea-pub': function (el) {
      var c = S.content.filter(function (x) { return x.id === el.dataset.id; })[0];
      c.status = c.status === 'Publicada' ? 'Pendiente' : 'Publicada'; persist(); render(true);
      toast(c.status === 'Publicada' ? 'Marcada como publicada' : 'Vuelve a estar pendiente');
    },
    asistente: function () { stack.push({ name: 'asistente' }); render(); }
  };
  function shiftMonth(k, n) { var d = parse(k); d.setDate(1); d.setMonth(d.getMonth() + n); return key(d); }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var fn = ACT[el.dataset.act];
    if (fn) fn(el, e);
  });

  function onField(e) {
    var t = e.target;
    switch (t.id) {
      case 'f-q': F.q = t.value; $('#f-results').innerHTML = resultsHtml(); break;
      case 'f-name': F.name = t.value; break;
      case 'f-phone': F.phone = t.value; break;
      case 'f-date': F.date = t.value; F.error = ''; refreshForm(); break;
      case 'm-date': sheet.mv.date = t.value; sheet.error = ''; refreshMove(); break;
      case 'p-search': pq = t.value; $('#p-list').innerHTML = patientsList(); break;
      case 'p-note':
        var top = stack[stack.length - 1]; if (top && top.name === 'paciente') { pat(top.id).note = t.value; persist(); $('#note-ok').textContent = 'Nota guardada'; }
        break;
    }
  }
  document.addEventListener('input', onField);
  document.addEventListener('change', onField);

  /* ---------- Regreso desde WhatsApp y cambio de día ---------- */
  function checkNewDay() {
    if (S.seedDay !== todayKey()) { S = reseed(); stack = []; sheet = null; F = null; queue = []; awaiting = null; agenda.ref = todayKey(); render(); }
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (awaiting) awaiting.sawHidden = true; }
    else { if (awaiting && awaiting.sawHidden) completeAwait(); checkNewDay(); }
  });
  window.addEventListener('pageshow', function () { if (awaiting && awaiting.sawHidden) completeAwait(); });

  render();

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { /* sin conexión offline, la demo sigue funcionando */ }); });
  }
})();
