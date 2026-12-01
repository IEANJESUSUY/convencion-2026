/* =====================================================================
   CONEXIÓN CON LA BASE DE DATOS (Supabase) — para las dos versiones
   ---------------------------------------------------------------------
   - Lo público (programa, avisos, contactos, iglesias, ajustes) se lee
     con la clave pública. Los datos de cada grupo (vuelo, hospedaje)
     solo se entregan con el código de ese grupo.
   - Lo último que bajó queda guardado: sin internet el portal sigue
     funcionando con eso.
   - Mientras el portal está abierto, revisa cambios cada 45 segundos.
     Si aparece un aviso nuevo, lo muestra y manda una notificación.
   ===================================================================== */
(function () {
  "use strict";
  var D = window.DATA;
  if (!D || !D.db || !D.db.url) return;
  var NAC = !!D.nacional, P = NAC ? "nac_" : "conv_";
  var KEY = P + "db", CRED = P + "cred", SEEN = P + "avisosVistos";
  var API = D.db.url.replace(/\/$/, "") + "/rest/v1/", K = D.db.key;
  var BASE = JSON.parse(JSON.stringify(D));
  var APP = NAC ? "nacional" : "delegaciones";

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function ls(k, v) {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k));
      if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v));
    } catch (e) { return null; }
  }
  function hdr(json) { var h = { apikey: K, Authorization: "Bearer " + K }; if (json) h["Content-Type"] = "application/json"; return h; }
  function ok(r) { if (!r.ok) throw new Error("db " + r.status); return r.json(); }
  function get(path) { return fetch(API + path, { headers: hdr(), cache: "no-store" }).then(ok); }
  function rpc(fn, args) { return fetch(API + "rpc/" + fn, { method: "POST", headers: hdr(true), body: JSON.stringify(args || {}), cache: "no-store" }).then(ok); }
  function limit(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error("tiempo")); }, ms); })]); }
  function forApp(a) { return !a || a === "ambas" || a === APP; }
  function si(v) { return /^(s|y|1|true)/i.test(String(v || "")); }

  function mapAloj(a) {
    var o = { id: a.id, nombre: a.nombre, tipo: a.tipo, direccion: a.direccion, lat: a.lat, lng: a.lng,
      checkin: a.checkin, checkout: a.checkout, desayuno: a.desayuno, nota: a.nota || "" };
    if (a.aprox) o.aprox = true;
    if (a.sin_zona) o.sinZona = true;
    if (a.foto) o.foto = a.foto;
    if (a.foto_pos) o.fotoPos = a.foto_pos;
    if (a.maps) o.maps = a.maps;
    return o;
  }
  function mapGrupo(g) {
    var p = { id: g.id, pais: g.pais, nombre: g.nombre, rango: g.rango, whatsapp: g.whatsapp || "", alojamiento: g.alojamiento || "hotel",
      habitacion: g.habitacion || "", comparte: g.comparte || "", transporte: g.transporte || "", chofer: g.chofer || "", obs: g.obs || "", pin: "db" };
    if (g.foto) p.foto = g.foto;
    if (g.apoyo && g.apoyo.whatsapp) p.apoyo = g.apoyo;
    if (g.llegada_fecha) p.llegada = { medio: g.llegada_medio || "", fecha: g.llegada_fecha, hora: g.llegada_hora || "", numero: g.llegada_numero || "", punto: g.llegada_punto || "" };
    return p;
  }

  /* Pasa lo de la base al formato del portal. Siempre parte de data.js. */
  function apply(x) {
    if (!x) return;
    ["evento", "avisos", "programa", "contactos", "personas", "alojamientos", "iglesias", "demo"].forEach(function (k) { if (k in BASE) D[k] = clone(BASE[k]); });
    var aj = {}; (x.ajustes || []).forEach(function (r) { aj[r.clave] = r.valor; });
    var E = D.evento;
    if (aj.lema) E.lema = aj.lema;
    if (aj.versiculo) E.versiculo = aj.versiculo;
    if (aj.firma_nombre && E.firma) E.firma.nombre = aj.firma_nombre;
    if (aj.firma_cargo && E.firma) E.firma.cargo = aj.firma_cargo;
    if (aj.comunicaciones_whatsapp && E.comunicaciones) E.comunicaciones.whatsapp = aj.comunicaciones_whatsapp;
    if (aj.consejeria_whatsapp && E.consejeria) E.consejeria.whatsapp = aj.consejeria_whatsapp;
    if (aj.modo_prueba !== undefined && aj.modo_prueba !== "") D.demo = si(aj.modo_prueba);

    if (x.programa && x.programa.length) {
      // «quienes»: todos · hotel (solo los que duermen en el hotel) · fuera (solo los que no)
      var aloMio = x.mio && x.mio.grupo ? (x.mio.grupo.alojamiento || "hotel") : null;
      var paraMi = function (q) { if (!q || q === "todos") return true; if (!aloMio) return false; return q === "hotel" ? aloMio === "hotel" : aloMio !== "hotel"; };
      D.programa = x.programa.filter(function (r) { return forApp(r.app) && paraMi(r.quienes); }).map(function (r) {
        var it = { id: r.id, fecha: r.fecha, hora: r.hora, tipo: r.tipo, titulo: r.titulo, lugar: r.lugar || "" };
        if (r.fin) it.fin = r.fin;
        if (r.equipo) it.equipo = r.equipo;
        if (r.nota) it.nota = r.nota;
        if (r.puntos) it.puntos = String(r.puntos).split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        if (r.fotos) it.fotos = String(r.fotos).split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        if (r.destino) it.destino = r.destino;
        if (r.destacado) it.destacado = true;
        return it;
      });
      // sin hora (ej. preludio): va justo antes del primer culto de ese día
      D.programa.forEach(function (it) {
        if (/^\d{1,2}:\d{2}$/.test(it.hora || "")) return;
        var c = D.programa.filter(function (x) { return x.fecha === it.fecha && x.tipo === "culto" && /^\d{1,2}:\d{2}$/.test(x.hora || ""); })
          .sort(function (a, b) { return a.hora < b.hora ? -1 : 1; })[0];
        if (!c) return;
        var p = c.hora.split(":"), m = +p[0] * 60 + +p[1] - 1;
        it.sortH = String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
      });
    }
    if (x.avisos) {
      var now = Date.now();
      D.avisos = x.avisos.filter(function (a) { return forApp(a.app) && (!a.hasta || Date.parse(a.hasta) > now); })
        .map(function (a) { return { id: a.id, texto: a.texto, tipo: a.tipo, creado: a.creado }; });
    }
    if (!NAC && x.contactos && x.contactos.length) {
      D.contactos = x.contactos.map(function (c) { var o = { id: c.id, area: c.area, nombre: c.nombre, whatsapp: c.whatsapp, horario: c.horario, paises: c.paises || [] }; if (c.detalle) o.detalle = c.detalle; return o; });
    }
    if (NAC && x.iglesias && x.iglesias.length) {
      D.iglesias = x.iglesias.filter(function (c) { return c.lat != null && c.lng != null; }).map(function (c) {
        var o = { id: c.id, nombre: c.nombre, saludo: c.saludo || ("Hermanos de " + c.nombre), depto: c.depto, pastor: c.pastor, pastorTel: c.pastor_tel || "",
          direccion: c.direccion, lat: c.lat, lng: c.lng, exacta: !!c.exacta, horarios: c.horarios || [], foto: c.foto || "../img/logo.png", fotoPos: c.foto_pos || "50% 50%" };
        if (c.facebook) o.facebook = c.facebook;
        if (c.web) o.web = c.web;
        if (c.nueva) o.nueva = true;
        return o;
      });
    }
    if (!NAC) {
      var alo = (x.alojamientos || []).map(mapAloj);
      if (x.mio && x.mio.alojamiento && !alo.some(function (a) { return a.id === x.mio.alojamiento.id; })) alo.push(mapAloj(x.mio.alojamiento));
      if (alo.length) D.alojamientos = alo;
      if (x.grupos) {
        D.personas = x.grupos.map(function (g) {
          if (x.mio && x.mio.grupo && x.mio.grupo.id === g.id) { var mg = mapGrupo(x.mio.grupo); if (g.mini) mg.mini = g.mini; return mg; }
          // sin código: solo el nombre y la fotito (para elegirlo en la lista)
          var o = { id: g.id, pais: g.pais, nombre: g.nombre, rango: g.rango, alojamiento: "hotel", habitacion: "", pin: "db", bloqueado: true };
          if (g.mini) o.mini = g.mini;
          return o;
        });
      } else if (x.mio && x.mio.grupo) D.personas = [mapGrupo(x.mio.grupo)]; // primera visita con link: todavía no bajó la lista
      if (x.mio && x.mio.grupo && !D.personas.some(function (p) { return p.id === x.mio.grupo.id; })) D.personas.push(mapGrupo(x.mio.grupo));
    }
  }

  function fetchAll() {
    var cred = ls(CRED);
    var jobs = {
      ajustes: get("ajustes?select=clave,valor"),
      programa: get("programa?select=*&order=fecha.asc,hora.asc"),
      avisos: get("avisos?select=*&order=creado.desc")
    };
    if (NAC) jobs.iglesias = get("iglesias?select=*&order=orden.asc");
    else {
      jobs.contactos = get("contactos?select=*&order=orden.asc");
      jobs.alojamientos = get("alojamientos?select=*");
      jobs.grupos = rpc("lista_grupos");
      if (cred && cred.id) jobs.mio = rpc("mi_grupo", { p_id: cred.id, p_codigo: cred.c });
    }
    var keys = Object.keys(jobs);
    return limit(Promise.all(keys.map(function (k) { return jobs[k]; })), 12000).then(function (vals) {
      var x = {}; keys.forEach(function (k, i) { x[k] = vals[i]; });
      if (cred && cred.id && !x.mio) ls(CRED, null); // el código cambió: hay que volver a entrar
      return x;
    });
  }

  // al arrancar, lo último guardado
  var cache = ls(KEY);
  if (cache) try { apply(cache); } catch (e) {}

  var last = 0, busy = null, firstRun = true;
  function nuevosAvisos(x) {
    var vistos = ls(SEEN), ids = (x.avisos || []).filter(function (a) { return forApp(a.app); }).map(function (a) { return a.id; });
    ls(SEEN, ids);
    if (!vistos) return []; // primera vez: no avisar lo que ya estaba
    return (x.avisos || []).filter(function (a) { return forApp(a.app) && vistos.indexOf(a.id) < 0 && (!a.hasta || Date.parse(a.hasta) > Date.now()); });
  }
  function notificar(list) {
    if (!list.length || !("Notification" in window) || Notification.permission !== "granted" || !navigator.serviceWorker) return;
    navigator.serviceWorker.ready.then(function (reg) {
      list.slice(0, 3).forEach(function (a) {
        var t = { horario: "Cambio de horario", perdido: "Objeto perdido", encontrado: "Objeto encontrado", urgente: "Aviso importante" }[a.tipo] || "Aviso de la convención";
        reg.showNotification(t, { body: a.texto, tag: "aviso-" + a.id, icon: window.NOTIF_ICON || "icons/icon-192.png", badge: window.NOTIF_ICON || "icons/icon-192.png",
          data: { tab: a.tipo === "horario" ? "programa" : "inicio" } });
      });
    }).catch(function () {});
  }

  window.HOJA_REFRESH = function (onChange, force) {
    if (busy) return busy;
    if (!force && Date.now() - last < 20000) return Promise.resolve(false);
    if (!navigator.onLine) return Promise.resolve(false);
    last = Date.now();
    busy = fetchAll().then(function (x) {
      var before = JSON.stringify(cache || null), now = JSON.stringify(x);
      var nuevos = nuevosAvisos(x);
      if (before === now) return false;
      cache = x; ls(KEY, x); apply(x);
      if (!firstRun) notificar(nuevos);
      if (onChange) onChange(nuevos);
      return true;
    }).catch(function () { return false; }).then(function (r) { busy = null; firstRun = false; return r; });
    return busy;
  };

  /* Entrar con el código del grupo (delegaciones) */
  window.DB_LOGIN = function (id, codigo) {
    return limit(rpc("mi_grupo", { p_id: id, p_codigo: String(codigo) }), 12000).then(function (r) {
      if (!r) return false;
      ls(CRED, { id: id, c: String(codigo) });
      cache = cache || {}; cache.mio = r; ls(KEY, cache); apply(cache);
      return true;
    }).catch(function () { return null; }); // null = sin conexión
  };
  window.DB_LOGOUT = function () { ls(CRED, null); if (cache) { delete cache.mio; ls(KEY, cache); apply(cache); } };
  window.DB_ON = true;
  /* Encuesta del final: calificación de la convención y de la app */
  window.DB_ENCUESTA = function (d) {
    d.app = APP;
    return limit(rpc("enviar_encuesta", { p_datos: d }), 12000).then(function (r) { return r === true; }).catch(function () { return false; });
  };
  /* Avisos con la app cerrada: guarda la suscripción del celular para que el servidor le mande las notificaciones */
  window.DB_PUSH = function (sub, persona, lang) {
    return limit(rpc("guardar_push", { p: { endpoint: sub.endpoint, keys: sub.keys, app: APP, lang: lang || "es", persona: persona || "" } }), 12000).catch(function () {});
  };

  // Link personal: ?g=br1&c=1234 entra directo a ese grupo
  var m = /[?&]g=([\w-]+)&c=(\d+)/.exec(location.search);
  if (m) {
    window.DB_LINK = { id: m[1], c: m[2] };
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {}
  }

  // revisar cambios cada 45 s mientras está abierto
  setInterval(function () { if (document.visibilityState === "visible" && window.DB_ONCHANGE) window.HOJA_REFRESH(window.DB_ONCHANGE); }, 45000);
})();
