// AULA · Modo demo: colegio de ejemplo en memoria (no toca la base de datos real)
(function () {
  'use strict';
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  var now = Date.now(), DIA = 864e5;
  function D(d, h) { var x = new Date(now + d * DIA); if (h != null) x.setHours(h, 59, 0, 0); return x.toISOString(); }

  var NOM = ['Valeria', 'Mateo', 'Camila', 'Diego', 'Luciana', 'Santiago', 'Sofía', 'Sebastián', 'Isabella', 'Thiago', 'Mariana', 'Gael', 'Ximena', 'Adrián', 'Fernanda', 'Joaquín', 'Daniela', 'Rodrigo', 'Alessandra', 'Leonardo', 'Antonella', 'Gabriel', 'Valentina', 'Emiliano', 'Renata', 'Nicolás', 'Abigail', 'Matías', 'Romina', 'Fabricio', 'Kiara', 'Bruno', 'Ariana', 'Piero', 'Micaela', 'Franco', 'Brenda', 'Jhair', 'Nayeli', 'Anderson'];
  var APE = ['Huamán', 'Quispe', 'Flores', 'Rojas', 'Mamani', 'Torres', 'Ramos', 'Castillo', 'Mendoza', 'Vargas', 'Chávez', 'Gutiérrez', 'Salazar', 'Ríos', 'Paredes', 'Cruz', 'Díaz', 'Espinoza', 'Medina', 'Cárdenas', 'Palomino', 'Ccori', 'Tapia', 'León', 'Aguilar', 'Herrera', 'Soto', 'Inga', 'Navarro', 'Villanueva'];
  function slug(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z ]/g, '').trim().split(' ').slice(0, 2).join('.'); }

  var T = { aula_perfiles: [], aula_cursos: [], aula_unidades: [], aula_materiales: [], aula_tareas: [], aula_entregas: [], aula_vistos: [] };
  var NEXT = 1000;
  function nid() { return ++NEXT; }

  // Personas
  T.aula_perfiles.push({ id: 'dir', rol: 'director', nombre: 'Directora Demo', usuario: 'direccion' });
  var MATERIAS = [
    ['Matemática', '📐', '#3B5BDB', 'Rosa Medina Paz', [['Ecuaciones de primer grado', 'Qué es una ecuación y cómo despejar la incógnita paso a paso.'], ['Proporcionalidad', 'Magnitudes directa e inversamente proporcionales en la vida diaria.']]],
    ['Comunicación', '📖', '#C2410C', 'Jorge Quispe Lazo', [['El texto narrativo', 'Inicio, nudo y desenlace: cómo se arma una buena historia.'], ['Comprensión lectora', 'Estrategias para encontrar la idea principal y hacer inferencias.']]],
    ['Ciencia y Tecnología', '🧪', '#0F766E', 'Milagros Paredes Inga', [['El ciclo del agua', 'Evaporación, condensación y precipitación en nuestro entorno.'], ['La célula', 'Partes de la célula y sus funciones.']]],
    ['Ciencias Sociales', '🌎', '#A16207', 'Carlos Vargas Soto', [['El Perú prehispánico', 'Culturas que florecieron antes de los incas.'], ['Geografía del Perú', 'Costa, sierra y selva: regiones y recursos.']]],
    ['Inglés', '🗣️', '#4338CA', 'Patricia León Ríos', [['Daily routines', 'Present simple to talk about what we do every day.'], ['My town', 'Places in town and giving directions.']]],
    ['Arte y Cultura', '🎨', '#9D174D', 'Luis Cárdenas Tapia', [['Color y emoción', 'Colores cálidos y fríos y lo que transmiten.'], ['Arte peruano', 'Retablos, cerámica y textiles de nuestras regiones.']]]
  ];
  MATERIAS.forEach(function (m, i) { T.aula_perfiles.push({ id: 'p' + i, rol: 'profesor', nombre: m[3], usuario: slug(m[3]) }); });
  var SALONES = [[1, 'A'], [2, 'A'], [3, 'A'], [4, 'A'], [5, 'A']], usados = {};
  SALONES.forEach(function (s) {
    for (var k = 0; k < 25; k++) {
      var n = (s[0] === 3 && k === 0) ? 'Valeria Huamán Ríos' : pick(NOM) + ' ' + pick(APE) + ' ' + pick(APE);
      var u = slug(n), base = u, j = 2; while (usados[u]) u = base + (j++); usados[u] = 1;
      T.aula_perfiles.push({ id: (s[0] === 3 && k === 0) ? 'alu' : 'a' + s[0] + s[1] + k, rol: 'alumno', nombre: n, usuario: u, grado: s[0], seccion: s[1] });
    }
  });

  // Cursos, unidades, materiales, tareas y entregas
  var TAREAS = [
    ['Ficha de práctica', -12, 15, true], ['Informe corto', -4, 20, false], ['Mapa mental', 1, 10, true], ['Proyecto de unidad', 6, 20, true]
  ];
  SALONES.forEach(function (s) {
    MATERIAS.forEach(function (m, i) {
      var c = { id: nid(), nombre: m[0], grado: s[0], seccion: s[1], profesor_id: 'p' + i, color: m[2], icono: m[1] };
      T.aula_cursos.push(c);
      var alumnos = T.aula_perfiles.filter(function (p) { return p.rol === 'alumno' && p.grado === s[0] && p.seccion === s[1]; });
      m[4].forEach(function (u, ui) {
        var un = { id: nid(), curso_id: c.id, titulo: 'Unidad 1 – Semana ' + (ui + 1) + ': ' + u[0], descripcion: u[1], icono: ui ? '🎯' : m[1], orden: ui, creado: D(-20 + ui * 7) };
        T.aula_unidades.push(un);
        var mats = [
          { tipo: 'texto', titulo: 'Clase ' + (ui * 2 + 1) + ': ' + u[0], contenido: u[1] + '\n\nIdeas clave de la clase:\n• Lee con atención los ejemplos.\n• Anota tus dudas para la próxima sesión.\n• Revisa la ficha antes de la tarea.' },
          { tipo: 'link', titulo: 'Para reforzar: ejercicios en línea', url: 'https://es.khanacademy.org', contenido: 'Practica a tu ritmo con ejercicios interactivos.' }
        ];
        mats.forEach(function (x, xi) {
          var mt = Object.assign({ id: nid(), curso_id: c.id, unidad_id: un.id, creado: D(-19 + ui * 7 + xi) }, x);
          T.aula_materiales.push(mt);
          alumnos.forEach(function (a) { if (rnd() < (ui ? 0.45 : 0.85)) T.aula_vistos.push({ alumno_id: a.id, material_id: mt.id }); });
        });
        TAREAS.slice(ui * 2, ui * 2 + 2).forEach(function (t, ti) {
          var tr = { id: nid(), curso_id: c.id, unidad_id: un.id, titulo: t[0] + ': ' + u[0].toLowerCase(), descripcion: 'Desarrolla la actividad siguiendo las indicaciones de la clase.\nPuedes escribir tu respuesta o adjuntar un archivo (foto, PDF o Word).', vence: D(t[1] + (i % 3) * 0.3, 23), puntos: t[2], tardias: t[3], creado: D(-18 + ui * 7 + ti) };
          T.aula_tareas.push(tr);
          var pasada = t[1] < 0;
          alumnos.forEach(function (a) {
            var p = pasada ? 0.88 : (t[1] < 3 ? 0.4 : 0.12);
            if (a.id === 'alu' && !pasada) p = 0;
            if (rnd() > p) return;
            var e = { id: nid(), tarea_id: tr.id, alumno_id: a.id, texto: pick(['Adjunto mi desarrollo de la actividad.', 'Aquí está mi respuesta. Revisé la clase antes de hacerla.', 'Terminé la actividad, cualquier corrección me avisa profesor(a).', 'Lo resolví en mi cuaderno y escribí aquí las respuestas finales.']), entregado: D(t[1] - rnd() * 2), nota: null, comentario: null };
            if (pasada && (t[1] < -8 || rnd() < 0.6)) { e.nota = Math.max(5, Math.min(20, Math.round((10 + rnd() * 6 + rnd() * 5) * 2) / 2)); e.comentario = e.nota >= 17 ? '¡Excelente trabajo!' : e.nota >= 13 ? 'Bien, revisa los detalles.' : 'Puedes mejorar, repasa la clase.'; e.calificado = D(t[1] + 1); }
            T.aula_entregas.push(e);
          });
        });
      });
    });
  });

  // ---------- cliente falso con la misma forma que Supabase ----------
  function cliente(meId) {
    function me() { return T.aula_perfiles.filter(function (p) { return p.id === meId; })[0]; }
    function verCurso(c) { var m = me(); if (!m || !c) return false; return m.rol === 'director' || c.profesor_id === m.id || (m.rol === 'alumno' && m.grado === c.grado && m.seccion === c.seccion); }
    function dicta(cid) { var m = me(), c = T.aula_cursos.filter(function (x) { return x.id === cid; })[0]; return !!c && (m.rol === 'director' || (m.rol === 'profesor' && c.profesor_id === m.id)); }
    function cursoDeTarea(tid) { var t = T.aula_tareas.filter(function (x) { return x.id === tid; })[0]; return t && T.aula_cursos.filter(function (c) { return c.id === t.curso_id; })[0]; }
    function visibles(t) {
      var m = me(), r = T[t] || [];
      if (t === 'aula_cursos') return r.filter(verCurso);
      if (t === 'aula_unidades' || t === 'aula_materiales' || t === 'aula_tareas') return r.filter(function (x) { return verCurso(T.aula_cursos.filter(function (c) { return c.id === x.curso_id; })[0]); });
      if (t === 'aula_entregas') return r.filter(function (e) { return e.alumno_id === m.id || (m.rol !== 'alumno' && dicta((cursoDeTarea(e.tarea_id) || {}).id)); });
      if (t === 'aula_vistos') return r.filter(function (v) { return v.alumno_id === m.id; });
      if (t === 'aula_perfiles') return m.rol === 'alumno' ? r.filter(function (p) { return p.id === m.id || p.rol === 'profesor'; }) : r;
      return r;
    }
    function Q(t) { this.t = t; this.f = []; this.o = []; this.op = 'select'; this.sel = '*'; this.lim = 0; }
    Q.prototype.select = function (s) { if (this.op === 'select') this.sel = s || '*'; return this; };
    Q.prototype.eq = function (a, b) { this.f.push(function (r) { return r[a] === b; }); return this; };
    Q.prototype.neq = function (a, b) { this.f.push(function (r) { return r[a] !== b; }); return this; };
    Q.prototype.in = function (a, b) { this.f.push(function (r) { return b.indexOf(r[a]) >= 0; }); return this; };
    Q.prototype.gte = function (a, b) { this.f.push(function (r) { return r[a] >= b; }); return this; };
    Q.prototype.order = function (a, o) { this.o.push([a, !(o && o.ascending === false)]); return this; };
    Q.prototype.limit = function (n) { this.lim = n; return this; };
    Q.prototype.maybeSingle = function () { this.one = true; return this; };
    Q.prototype.insert = function (x) { this.op = 'insert'; this.val = x; return this; };
    Q.prototype.update = function (x) { this.op = 'update'; this.val = x; return this; };
    Q.prototype.delete = function () { this.op = 'delete'; return this; };
    Q.prototype.run = function () {
      var s = this, t = s.t, m = me();
      if (s.op === 'insert') {
        (Array.isArray(s.val) ? s.val : [s.val]).forEach(function (v) {
          var row = Object.assign({ id: nid(), creado: new Date().toISOString() }, v);
          if (t === 'aula_tareas' && row.tardias == null) row.tardias = true;
          if (t === 'aula_cursos' ? m.rol !== 'director' : !dicta(row.curso_id)) throw new Error('rls');
          T[t].push(row);
        });
        return { data: null, error: null };
      }
      var vis = visibles(t).filter(function (x) { return s.f.every(function (f) { return f(x); }); });
      if (s.op === 'update' || s.op === 'delete') {
        vis = vis.filter(function (x) { return t === 'aula_cursos' ? m.rol === 'director' : dicta(x.curso_id); });
        if (s.op === 'update') vis.forEach(function (x) { Object.assign(x, s.val); });
        else T[t] = T[t].filter(function (x) { return vis.indexOf(x) < 0; });
        return { data: null, error: null };
      }
      var r = vis.slice();
      if (s.o.length) r.sort(function (a, b) { for (var i = 0; i < s.o.length; i++) { var k = s.o[i][0], x = a[k], y = b[k]; if (x === y) continue; if (x == null) return 1; if (y == null) return -1; return (x < y ? -1 : 1) * (s.o[i][1] ? 1 : -1); } return 0; });
      if (s.lim) r = r.slice(0, s.lim);
      var emb = /aula_entregas\(/.test(s.sel), ent = emb ? visibles('aula_entregas') : null;
      r = r.map(function (x) { var y = Object.assign({}, x); if (emb) y.aula_entregas = ent.filter(function (e) { return e.tarea_id === x.id; }).map(function (e) { return Object.assign({}, e); }); return y; });
      return { data: s.one ? (r[0] || null) : r, error: null };
    };
    Q.prototype.then = function (ok, no) { var res; try { res = this.run(); } catch (e) { res = { data: null, error: { message: e.message } }; } return Promise.resolve(res).then(ok, no); };

    function rpc(n, a) {
      var m = me();
      if (n === 'aula_ver') { if (!T.aula_vistos.some(function (v) { return v.alumno_id === m.id && v.material_id === a.p_material; })) T.aula_vistos.push({ alumno_id: m.id, material_id: a.p_material }); return 'ok'; }
      if (n === 'aula_entregar') {
        var t = T.aula_tareas.filter(function (x) { return x.id === a.p_tarea; })[0];
        if (!t || m.rol !== 'alumno') return 'no_curso';
        if (!t.tardias && new Date(t.vence) < new Date()) return 'vencida';
        var e = T.aula_entregas.filter(function (x) { return x.tarea_id === t.id && x.alumno_id === m.id; })[0];
        if (e && e.nota != null) return 'ya_calificada';
        if (e) { e.texto = a.p_texto; e.archivo = a.p_archivo || e.archivo; e.entregado = new Date().toISOString(); }
        else T.aula_entregas.push({ id: nid(), tarea_id: t.id, alumno_id: m.id, texto: a.p_texto, archivo: a.p_archivo, entregado: new Date().toISOString(), nota: null });
        return 'ok';
      }
      if (n === 'aula_calificar') {
        var en = T.aula_entregas.filter(function (x) { return x.id === a.p_entrega; })[0];
        if (!en || !dicta((cursoDeTarea(en.tarea_id) || {}).id)) return 'no_permiso';
        en.nota = Math.round(a.p_nota * 10) / 10; en.comentario = a.p_comentario; en.calificado = new Date().toISOString(); return 'ok';
      }
      return 'ok';
    }
    function claveAzar() { var s = 'abcdefghjkmnpqrstuvwxyz', d = '23456789', o = ''; for (var i = 0; i < 4; i++) o += pick(s.split('')); for (i = 0; i < 3; i++) o += pick(d.split('')); return o; }
    function cuentas(b) {
      if (me().rol !== 'director') return { error: 'no_director' };
      function nuevo(rol, n, u, g, s) { var us = slug(u || n) || 'usuario', base = us, j = 2; while (T.aula_perfiles.some(function (p) { return p.usuario === us; })) us = base + (j++); T.aula_perfiles.push({ id: 'n' + nid(), rol: rol, nombre: n, usuario: us, grado: g, seccion: s }); return us; }
      if (b.accion === 'crear') { nuevo(b.rol, b.nombre, b.usuario, b.grado, b.seccion); return { r: 'ok' }; }
      if (b.accion === 'lote') return { r: 'ok', cuentas: b.nombres.map(function (n) { return { nombre: n, usuario: nuevo('alumno', n, null, b.grado, b.seccion), clave: claveAzar() }; }) };
      if (b.accion === 'clave') return { r: 'ok', clave: claveAzar() };
      if (b.accion === 'borrar') { T.aula_perfiles = T.aula_perfiles.filter(function (p) { return p.id !== b.id; }); return { r: 'ok' }; }
      return { r: true };
    }
    function arch() { return URL.createObjectURL(new Blob(['Archivo de demostración del Aula.\nEn el Aula real aquí se abre el PDF, foto o Word que subió el profesor o el alumno.'], { type: 'text/plain;charset=utf-8' })); }
    return {
      demo: true,
      from: function (t) { return new Q(t); },
      rpc: function (n, a) { return Promise.resolve({ data: rpc(n, a || {}), error: null }); },
      functions: { invoke: function (n, o) { return Promise.resolve({ data: cuentas(o.body || {}), error: null }); } },
      storage: { from: function () { return { upload: function (p) { return Promise.resolve({ data: { path: p }, error: null }); }, createSignedUrl: function () { return Promise.resolve({ data: { signedUrl: arch() } }); }, remove: function () { return Promise.resolve({}); } }; } },
      auth: {
        getSession: function () { return Promise.resolve({ data: { session: {} } }); },
        getUser: function () { return Promise.resolve({ data: { user: { id: meId } } }); },
        signOut: function () { return Promise.resolve({}); }
      }
    };
  }
  window.AULA_DEMO = { cliente: cliente, ROLES: { alumno: 'alu', profesor: 'p0', director: 'dir' } };
})();
