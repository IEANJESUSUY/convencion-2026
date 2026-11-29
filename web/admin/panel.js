/* =====================================================================
   PANEL · Administración y Secretaría de la Convención 2026
   ---------------------------------------------------------------------
   Cada persona entra con su correo y contraseña. Lo que ve depende de su
   rol en la tabla "staff":  super = todo · admin = administración de la
   app · secretaria = secretaría. Las reglas de la base hacen cumplir esto.
   ===================================================================== */
(function () {
  "use strict";
  var SB_URL = "https://tqhkbzasbkstxkbkwtyf.supabase.co";
  var SB_KEY = "sb_publishable_pUBUpr4hdHSKvUl7SzkDoQ_ozmvtuns";
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, storageKey: "panel_auth" } });
  var ROOT = new URL("../", location.href).href;
  var PANEL = window.PANEL || "admin";

  var PAISES = [["br", "🇧🇷 Brasil"], ["ar", "🇦🇷 Argentina"], ["co", "🇨🇴 Colombia"], ["ec", "🇪🇨 Ecuador"], ["cl", "🇨🇱 Chile"], ["us", "🇺🇸 Estados Unidos"]];
  var APPS = [["ambas", "Las dos apps"], ["delegaciones", "Solo delegaciones"], ["nacional", "Solo iglesias de Uruguay"]];
  var TIPOS_P = [["culto", "Culto"], ["comida", "Comida"], ["traslado", "Traslado"], ["general", "Otra actividad"]];
  var TIPOS_A = [["aviso", "Aviso"], ["horario", "Cambio de horario"], ["urgente", "Importante"], ["perdido", "Objeto perdido"], ["encontrado", "Objeto encontrado"]];
  var TIPOS_N = [["nota", "Nota"], ["observacion", "Observación"], ["recomendacion", "Recomendación"], ["problema", "Problema"]];
  var MEDIOS = [["", "—"], ["avion", "Avión"], ["bus", "Ómnibus"], ["barco", "Barco"], ["auto", "Auto propio"]];
  var LUGARES = [["teatro", "Teatro Cervantes"], ["cerroiglesia", "Iglesia El Cerro"], ["curva", "Iglesia Curva de Maroñas"], ["hotel", "Hotel Esplendor"], ["aeropuerto", "Aeropuerto de Carrasco"], ["trescruces", "Terminal Tres Cruces"], ["puerto", "Puerto de Montevideo"], ["", "—"]];
  var MOMENTOS = ["Apertura oficial", "Oración inicial y lectura bíblica", "Popurrí", "Alabanza especial", "Oración", "Ofrenda", "Presentación del predicador", "Predicación", "Coro especial", "Anuncios", "Clausura"];

  var S = { user: null, rol: null, tab: null, rows: {}, lookups: {}, culto: null, pulpito: false, msg: "", signup: false };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lab(list, v) { for (var i = 0; i < list.length; i++) if (list[i][0] === v) return list[i][1]; return v || ""; }
  function $(s) { return document.querySelector(s); }
  function toast(t) { var el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove("on"); }, 2600); }
  function dia(f) { if (!f) return ""; var d = new Date(f + "T12:00:00"); return d.toLocaleDateString("es-UY", { weekday: "long", day: "numeric", month: "long" }); }
  function digits(p) { return String(p || "").replace(/\D/g, ""); }
  function slug(s) { return String(s || "x").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 18) + "_" + Math.random().toString(36).slice(2, 5); }
  function grupoLink(g) { return ROOT + "?g=" + encodeURIComponent(g.id) + "&c=" + encodeURIComponent(g.codigo); }

  /* ---------------- Tablas que se editan ---------------- */
  var T = {
    programa: {
      table: "programa", name: "Programa", one: "actividad", order: [["fecha", true], ["hora", true]],
      lead: "Cultos, comidas y traslados. Si cambiás la hora de algo, el panel te propone avisarles a todos.",
      fields: [
        { k: "titulo", l: "Título", req: true },
        { k: "fecha", l: "Día", type: "date", half: true, req: true }, { k: "tipo", l: "Tipo", type: "select", opts: TIPOS_P, half: true },
        { k: "hora", l: "Empieza", type: "time", half: true }, { k: "fin", l: "Termina", type: "time", half: true, help: "aprox." },
        { k: "nota", l: "Descripción", type: "textarea", help: "lo que ven los hermanos" },
        { k: "equipo", l: "Quién lo dirige" },
        { k: "lugar", l: "Dónde", type: "select", opts: LUGARES, half: true }, { k: "app", l: "Lo ven", type: "select", opts: APPS, half: true },
        { k: "destacado", l: "Destacado (culto de apertura o clausura)", type: "bool" }
      ],
      defaults: { tipo: "culto", app: "ambas", fecha: "2026-12-05", lugar: "teatro" },
      group: function (r) { return r.fecha; }, groupLabel: dia,
      card: function (r) {
        return '<div class="t">' + esc(r.hora || "—") + (r.fin ? "<small>" + esc(r.fin) + "</small>" : "") + '</div><div class="b"><b>' + esc(r.titulo) + "</b>" +
          (r.nota ? "<p>" + esc(r.nota.slice(0, 110)) + (r.nota.length > 110 ? "…" : "") + "</p>" : "") +
          '<div class="chips"><span class="chip ' + (r.tipo === "culto" ? "o" : "") + '">' + esc(lab(TIPOS_P, r.tipo)) + '</span><span class="chip">' + esc(lab(APPS, r.app)) + "</span>" + (r.lugar ? '<span class="chip">' + esc(lab(LUGARES, r.lugar)) + "</span>" : "") + "</div></div>";
      }
    },
    avisos: {
      table: "avisos", name: "Avisos", one: "aviso", order: [["creado", false]],
      lead: "Lo que aparece arriba en Inicio de las apps. Al publicar uno nuevo, les llega como notificación a los que tienen la app abierta o instalada.",
      fields: [
        { k: "texto", l: "Texto del aviso", type: "textarea", req: true },
        { k: "tipo", l: "Tipo", type: "select", opts: TIPOS_A, half: true }, { k: "app", l: "Lo ven", type: "select", opts: APPS, half: true },
        { k: "hasta", l: "Se borra solo el", type: "datetime", help: "opcional" },
        { k: "activo", l: "Publicado", type: "bool" }
      ],
      defaults: { tipo: "aviso", app: "ambas", activo: true },
      card: function (r) {
        return '<div class="b ' + (r.activo ? "" : "off") + '"><b>' + esc(r.texto) + '</b><div class="chips"><span class="chip ' + (r.tipo === "horario" || r.tipo === "urgente" ? "r" : r.tipo === "aviso" ? "o" : "g") + '">' + esc(lab(TIPOS_A, r.tipo)) + '</span><span class="chip">' + esc(lab(APPS, r.app)) + "</span>" +
          (r.activo ? "" : '<span class="chip">No publicado</span>') + '<span class="chip">' + esc(new Date(r.creado).toLocaleString("es-UY", { weekday: "short", hour: "2-digit", minute: "2-digit" })) + "</span></div></div>";
      }
    },
    grupos: {
      table: "grupos", name: "Grupos", one: "grupo", order: [["pais", true], ["orden", true]], textId: true,
      lead: "Cada familia, grupo o persona de las delegaciones. Cada uno entra con su código o con su link personal (mandalo por WhatsApp).",
      fields: [
        { k: "nombre", l: "Nombre", req: true, help: "ej: Família Silva · Grupo 1 · Familia misionera" },
        { k: "pais", l: "País", type: "select", opts: PAISES, half: true }, { k: "rango", l: "Cuántos son", half: true, help: "ej: 4 personas" },
        { k: "alojamiento", l: "Dónde duermen", type: "select", opts: function () { return lk("alojamientos"); }, half: true }, { k: "habitacion", l: "Habitación", half: true, help: "si se sabe" },
        { k: "llegada_medio", l: "Cómo llegan", type: "select", opts: MEDIOS, half: true }, { k: "llegada_fecha", l: "Día de llegada", type: "date", half: true },
        { k: "llegada_hora", l: "Hora de llegada", type: "time", half: true }, { k: "llegada_numero", l: "Vuelo o empresa", half: true },
        { k: "llegada_punto", l: "Dónde los buscan" },
        { k: "transporte", l: "Quién los recibe", type: "select", opts: function () { return lk("contactos"); }, half: true }, { k: "chofer", l: "También los acompaña", type: "select", opts: function () { return lk("contactos"); }, half: true },
        { k: "whatsapp", l: "WhatsApp del grupo", help: "para mandarle su link" },
        { k: "obs", l: "Notas que ve el grupo", type: "textarea" },
        { k: "codigo", l: "Código para entrar", half: true, help: "4 números" }, { k: "orden", l: "Orden en la lista", type: "number", half: true }
      ],
      defaults: { pais: "br", alojamiento: "hotel", orden: 9 },
      group: function (r) { return r.pais; }, groupLabel: function (p) { return lab(PAISES, p); },
      card: function (r) {
        var a = lk("alojamientos").filter(function (x) { return x[0] === r.alojamiento; })[0];
        return '<div class="b"><b>' + esc(r.nombre) + "</b><p>" + esc(r.rango) + (a ? " · " + esc(a[1]) : "") + (r.llegada_fecha ? " · llega " + esc(dia(r.llegada_fecha).split(",")[0]) + (r.llegada_hora ? " " + esc(r.llegada_hora) : "") : "") + "</p>" +
          '<div class="chips"><span class="chip o">Código <span class="code">' + esc(r.codigo) + "</span></span></div>" +
          '<div class="row-btns"><button class="btn sm" data-a="copyLink" data-v="' + esc(r.id) + '">Copiar link</button><button class="btn sm" data-a="waLink" data-v="' + esc(r.id) + '">Mandar por WhatsApp</button><button class="btn sm" data-a="verComo" data-v="' + esc(r.id) + '">Ver como</button></div></div>';
      }
    },
    alojamientos: {
      table: "alojamientos", name: "Hospedajes", one: "hospedaje", order: [["nombre", true]], textId: true,
      lead: "Hotel, casas e iglesias donde duermen. Solo el hotel lo ven todos; los demás, solo el grupo que duerme ahí.",
      fields: [
        { k: "nombre", l: "Nombre", req: true }, { k: "tipo", l: "Tipo", half: true, help: "Hotel, Casa de familia…" }, { k: "desayuno", l: "Desayuno", half: true },
        { k: "direccion", l: "Dirección" },
        { k: "lat", l: "Latitud", type: "number", half: true, help: "del mapa" }, { k: "lng", l: "Longitud", type: "number", half: true },
        { k: "checkin", l: "Check-in", half: true }, { k: "checkout", l: "Check-out", half: true },
        { k: "nota", l: "Nota", type: "textarea" },
        { k: "aprox", l: "Casa de familia: el mapa marca la zona y no muestra «Cómo llegar»", type: "bool" },
        { k: "sin_zona", l: "No sabemos la zona (las distancias se miden desde el teatro)", type: "bool" },
        { k: "publico", l: "Lo ven todos (solo para el hotel)", type: "bool" }
      ],
      defaults: { checkin: "A coordinar", checkout: "A coordinar", desayuno: "Con la convención (ver programa)", lat: -34.9083342, lng: -56.1975172 },
      card: function (r) { return '<div class="b"><b>' + esc(r.nombre) + "</b><p>" + esc(r.direccion) + '</p><div class="chips"><span class="chip">' + esc(r.tipo) + "</span>" + (r.publico ? '<span class="chip g">Lo ven todos</span>' : "") + (r.aprox ? '<span class="chip">Zona aproximada</span>' : "") + "</div></div>"; }
    },
    contactos: {
      table: "contactos", name: "Contactos", one: "contacto", order: [["orden", true]], textId: true,
      lead: "El equipo que ven las delegaciones en Contactos. Si no marcás ningún país, lo ven todos.",
      fields: [
        { k: "nombre", l: "Nombre", req: true }, { k: "area", l: "Qué hace", help: "ej: Delegación de Brasil" },
        { k: "whatsapp", l: "WhatsApp", half: true, help: "+598 9…" }, { k: "horario", l: "Horario", half: true },
        { k: "paises", l: "Lo ven", type: "multi", opts: PAISES },
        { k: "orden", l: "Orden", type: "number" }
      ],
      defaults: { horario: "Todo el día", paises: [], orden: 9 },
      card: function (r) { return '<div class="b"><b>' + esc(r.nombre) + "</b><p>" + esc(r.area) + " · " + esc(r.whatsapp || "sin número") + '</p><div class="chips">' + (r.paises && r.paises.length ? r.paises.map(function (p) { return '<span class="chip">' + esc(lab(PAISES, p)) + "</span>"; }).join("") : '<span class="chip g">Todas las delegaciones</span>') + "</div></div>"; }
    },
    iglesias: {
      table: "iglesias", name: "Iglesias", one: "iglesia", order: [["orden", true]], textId: true,
      lead: "Las iglesias de Uruguay (versión nacional). Lo único que ven de contacto es el pastor.",
      fields: [
        { k: "nombre", l: "Nombre", req: true, half: true }, { k: "depto", l: "Departamento", half: true },
        { k: "pastor", l: "Pastor", half: true }, { k: "pastor_tel", l: "Teléfono del pastor", half: true, help: "vacío = sin botón" },
        { k: "direccion", l: "Dirección" },
        { k: "lat", l: "Latitud", type: "number", half: true }, { k: "lng", l: "Longitud", type: "number", half: true },
        { k: "exacta", l: "La dirección es exacta", type: "bool" },
        { k: "horarios", l: "Horarios de culto", type: "list", help: "uno por línea" },
        { k: "facebook", l: "Facebook", half: true }, { k: "web", l: "Página web", half: true },
        { k: "nueva", l: "Obra nueva", type: "bool" },
        { k: "orden", l: "Orden", type: "number" }
      ],
      defaults: { exacta: true, horarios: [], orden: 20, foto: "../img/logo.png" },
      card: function (r) {
        return '<div class="b"><b>' + esc(r.nombre) + "</b><p>" + esc(r.pastor) + (r.pastor_tel ? " · " + esc(r.pastor_tel) : ' · <span style="color:var(--bad)">falta teléfono</span>') + "</p>" +
          '<div class="row-btns"><button class="btn sm" data-a="verIglesia" data-v="' + esc(r.id) + '">Ver como</button></div></div>';
      }
    },
    staff: {
      table: "staff", name: "Equipo", one: "persona", order: [["rol", true]], pk: "email",
      lead: "Quién puede entrar al panel. Cada uno crea su contraseña la primera vez con «Crear mi acceso», usando el mismo correo.",
      fields: [
        { k: "email", l: "Correo", req: true, help: "el que usa para entrar" }, { k: "nombre", l: "Nombre" },
        { k: "rol", l: "Rol", type: "select", opts: [["super", "Encargado (entra a todo)"], ["admin", "Administración de la app"], ["secretaria", "Secretaría"]] }
      ],
      defaults: { rol: "secretaria" },
      card: function (r) { return '<div class="b"><b>' + esc(r.nombre || r.email) + "</b><p>" + esc(r.email) + '</p><div class="chips"><span class="chip o">' + esc({ super: "Encargado", admin: "Administración", secretaria: "Secretaría" }[r.rol]) + "</span></div></div>"; }
    },
    notas: {
      table: "notas", name: "Notas", one: "nota", order: [["resuelto", true], ["creado", false]],
      lead: "Observaciones, recomendaciones y problemas. Son internas: no las ven los hermanos.",
      fields: [{ k: "texto", l: "Nota", type: "textarea", req: true }, { k: "tipo", l: "Tipo", type: "select", opts: TIPOS_N, half: true }, { k: "resuelto", l: "Resuelto", type: "bool", half: true }],
      defaults: { tipo: "nota" },
      card: function (r) { return '<div class="b ' + (r.resuelto ? "off" : "") + '"><b>' + esc(r.texto) + '</b><div class="chips"><span class="chip ' + (r.tipo === "problema" ? "r" : "o") + '">' + esc(lab(TIPOS_N, r.tipo)) + "</span>" + (r.resuelto ? '<span class="chip g">Resuelto</span>' : "") + '<span class="chip">' + esc(r.autor) + " · " + esc(new Date(r.creado).toLocaleString("es-UY", { weekday: "short", hour: "2-digit", minute: "2-digit" })) + "</span></div></div>"; }
    }
  };
  var TABS = {
    admin: [["programa", "Programa"], ["avisos", "Avisos"], ["grupos", "Grupos"], ["alojamientos", "Hospedajes"], ["contactos", "Contactos"], ["iglesias", "Iglesias"], ["ajustes", "Ajustes"], ["staff", "Equipo"]],
    secretaria: [["orden", "Orden de culto"], ["registro", "Asistencia y ofrenda"], ["perdidos", "Objetos perdidos"], ["notas", "Notas"]]
  };
  function myTabs() {
    var t = [];
    if (S.rol === "super") t = (PANEL === "secretaria" ? TABS.secretaria.concat(TABS.admin) : TABS.admin.concat(TABS.secretaria));
    else if (S.rol === "admin") t = TABS.admin.filter(function (x) { return x[0] !== "staff"; });
    else if (S.rol === "secretaria") t = TABS.secretaria;
    return t;
  }
  function lk(name) {
    var rows = S.lookups[name] || [];
    return [["", "—"]].concat(rows.map(function (r) { return [r.id, r.nombre]; }));
  }

  /* ---------------- Datos ---------------- */
  function load(name) {
    var cfg = T[name]; if (!cfg) return Promise.resolve();
    var q = sb.from(cfg.table).select("*");
    (cfg.order || []).forEach(function (o) { q = q.order(o[0], { ascending: o[1] }); });
    return q.then(function (r) { if (r.error) throw r.error; S.rows[name] = r.data; });
  }
  function loadLookups() {
    return Promise.all([
      sb.from("alojamientos").select("id,nombre").order("nombre"),
      sb.from("contactos").select("id,nombre").order("orden"),
      sb.from("programa").select("id,fecha,hora,fin,titulo,tipo").eq("tipo", "culto").order("fecha").order("hora")
    ]).then(function (r) { S.lookups.alojamientos = r[0].data || []; S.lookups.contactos = r[1].data || []; S.lookups.cultos = r[2].data || []; });
  }

  /* ---------------- Pantallas ---------------- */
  function render() {
    var app = $("#app");
    if (S.pulpito) { app.innerHTML = pulpitoHTML(); return; }
    if (!S.user) { app.innerHTML = loginHTML(); return; }
    if (!S.rol) { app.innerHTML = topHTML([]) + '<main><div class="login"><h2>Sin acceso</h2><p>Tu correo (' + esc(S.user.email) + ') todavía no está en el equipo. Pedile a un encargado que te agregue en <b>Equipo</b> y volvé a entrar.</p><button class="btn" data-a="logout">Salir</button></div></main>'; return; }
    var tabs = myTabs();
    if (!tabs.some(function (t) { return t[0] === S.tab; })) S.tab = tabs[0][0];
    app.innerHTML = topHTML(tabs) + "<main>" + bodyHTML() + "</main>";
  }
  function topHTML(tabs) {
    var title = PANEL === "secretaria" ? "Secretaría" : "Administración";
    return '<header class="top"><div class="top-row"><img src="../icons/icon-192.png" alt=""><h1>' + title + "<small>Convención Nacional 2026</small></h1>" +
      (S.user ? '<div class="who">' + esc(S.user.email) + '<br><button data-a="logout">Salir</button></div>' : "") + "</div>" +
      (tabs.length ? '<nav class="tabs">' + tabs.map(function (t) { return '<button class="' + (t[0] === S.tab ? "on" : "") + '" data-a="tab" data-v="' + t[0] + '">' + esc(t[1]) + "</button>"; }).join("") + "</nav>" : "") + "</header>";
  }
  function loginHTML() {
    return '<main><div class="login"><img src="../icons/icon-192.png" alt="" style="width:56px;border-radius:12px;margin-bottom:14px"><h2>' + (S.signup ? "Crear mi acceso" : (PANEL === "secretaria" ? "Secretaría" : "Administración")) + "</h2>" +
      "<p>" + (S.signup ? "Usá el mismo correo que te agregaron en el equipo y elegí una contraseña (mínimo 8 letras o números)." : "Entrá con tu correo y tu contraseña.") + "</p>" +
      (S.msg ? '<div class="msg ' + (S.msgBad ? "bad" : "") + '">' + S.msg + "</div>" : "") +
      '<form id="loginForm"><label class="f"><span>Correo</span><input type="email" name="email" autocomplete="email" required></label>' +
      '<label class="f"><span>Contraseña</span><input type="password" name="pass" autocomplete="' + (S.signup ? "new-password" : "current-password") + '" minlength="8" required></label>' +
      '<button class="btn orange" style="width:100%" type="submit">' + (S.signup ? "Crear acceso" : "Entrar") + "</button></form>" +
      '<p style="margin:14px 0 0;text-align:center"><button class="btn sm" data-a="toggleSignup">' + (S.signup ? "Ya tengo acceso" : "Es mi primera vez: crear mi acceso") + "</button></p></div></main>";
  }

  function bodyHTML() {
    var t = S.tab;
    if (t === "ajustes") return ajustesHTML();
    if (t === "orden") return ordenHTML();
    if (t === "registro") return registroHTML();
    if (t === "perdidos") return perdidosHTML();
    var cfg = T[t], rows = S.rows[t];
    if (!rows) return '<div class="empty">Cargando…</div>';
    var h = '<p class="lead">' + esc(cfg.lead) + "</p>";
    if (!rows.length) h += '<div class="empty">Todavía no hay nada acá.</div>';
    if (cfg.group) {
      var groups = {}, orderG = [];
      rows.forEach(function (r) { var g = cfg.group(r); if (!groups[g]) { groups[g] = []; orderG.push(g); } groups[g].push(r); });
      orderG.forEach(function (g) { h += '<h2 class="h">' + esc(cfg.groupLabel(g)) + '</h2><div class="list">' + groups[g].map(cardHTML).join("") + "</div>"; });
    } else h += '<div class="list">' + rows.map(cardHTML).join("") + "</div>";
    return h + '<button class="btn orange fab" data-a="new">+ Agregar ' + esc(cfg.one) + "</button>";
  }
  function cardHTML(r) {
    var cfg = T[S.tab], pk = cfg.pk || "id";
    return '<div class="card" data-a="edit" data-v="' + esc(r[pk]) + '" role="button" tabindex="0">' + cfg.card(r) + "</div>";
  }

  /* ---------------- Formulario ---------------- */
  function fieldHTML(f, v) {
    var id = "f_" + f.k, help = f.help ? " <em>· " + esc(f.help) + "</em>" : "", inp;
    if (f.type === "bool") return '<label class="check"><input type="checkbox" name="' + f.k + '"' + (v ? " checked" : "") + "> " + esc(f.l) + "</label>";
    if (f.type === "textarea") inp = '<textarea name="' + f.k + '" id="' + id + '">' + esc(v) + "</textarea>";
    else if (f.type === "list") inp = '<textarea name="' + f.k + '" id="' + id + '">' + esc((v || []).join("\n")) + "</textarea>";
    else if (f.type === "select") { var o = typeof f.opts === "function" ? f.opts() : f.opts; inp = '<select name="' + f.k + '" id="' + id + '">' + o.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (String(v == null ? "" : v) === x[0] ? " selected" : "") + ">" + esc(x[1]) + "</option>"; }).join("") + "</select>"; }
    else if (f.type === "multi") return '<div class="f"><span>' + esc(f.l) + help + '</span><div class="checks">' + f.opts.map(function (x) { return '<label class="check"><input type="checkbox" name="' + f.k + '" value="' + x[0] + '"' + ((v || []).indexOf(x[0]) >= 0 ? " checked" : "") + "> " + esc(x[1]) + "</label>"; }).join("") + "</div></div>";
    else {
      var type = { date: "date", time: "time", number: "number", datetime: "datetime-local" }[f.type] || "text";
      var val = v == null ? "" : v;
      if (f.type === "datetime" && val) { var d = new Date(val); val = new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); }
      inp = '<input type="' + type + '" name="' + f.k + '" id="' + id + '" value="' + esc(val) + '"' + (f.type === "number" ? ' step="any" inputmode="decimal"' : "") + (f.req ? " required" : "") + ">";
    }
    return '<label class="f" for="' + id + '"><span>' + esc(f.l) + help + "</span>" + inp + "</label>";
  }
  function openForm(name, row) {
    var cfg = T[name], isNew = !row, r = row || JSON.parse(JSON.stringify(cfg.defaults || {}));
    var h = '<div class="sheet-bg" data-a="closeBg"><div class="sheet" role="dialog" aria-modal="true"><h2>' + (isNew ? "Nuevo: " + esc(cfg.one) : esc(cfg.one)) + '</h2><form id="editForm">';
    var fs = cfg.fields;
    for (var i = 0; i < fs.length; i++) {
      if (fs[i].half && fs[i + 1] && fs[i + 1].half) { h += '<div class="two">' + fieldHTML(fs[i], r[fs[i].k]) + fieldHTML(fs[i + 1], r[fs[i + 1].k]) + "</div>"; i++; }
      else h += fieldHTML(fs[i], r[fs[i].k]);
    }
    h += '<div class="acts">' + (isNew ? "<span></span>" : '<button type="button" class="btn bad" data-a="del">Borrar</button>') + '<div style="display:flex;gap:8px"><button type="button" class="btn" data-a="close">Cancelar</button><button type="submit" class="btn orange">Guardar</button></div></div></form></div></div>';
    var wrap = document.createElement("div"); wrap.id = "sheet"; wrap.innerHTML = h; document.body.appendChild(wrap);
    S.editing = { name: name, row: row };
    var first = wrap.querySelector("input:not([type=checkbox]),textarea"); if (first && isNew) setTimeout(function () { first.focus(); }, 60);
  }
  function closeForm() { var s = $("#sheet"); if (s) s.remove(); S.editing = null; }
  function readForm(form, cfg) {
    var out = {};
    cfg.fields.forEach(function (f) {
      if (f.type === "bool") out[f.k] = form.elements[f.k].checked;
      else if (f.type === "multi") out[f.k] = Array.prototype.filter.call(form.querySelectorAll('input[name="' + f.k + '"]'), function (x) { return x.checked; }).map(function (x) { return x.value; });
      else if (f.type === "list") out[f.k] = form.elements[f.k].value.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
      else {
        var v = form.elements[f.k].value.trim();
        if (f.type === "number") out[f.k] = v === "" ? null : parseFloat(v.replace(",", "."));
        else if (f.type === "date") out[f.k] = v || null;
        else if (f.type === "datetime") out[f.k] = v ? new Date(v).toISOString() : null;
        else if (f.type === "select" && (f.k === "alojamiento") && !v) out[f.k] = null;
        else out[f.k] = v;
      }
    });
    return out;
  }
  function save(form) {
    var ed = S.editing, cfg = T[ed.name], pk = cfg.pk || "id", data = readForm(form, cfg), old = ed.row;
    var q;
    if (old) q = sb.from(cfg.table).update(data).eq(pk, old[pk]).select();
    else {
      if (cfg.textId && !data.id) data.id = slug(data.nombre);
      if (ed.name === "notas" || ed.name === "avisos") data.autor = S.user.email;
      if (ed.name === "iglesias" && !data.saludo) data.saludo = "Hermanos de " + data.nombre;
      if (ed.name === "iglesias") data.foto = cfg.defaults.foto;
      q = sb.from(cfg.table).insert(data).select();
    }
    return q.then(function (r) {
      if (r.error) { toast("No se pudo guardar: " + r.error.message); return; }
      closeForm(); toast("Guardado");
      var saved = r.data && r.data[0];
      return Promise.all([load(ed.name), loadLookups()]).then(function () {
        render();
        if (ed.name === "programa" && old && saved && (old.hora !== saved.hora || old.fin !== saved.fin || old.fecha !== saved.fecha)) proponerAviso(old, saved);
      });
    });
  }
  function proponerAviso(old, r) {
    var cuando = (old.fecha !== r.fecha ? dia(r.fecha) + " a las " : "a las ") + r.hora;
    var txt = "⏰ Cambio de horario: " + r.titulo + " ahora empieza " + cuando + (r.fin ? " (termina tipo " + r.fin + ")" : "") + ".";
    var wrap = document.createElement("div"); wrap.id = "sheet";
    wrap.innerHTML = '<div class="sheet-bg"><div class="sheet"><h2>¿Avisamos a todos?</h2><p class="lead">Cambiaste el horario. Este aviso les llega a ' + esc(lab(APPS, r.app).toLowerCase()) + ' y queda arriba en Inicio hasta que termine ese día.</p>' +
      '<label class="f"><span>Texto del aviso</span><textarea id="avisoTxt">' + esc(txt) + '</textarea></label><div class="acts"><button class="btn" data-a="close">No avisar</button><button class="btn orange" data-a="sendAviso" data-v="' + esc(r.app) + '|' + esc(r.fecha) + '">Enviar aviso</button></div></div></div>';
    document.body.appendChild(wrap);
  }

  /* ---------------- Ajustes ---------------- */
  function ajustesHTML() {
    var rows = S.rows.ajustes;
    if (!rows) return '<div class="empty">Cargando…</div>';
    return '<p class="lead">Datos generales de las dos apps. <b>modo_prueba</b>: con «si», los botones de WhatsApp y llamar no abren números reales; poné «no» cuando todo esté listo.</p><form id="ajForm"><div class="list">' +
      rows.map(function (r) { return '<label class="f card" style="display:block"><span>' + esc(r.clave.replace(/_/g, " ")) + (r.ayuda ? " <em>· " + esc(r.ayuda) + "</em>" : "") + '</span><input name="' + esc(r.clave) + '" value="' + esc(r.valor) + '"></label>'; }).join("") +
      '</div><button class="btn orange fab" type="submit">Guardar ajustes</button></form>';
  }

  /* ---------------- Secretaría: orden de culto ---------------- */
  function cultoSel() {
    var cs = S.lookups.cultos || [];
    if (!S.culto && cs.length) {
      var now = new Date(), pick = cs[0];
      cs.forEach(function (c) { if (new Date(c.fecha + "T" + (c.hora || "00:00")) - 30 * 6e4 <= now) pick = c; });
      S.culto = pick.id;
    }
    return '<nav class="chips" style="margin-bottom:14px">' + cs.map(function (c) { return '<button class="chip ' + (c.id === S.culto ? "o" : "") + '" style="padding:8px 12px;font-size:13.5px" data-a="pickCulto" data-v="' + c.id + '">' + esc(c.titulo.split(":")[0]) + " · " + esc(new Date(c.fecha + "T12:00").toLocaleDateString("es-UY", { weekday: "short" })) + " " + esc(c.hora) + "</button>"; }).join("") + "</nav>";
  }
  function ordenHTML() {
    var h = '<p class="lead">El orden de cada culto, para la tablet del púlpito. Agregá momentos, movelos con las flechas y marcá los que ya pasaron.</p>' + cultoSel();
    var c = (S.lookups.cultos || []).filter(function (x) { return x.id === S.culto; })[0];
    if (!c) return h + '<div class="empty">No hay cultos cargados en el Programa.</div>';
    var items = S.rows.orden || [];
    h += '<h2 class="h">' + esc(c.titulo) + '</h2><div class="row-btns" style="margin:0 0 14px"><button class="btn dark" data-a="pulpito">Abrir en modo púlpito</button></div><div class="oc">';
    if (!items.length) h += '<div class="empty">Todavía no hay momentos. Tocá «+ Agregar momento».</div>';
    items.forEach(function (it, i) {
      h += '<div class="oc-item ' + (it.hecho ? "done" : "") + '"><span class="n">' + (i + 1) + '</span><div class="b" data-a="editOC" data-v="' + it.id + '" role="button"><b>' + esc(it.titulo) + "</b>" + (it.responsable || it.detalle ? "<p>" + esc([it.responsable, it.detalle].filter(Boolean).join(" · ")) + "</p>" : "") + "</div>" +
        '<button class="btn sm" data-a="doneOC" data-v="' + it.id + '">' + (it.hecho ? "↺" : "✓") + '</button><div class="mv"><button data-a="upOC" data-v="' + it.id + '" aria-label="Subir">▲</button><button data-a="downOC" data-v="' + it.id + '" aria-label="Bajar">▼</button></div></div>';
    });
    return h + '</div><button class="btn orange fab" data-a="newOC">+ Agregar momento</button>';
  }
  function loadOrden() {
    if (!S.culto) return Promise.resolve();
    return sb.from("orden_culto").select("*").eq("culto", S.culto).order("orden").then(function (r) { S.rows.orden = r.data || []; });
  }
  function openOC(item) {
    var r = item || { titulo: "", responsable: "", detalle: "" };
    var wrap = document.createElement("div"); wrap.id = "sheet";
    wrap.innerHTML = '<div class="sheet-bg" data-a="closeBg"><div class="sheet"><h2>' + (item ? "Momento" : "Nuevo momento") + '</h2><form id="ocForm">' +
      '<label class="f"><span>Qué es</span><input name="titulo" list="momentos" value="' + esc(r.titulo) + '" required placeholder="ej: Alabanza especial"><datalist id="momentos">' + MOMENTOS.map(function (m) { return '<option value="' + esc(m) + '">'; }).join("") + "</datalist></label>" +
      '<label class="f"><span>Quién <em>· quién canta, quién dirige o predica</em></span><input name="responsable" value="' + esc(r.responsable) + '"></label>' +
      '<label class="f"><span>Detalle <em>· coros, canción, observación</em></span><textarea name="detalle">' + esc(r.detalle) + "</textarea></label>" +
      '<div class="acts">' + (item ? '<button type="button" class="btn bad" data-a="delOC" data-v="' + item.id + '">Borrar</button>' : "<span></span>") + '<div style="display:flex;gap:8px"><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn orange" type="submit">Guardar</button></div></div></form></div></div>';
    document.body.appendChild(wrap); S.editingOC = item || null;
    if (!item) setTimeout(function () { wrap.querySelector("input").focus(); }, 60);
  }
  function moveOC(id, dir) {
    var items = S.rows.orden || [], i = items.findIndex(function (x) { return x.id === id; }), j = i + dir;
    if (i < 0 || j < 0 || j >= items.length) return;
    var a = items[i], b = items[j];
    items[i] = b; items[j] = a; render();
    Promise.all(items.map(function (x, k) { return x.orden !== k ? sb.from("orden_culto").update({ orden: k }).eq("id", x.id) : null; })).then(function () { items.forEach(function (x, k) { x.orden = k; }); });
  }

  /* Modo púlpito: pantalla grande, siempre prendida, se actualiza sola */
  var channel = null, wake = null, clockT = null;
  function pulpitoHTML() {
    var c = (S.lookups.cultos || []).filter(function (x) { return x.id === S.culto; })[0] || {};
    var items = S.rows.orden || [], cur = items.findIndex(function (x) { return !x.hecho; });
    var now = new Date();
    return '<div class="pulpito"><header><div><h2>' + esc(c.titulo || "Culto") + '</h2></div><div style="display:flex;gap:14px;align-items:center"><span class="clock" id="clock">' + now.toLocaleTimeString("es-UY", { hour: "2-digit", minute: "2-digit", hour12: false }) + '</span><button class="x" data-a="closePulpito">Salir</button></div></header><ol>' +
      (items.length ? items.map(function (it, i) { return '<li class="' + (it.hecho ? "done" : i === cur ? "now" : "") + '" data-a="doneOC" data-v="' + it.id + '"><span class="k">' + (i + 1) + "</span><div>" + esc(it.titulo) + (it.responsable || it.detalle ? "<small>" + esc([it.responsable, it.detalle].filter(Boolean).join(" · ")) + "</small>" : "") + "</div></li>"; }).join("") : '<li>Todavía no hay orden cargado para este culto.</li>') +
      '</ol><p style="opacity:.45;font-size:14px;margin-top:16px">Tocá un momento para marcarlo como hecho. Se actualiza solo si alguien cambia el orden.</p></div>';
  }
  function openPulpito() {
    S.pulpito = true; render();
    try { if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {}); } catch (e) {}
    if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (w) { wake = w; }).catch(function () {});
    clockT = setInterval(function () { var el = $("#clock"); if (el) el.textContent = new Date().toLocaleTimeString("es-UY", { hour: "2-digit", minute: "2-digit", hour12: false }); }, 15000);
  }
  function closePulpito() {
    S.pulpito = false; clearInterval(clockT);
    if (wake) { try { wake.release(); } catch (e) {} wake = null; }
    if (document.fullscreenElement) try { document.exitFullscreen(); } catch (e) {}
    render();
  }
  function subscribeOrden() {
    if (channel) sb.removeChannel(channel);
    channel = sb.channel("orden").on("postgres_changes", { event: "*", schema: "public", table: "orden_culto" }, function () {
      loadOrden().then(function () { if (S.tab === "orden" || S.pulpito) render(); });
    }).subscribe();
  }
  document.addEventListener("visibilitychange", function () { if (S.pulpito && document.visibilityState === "visible" && navigator.wakeLock && !wake) navigator.wakeLock.request("screen").then(function (w) { wake = w; }).catch(function () {}); });

  /* ---------------- Secretaría: asistencia y ofrenda ---------------- */
  function registroHTML() {
    var cs = S.lookups.cultos || [], regs = {};
    (S.rows.registro || []).forEach(function (r) { regs[r.culto] = r; });
    var tot = { a: 0, o: 0, l: 0, b: 0 };
    Object.keys(regs).forEach(function (k) { var r = regs[k]; tot.a += r.asistencia || 0; tot.o += Number(r.ofrenda) || 0; tot.l += r.llenos || 0; tot.b += r.bautismos || 0; });
    var h = '<p class="lead">Por cada culto: cuántos vinieron, la ofrenda y los llenos del Espíritu Santo. Solo lo ve secretaría.</p><div class="stat"><div><b>' + tot.a + "</b><span>Asistencia total</span></div><div><b>$ " + tot.o.toLocaleString("es-UY") + "</b><span>Ofrendas</span></div><div><b>" + tot.l + "</b><span>Llenos del Espíritu Santo</span></div><div><b>" + tot.b + "</b><span>Bautismos</span></div></div>";
    h += '<div class="list" style="margin-top:16px">' + cs.map(function (c) {
      var r = regs[c.id] || {};
      return '<form class="card" style="display:block" data-culto="' + c.id + '"><b>' + esc(c.titulo) + "</b><p>" + esc(dia(c.fecha)) + " · " + esc(c.hora) + '</p><div class="two" style="margin-top:10px">' +
        '<label class="f"><span>Asistencia</span><input type="number" inputmode="numeric" name="asistencia" value="' + esc(r.asistencia == null ? "" : r.asistencia) + '"></label>' +
        '<label class="f"><span>Ofrenda ($)</span><input type="number" inputmode="decimal" step="any" name="ofrenda" value="' + esc(r.ofrenda == null ? "" : r.ofrenda) + '"></label>' +
        '<label class="f"><span>Llenos del Espíritu Santo</span><input type="number" inputmode="numeric" name="llenos" value="' + esc(r.llenos == null ? "" : r.llenos) + '"></label>' +
        '<label class="f"><span>Bautismos</span><input type="number" inputmode="numeric" name="bautismos" value="' + esc(r.bautismos == null ? "" : r.bautismos) + '"></label></div>' +
        '<label class="f"><span>Notas</span><textarea name="notas" style="min-height:60px">' + esc(r.notas || "") + '</textarea></label><button class="btn orange sm" type="submit">Guardar</button></form>';
    }).join("") + "</div>";
    return h;
  }

  /* ---------------- Secretaría: objetos perdidos ---------------- */
  function perdidosHTML() {
    var rows = (S.rows.perdidos || []);
    var h = '<p class="lead">Publicá un objeto perdido o encontrado: aparece en las dos apps y les llega como aviso. Cuando se resuelva, tocá «Ya está».</p>';
    if (!rows.length) h += '<div class="empty">No hay objetos publicados.</div>';
    h += '<div class="list">' + rows.map(function (r) {
      return '<div class="card"><div class="b ' + (r.activo ? "" : "off") + '"><b>' + esc(r.texto) + '</b><div class="chips"><span class="chip ' + (r.tipo === "perdido" ? "r" : "g") + '">' + esc(lab(TIPOS_A, r.tipo)) + "</span>" + (r.activo ? "" : '<span class="chip">Resuelto</span>') + "</div>" +
        (r.activo ? '<div class="row-btns"><button class="btn sm" data-a="perdidoOk" data-v="' + r.id + '">Ya está</button></div>' : "") + "</div></div>";
    }).join("") + "</div>";
    return h + '<button class="btn orange fab" data-a="newPerdido">+ Publicar objeto</button>';
  }
  function openPerdido() {
    var wrap = document.createElement("div"); wrap.id = "sheet";
    wrap.innerHTML = '<div class="sheet-bg" data-a="closeBg"><div class="sheet"><h2>Objeto perdido o encontrado</h2><form id="perdForm">' +
      '<label class="f"><span>¿Qué pasó?</span><select name="tipo"><option value="encontrado">Encontramos algo</option><option value="perdido">Alguien perdió algo</option></select></label>' +
      '<label class="f"><span>Descripción <em>· qué es, dónde y a quién avisar</em></span><textarea name="texto" required placeholder="ej: Se encontró una campera azul en la fila 5 del teatro. Retirarla en la mesa de recepción."></textarea></label>' +
      '<div class="acts"><span></span><div style="display:flex;gap:8px"><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn orange" type="submit">Publicar en las apps</button></div></div></form></div></div>';
    document.body.appendChild(wrap); setTimeout(function () { wrap.querySelector("textarea").focus(); }, 60);
  }

  /* ---------------- Carga por pestaña ---------------- */
  function openTab(t) {
    S.tab = t; render();
    var p;
    if (t === "orden") p = loadLookups().then(function () { cultoSel(); return loadOrden(); }).then(subscribeOrden);
    else if (t === "registro") p = loadLookups().then(function () { return sb.from("registro_culto").select("*"); }).then(function (r) { S.rows.registro = r.data || []; });
    else if (t === "perdidos") p = sb.from("avisos").select("*").in("tipo", ["perdido", "encontrado"]).order("creado", { ascending: false }).then(function (r) { S.rows.perdidos = r.data || []; });
    else if (t === "ajustes") p = sb.from("ajustes").select("*").order("clave").then(function (r) { S.rows.ajustes = r.data || []; });
    else p = Promise.all([load(t), loadLookups()]);
    p.then(render).catch(function (e) { toast("Error: " + (e.message || e)); });
  }

  /* ---------------- Eventos ---------------- */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-a]"); if (!el) return;
    var a = el.getAttribute("data-a"), v = el.getAttribute("data-v");
    if (a === "closeBg" && e.target !== el) return;
    var rows = S.rows[S.tab] || [];
    switch (a) {
      case "tab": closeForm(); openTab(v); break;
      case "logout": sb.auth.signOut().then(function () { S.user = null; S.rol = null; render(); }); break;
      case "toggleSignup": S.signup = !S.signup; S.msg = ""; render(); break;
      case "new": openForm(S.tab, null); break;
      case "edit": var pk = T[S.tab].pk || "id"; openForm(S.tab, rows.filter(function (r) { return String(r[pk]) === v; })[0]); break;
      case "close": case "closeBg": closeForm(); break;
      case "del":
        if (!confirm("¿Borrar esto? No se puede deshacer.")) return;
        var ed = S.editing, cfg = T[ed.name], k = cfg.pk || "id";
        sb.from(cfg.table).delete().eq(k, ed.row[k]).then(function (r) { if (r.error) return toast("No se pudo borrar: " + r.error.message); closeForm(); toast("Borrado"); load(ed.name).then(render); });
        break;
      case "sendAviso":
        var pr = v.split("|"), txt = $("#avisoTxt").value.trim(); if (!txt) return;
        sb.from("avisos").insert({ texto: txt, tipo: "horario", app: pr[0], hasta: new Date(pr[1] + "T23:59:00-03:00").toISOString(), autor: S.user.email }).then(function (r) { if (r.error) return toast(r.error.message); closeForm(); toast("Aviso enviado a todos"); });
        break;
      case "copyLink": case "waLink": case "verComo":
        e.stopPropagation();
        var g = (S.rows.grupos || []).filter(function (x) { return x.id === v; })[0]; if (!g) return;
        var link = grupoLink(g);
        if (a === "copyLink") { (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(function () { toast("Link copiado"); }, function () { prompt("Copiá este link:", link); }); }
        else if (a === "waLink") { var msg = (g.pais === "br" ? "Olá! Este é o portal da Convenção 2026 para vocês: " : "¡Hola! Este es el portal de la Convención 2026 para ustedes: ") + link; window.open("https://wa.me/" + digits(g.whatsapp) + "?text=" + encodeURIComponent(msg), "_blank"); }
        else window.open(link, "_blank");
        break;
      case "verIglesia": e.stopPropagation(); window.open(ROOT + "nacional/?ig=" + encodeURIComponent(v), "_blank"); break;
      case "pickCulto": S.culto = v; S.rows.orden = null; render(); loadOrden().then(render); break;
      case "newOC": openOC(null); break;
      case "editOC": openOC((S.rows.orden || []).filter(function (x) { return x.id === v; })[0]); break;
      case "delOC": if (!confirm("¿Borrar este momento?")) return; sb.from("orden_culto").delete().eq("id", v).then(function () { closeForm(); loadOrden().then(render); }); break;
      case "doneOC": var it = (S.rows.orden || []).filter(function (x) { return x.id === v; })[0]; if (!it) return; it.hecho = !it.hecho; render(); sb.from("orden_culto").update({ hecho: it.hecho }).eq("id", v).then(function () {}); break;
      case "upOC": moveOC(v, -1); break;
      case "downOC": moveOC(v, 1); break;
      case "pulpito": openPulpito(); break;
      case "closePulpito": closePulpito(); break;
      case "newPerdido": openPerdido(); break;
      case "perdidoOk": sb.from("avisos").update({ activo: false }).eq("id", v).then(function () { toast("Listo, ya no aparece en las apps"); openTab("perdidos"); }); break;
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (S.pulpito) closePulpito(); else closeForm(); }
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("card") && e.target.getAttribute("data-a")) { e.preventDefault(); e.target.click(); }
  });
  document.addEventListener("submit", function (e) {
    var f = e.target; e.preventDefault();
    if (f.id === "loginForm") {
      var email = f.email.value.trim(), pass = f.pass.value;
      var p = S.signup ? sb.auth.signUp({ email: email, password: pass, options: { emailRedirectTo: location.href.split("#")[0] } }) : sb.auth.signInWithPassword({ email: email, password: pass });
      p.then(function (r) {
        if (r.error) { S.msg = /confirm/i.test(r.error.message) ? "Primero confirmá tu correo: abrí el mail que te mandamos y tocá el link." : /invalid/i.test(r.error.message) ? "Correo o contraseña incorrectos." : esc(r.error.message); S.msgBad = true; render(); return; }
        if (S.signup && !r.data.session) { S.signup = false; S.msgBad = false; S.msg = "Listo. Te mandamos un correo: tocá el link para confirmar y después entrá acá con tu contraseña."; render(); return; }
        afterAuth(r.data.session);
      });
    } else if (f.id === "editForm") save(f);
    else if (f.id === "ajForm") {
      var ups = (S.rows.ajustes || []).filter(function (r) { return f.elements[r.clave] && f.elements[r.clave].value !== r.valor; }).map(function (r) { return sb.from("ajustes").update({ valor: f.elements[r.clave].value.trim() }).eq("clave", r.clave); });
      Promise.all(ups).then(function () { toast(ups.length ? "Ajustes guardados" : "No hubo cambios"); openTab("ajustes"); });
    } else if (f.id === "ocForm") {
      var d = { titulo: f.titulo.value.trim(), responsable: f.responsable.value.trim(), detalle: f.detalle.value.trim() };
      var q = S.editingOC ? sb.from("orden_culto").update(d).eq("id", S.editingOC.id) : sb.from("orden_culto").insert(Object.assign(d, { culto: S.culto, orden: (S.rows.orden || []).length }));
      q.then(function (r) { if (r.error) return toast(r.error.message); closeForm(); loadOrden().then(render); });
    } else if (f.dataset.culto) {
      var n = function (k) { var x = f.elements[k].value.trim(); return x === "" ? null : Number(x.replace(",", ".")); };
      sb.from("registro_culto").upsert({ culto: f.dataset.culto, asistencia: n("asistencia"), ofrenda: n("ofrenda"), llenos: n("llenos"), bautismos: n("bautismos"), notas: f.elements.notas.value.trim() })
        .then(function (r) { if (r.error) return toast(r.error.message); toast("Guardado"); openTab("registro"); });
    } else if (f.id === "perdForm") {
      sb.from("avisos").insert({ texto: f.texto.value.trim(), tipo: f.tipo.value, app: "ambas", autor: S.user.email }).then(function (r) { if (r.error) return toast(r.error.message); closeForm(); toast("Publicado en las apps"); openTab("perdidos"); });
    }
  });

  /* ---------------- Sesión ---------------- */
  function afterAuth(session) {
    S.user = session ? session.user : null; S.msg = "";
    if (!S.user) { render(); return; }
    sb.from("staff").select("rol").eq("email", S.user.email.toLowerCase()).maybeSingle().then(function (r) {
      S.rol = r.data ? r.data.rol : null;
      if (!S.rol) { render(); return; }
      var tabs = myTabs(); openTab((tabs[0] || [])[0]);
    });
  }
  sb.auth.getSession().then(function (r) { afterAuth(r.data.session); });
  render();
})();
