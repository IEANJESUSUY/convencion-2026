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

  /* Secretaría entra con un código (sin correo): todo lo suyo pasa por la función sec_api
     de la base, con una llave temporal. Administración usa su cuenta (correo y contraseña). */
  var SEC = PANEL === "secretaria";
  function secToken() { try { return localStorage.getItem("sec_token"); } catch (e) { return null; } }
  function secFrom(t) {
    var st = { accion: "select", filtros: {}, enLista: null, orden: [], limite: null, datos: null, single: false };
    var b = {
      select: function () { return b; },
      order: function (c, o) { st.orden.push([c, !o || o.ascending !== false]); return b; },
      eq: function (k, v) { st.filtros[k] = v; return b; },
      in: function (k, arr) { st.enLista = st.enLista || {}; st.enLista[k] = arr; return b; },
      limit: function (n) { st.limite = n; return b; },
      maybeSingle: function () { st.single = true; return b; },
      insert: function (d) { st.accion = "insert"; st.datos = d; return b; },
      update: function (d) { st.accion = "update"; st.datos = d; return b; },
      upsert: function (d) { st.accion = "upsert"; st.datos = d; return b; },
      delete: function () { st.accion = "delete"; return b; },
      then: function (ok, ko) {
        return sb.rpc("sec_api", { p_token: secToken(), p_tabla: t, p_accion: st.accion, p_filtros: st.filtros, p_datos: st.datos, p_orden: st.orden, p_in: st.enLista, p_limite: st.limite })
          .then(function (r) {
            if (r.error && /sin_sesion/.test(r.error.message)) secSalir("Tu sesión venció: volvé a poner el código.");
            var d = r.data; if (st.single) d = (d && d[0]) || null;
            return { data: d, error: r.error };
          }).then(ok, ko);
      }
    };
    return b;
  }
  var db = { from: function (t) { return SEC ? secFrom(t) : sb.from(t); } };
  function secEntrar() { S.user = { email: "Secretaría" }; S.rol = "secretaria"; S.nombre = ""; S.view = "home"; render(); }
  function secSalir(msg) { try { localStorage.removeItem("sec_token"); } catch (e) {} S.user = null; S.rol = null; S.view = "home"; S.pulpito = false; S.msg = msg || ""; S.msgBad = !!msg; render(); }

  /* Secretaría entra con un código (sin correo): todo lo suyo pasa por la función sec_api
     de la base, con una llave temporal. Administración usa su cuenta (correo y contraseña). */
  var SEC = PANEL === "secretaria";
  function secToken() { try { return localStorage.getItem("sec_token"); } catch (e) { return null; } }
  function secFrom(t) {
    var st = { accion: "select", filtros: {}, enLista: null, orden: [], limite: null, datos: null, single: false };
    var b = {
      select: function () { return b; },
      order: function (c, o) { st.orden.push([c, !o || o.ascending !== false]); return b; },
      eq: function (k, v) { st.filtros[k] = v; return b; },
      in: function (k, arr) { st.enLista = st.enLista || {}; st.enLista[k] = arr; return b; },
      limit: function (n) { st.limite = n; return b; },
      maybeSingle: function () { st.single = true; return b; },
      insert: function (d) { st.accion = "insert"; st.datos = d; return b; },
      update: function (d) { st.accion = "update"; st.datos = d; return b; },
      upsert: function (d) { st.accion = "upsert"; st.datos = d; return b; },
      delete: function () { st.accion = "delete"; return b; },
      then: function (ok, ko) {
        return sb.rpc("sec_api", { p_token: secToken(), p_tabla: t, p_accion: st.accion, p_filtros: st.filtros, p_datos: st.datos, p_orden: st.orden, p_in: st.enLista, p_limite: st.limite })
          .then(function (r) {
            if (r.error && /sin_sesion/.test(r.error.message)) secSalir("Tu sesión venció: volvé a poner el código.");
            var d = r.data; if (st.single) d = (d && d[0]) || null;
            return { data: d, error: r.error };
          }).then(ok, ko);
      }
    };
    return b;
  }
  var db = { from: function (t) { return SEC ? secFrom(t) : sb.from(t); } };
  function secEntrar() { S.user = { email: "Secretaría" }; S.rol = "secretaria"; S.nombre = ""; S.view = "home"; render(); }
  function secSalir(msg) { try { localStorage.removeItem("sec_token"); } catch (e) {} S.user = null; S.rol = null; S.view = "home"; S.pulpito = false; S.msg = msg || ""; S.msgBad = !!msg; render(); }

  var PAISES = [["br", "🇧🇷 Brasil"], ["ar", "🇦🇷 Argentina"], ["co", "🇨🇴 Colombia"], ["ec", "🇪🇨 Ecuador"], ["cl", "🇨🇱 Chile"], ["us", "🇺🇸 Estados Unidos"]];
  var APPS = [["ambas", "Las dos apps"], ["delegaciones", "Solo delegaciones"], ["nacional", "Solo iglesias de Uruguay"]];
  var QUIENES = [["todos", "Todos"], ["hotel", "Solo los que duermen en el hotel"], ["fuera", "Solo los que NO duermen en el hotel"]];
  var TIPOS_P = [["culto", "Culto"], ["comida", "Comida"], ["traslado", "Traslado"], ["general", "Otra actividad"]];
  var TIPOS_A = [["aviso", "Aviso"], ["horario", "Cambio de horario"], ["urgente", "Importante"], ["perdido", "Objeto perdido"], ["encontrado", "Objeto encontrado"]];
  var TIPOS_N = [["nota", "Nota"], ["observacion", "Observación"], ["recomendacion", "Recomendación"], ["problema", "Problema"]];
  var MEDIOS = [["", "—"], ["avion", "Avión"], ["bus", "Ómnibus"], ["barco", "Barco"], ["auto", "Auto propio"]];
  var LUGARES = [["teatro", "Teatro Cervantes"], ["cerroiglesia", "Iglesia El Cerro"], ["curva", "Iglesia Curva de Maroñas"], ["hotel", "Hotel Esplendor"], ["aeropuerto", "Aeropuerto de Carrasco"], ["trescruces", "Terminal Tres Cruces"], ["puerto", "Puerto de Montevideo"], ["sancarlos", "La Casa Grande · San Carlos"], ["", "—"]];
  var MOMENTOS = ["Video", "Apertura oficial", "Oración inicial y lectura bíblica", "Coros", "Coros lentos", "Alabanza especial", "Oración", "Ofrenda", "Presentación del predicador", "Predicación", "Coro especial", "Anuncios", "Clausura"];

  /* Íconos simples (trazo) */
  function ico(p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; }
  var I = {
    cal: ico('<rect x="3" y="4.5" width="18" height="16" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>'),
    list: ico('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>'),
    chart: ico('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    note: ico('<path d="M6 3h9l5 5v13H6z"/><path d="M14 3v6h6M9 13h7M9 17h5"/>'),
    search: ico('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    bell: ico('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
    users: ico('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M17.5 14a6 6 0 0 1 4 6"/>'),
    bed: ico('<path d="M3 18V6M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3"/><circle cx="7" cy="10.5" r="1.8"/>'),
    phone: ico('<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>'),
    church: ico('<path d="M12 2v4M10 4h4M5 21V11l7-5 7 5v10z"/><path d="M10 21v-5h4v5"/>'),
    gear: ico('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15.1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.2V4a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5.9z"/>'),
    key: ico('<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3"/>'),
    tablet: ico('<rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
    eye: ico('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    back: ico('<path d="m15 18-6-6 6-6"/>'),
    plus: ico('<path d="M12 5v14M5 12h14"/>'),
    print: ico('<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>'),
    tag: ico('<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.4"/>'),
    grip: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>'
  };

  var S = { upd: {}, user: null, rol: null, nombre: "", view: "home", rows: {}, lookups: {}, culto: null, pulpito: false, msg: "", signup: false };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lab(list, v) { for (var i = 0; i < list.length; i++) if (list[i][0] === v) return list[i][1]; return v || ""; }
  function $(s) { return document.querySelector(s); }
  function toast(t) { var el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove("on"); }, 2600); }
  function dia(f) { if (!f) return ""; var d = new Date(f + "T12:00:00"); return d.toLocaleDateString("es-UY", { weekday: "long", day: "numeric", month: "long" }); }
  function diaCorto(f) { return f ? new Date(f + "T12:00:00").toLocaleDateString("es-UY", { weekday: "short", day: "numeric" }) : ""; }
  function hhmm(d) { return d.toLocaleTimeString("es-UY", { hour: "2-digit", minute: "2-digit", hour12: false }); }
  function digits(p) { return String(p || "").replace(/\D/g, ""); }
  function slug(s) { return String(s || "x").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 18) + "_" + Math.random().toString(36).slice(2, 5); }
  function grupoLink(g) { return ROOT + "?g=" + encodeURIComponent(g.id) + "&c=" + encodeURIComponent(g.codigo); }
  function cultoCorto(c) { return c ? c.titulo.split(":")[0].replace("Inicio · ", "") : ""; }

  /* ---------------- Secciones que se editan (tablas) ---------------- */
  var T = {
    programa: {
      table: "programa", name: "Cronograma", one: "actividad", order: [["fecha", true], ["hora", true]],
      lead: "Todo lo de la convención, en orden. Si cambiás la hora de algo, el panel te propone avisarles a todos. Una actividad sin hora (como el preludio) aparece justo antes de lo que sigue.",
      fields: [
        { k: "titulo", l: "Qué es", req: true },
        { k: "fecha", l: "Día", type: "date", half: true, req: true }, { k: "tipo", l: "Tipo", type: "select", opts: TIPOS_P, half: true },
        { k: "hora", l: "Empieza", type: "time", half: true, help: "vacío = sin hora" }, { k: "fin", l: "Termina", type: "time", half: true, help: "aprox." },
        { k: "nota", l: "Descripción", type: "textarea", help: "lo que ven los hermanos" },
        { k: "puntos", l: "Contará con", type: "textarea", help: "un punto por renglón · «Título · detalle»" },
        { k: "fotos", l: "Fotos", type: "textarea", help: "opcional · una por renglón, ej: img/sancarlos1.webp" },
        { k: "equipo", l: "Quién lo dirige" },
        { k: "lugar", l: "Dónde", type: "select", opts: LUGARES, half: true }, { k: "app", l: "Lo ven", type: "select", opts: APPS, half: true },
        { k: "quienes", l: "Para quién (delegaciones)", type: "select", opts: QUIENES, help: "ej: el desayuno del domingo es distinto para los del hotel" },
        { k: "destacado", l: "Destacado (culto de apertura o clausura)", type: "bool" }
      ],
      defaults: { tipo: "culto", app: "ambas", fecha: "2026-12-05", lugar: "teatro", quienes: "todos" },
      group: function (r) { return r.fecha; }, groupLabel: dia,
      sort: function (rows) { return ordenarDia(rows); },
      cols: [
        { l: "Hora", c: "time", v: function (r) { return r.hora ? esc(r.hora) + (r.fin ? "<small>a " + esc(r.fin) + "</small>" : "") : '<small class="antes">antes</small>'; } },
        { l: "Actividad", c: "main", v: function (r) { return "<b>" + esc(r.titulo) + "</b>" + (r.nota ? '<span class="sub">' + esc(r.nota.slice(0, 120)) + (r.nota.length > 120 ? "…" : "") + "</span>" : ""); } },
        { l: "Tipo", v: function (r) { return '<span class="chip ' + (r.tipo === "culto" ? "o" : "") + '">' + esc(lab(TIPOS_P, r.tipo)) + "</span>"; } },
        { l: "Dónde", v: function (r) { return esc(lab(LUGARES, r.lugar)); } },
        { l: "Lo ven", v: function (r) { return esc(lab(APPS, r.app)) + (r.quienes && r.quienes !== "todos" ? '<span class="sub"><span class="chip o">' + (r.quienes === "hotel" ? "Solo hotel" : "No hotel") + "</span></span>" : ""); } }
      ]
    },
    avisos: {
      table: "avisos", name: "Avisos", one: "aviso", order: [["creado", false]], confirmNew: true,
      lead: "Lo que aparece arriba en Inicio de las apps. Al publicar uno nuevo, les llega como notificación a los que tienen la app abierta o instalada.",
      fields: [
        { k: "texto", l: "Texto del aviso", type: "textarea", req: true, help: "ej: Hay un auto gris mal estacionado en la puerta del teatro, matrícula ABC 1234." },
        { k: "tipo", l: "Tipo", type: "select", opts: TIPOS_A, half: true }, { k: "app", l: "Lo ven", type: "select", opts: APPS, half: true },
        { k: "hasta", l: "Se borra solo el", type: "datetime", help: "opcional" },
        { k: "activo", l: "Publicado", type: "bool" }
      ],
      defaults: { tipo: "aviso", app: "ambas", activo: true },
      cols: [
        { l: "Aviso", c: "main", v: function (r) { return '<b class="' + (r.activo ? "" : "off") + '">' + esc(r.texto) + "</b>"; } },
        { l: "Tipo", v: function (r) { return '<span class="chip ' + (r.tipo === "horario" || r.tipo === "urgente" ? "r" : r.tipo === "aviso" ? "o" : "g") + '">' + esc(lab(TIPOS_A, r.tipo)) + "</span>"; } },
        { l: "Estado", v: function (r) { return r.activo ? '<span class="chip g">Publicado</span>' : '<span class="chip">No publicado</span>'; } },
        { l: "Cuándo", v: function (r) { return esc(new Date(r.creado).toLocaleString("es-UY", { weekday: "short", hour: "2-digit", minute: "2-digit" })); } }
      ]
    },
    grupos: {
      table: "grupos", name: "Grupos de las delegaciones", one: "grupo", order: [["pais", true], ["orden", true]], textId: true,
      lead: "Cada familia, grupo o persona de las delegaciones. Cada uno entra con su código o con su link personal: mandáselo por WhatsApp.",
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
        { k: "codigo", l: "Número para entrar", half: true, help: "un número del 1 al 9" }, { k: "orden", l: "Orden en la lista", type: "number", half: true }
      ],
      defaults: { pais: "br", alojamiento: "hotel", orden: 9 },
      group: function (r) { return r.pais; }, groupLabel: function (p) { return lab(PAISES, p); },
      cols: [
        { l: "Grupo", c: "main", v: function (r) { return "<b>" + esc(r.nombre) + '</b><span class="sub">' + esc(r.rango) + "</span>"; } },
        { l: "Duermen", v: function (r) { var a = lk("alojamientos").filter(function (x) { return x[0] === r.alojamiento; })[0]; return a ? esc(a[1]) : "—"; } },
        { l: "Llegada", v: function (r) { return r.llegada_fecha ? esc(diaCorto(r.llegada_fecha)) + (r.llegada_hora ? " · " + esc(r.llegada_hora) : "") : "—"; } },
        { l: "Código", v: function (r) { return '<span class="chip o code">' + esc(r.codigo) + "</span>"; } },
        { l: "", c: "acts", v: function (r) { return '<button class="btn sm" data-a="copyLink" data-v="' + esc(r.id) + '">Copiar link</button><button class="btn sm" data-a="waLink" data-v="' + esc(r.id) + '">WhatsApp</button><button class="btn sm" data-a="verComo" data-v="' + esc(r.id) + '">' + I.eye + " Ver como</button>"; } }
      ]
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
      cols: [
        { l: "Hospedaje", c: "main", v: function (r) { return "<b>" + esc(r.nombre) + '</b><span class="sub">' + esc(r.direccion) + "</span>"; } },
        { l: "Tipo", v: function (r) { return esc(r.tipo); } },
        { l: "Lo ven", v: function (r) { return r.publico ? '<span class="chip g">Todos</span>' : '<span class="chip">Solo su grupo</span>'; } }
      ]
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
      cols: [
        { l: "Contacto", c: "main", v: function (r) { return "<b>" + esc(r.nombre) + '</b><span class="sub">' + esc(r.area) + "</span>"; } },
        { l: "WhatsApp", v: function (r) { return r.whatsapp ? esc(r.whatsapp) : '<span class="chip r">Falta número</span>'; } },
        { l: "Lo ven", v: function (r) { return r.paises && r.paises.length ? r.paises.map(function (p) { return esc(lab(PAISES, p).split(" ")[0]); }).join(" ") : "Todos"; } }
      ]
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
      cols: [
        { l: "Iglesia", c: "main", v: function (r) { return "<b>" + esc(r.nombre) + '</b><span class="sub">' + esc(r.depto) + "</span>"; } },
        { l: "Pastor", v: function (r) { return esc(r.pastor); } },
        { l: "Teléfono", v: function (r) { return r.pastor_tel ? esc(r.pastor_tel) : '<span class="chip r">Falta</span>'; } },
        { l: "", c: "acts", v: function (r) { return '<button class="btn sm" data-a="verIglesia" data-v="' + esc(r.id) + '">' + I.eye + " Ver como</button>"; } }
      ]
    },
    staff: {
      table: "staff", name: "Equipo", one: "persona", order: [["rol", true]], pk: "email",
      lead: "Quién puede entrar al panel. Cada uno crea su contraseña la primera vez con «Es mi primera vez», usando el mismo correo.",
      fields: [
        { k: "email", l: "Correo", req: true, help: "el que usa para entrar" }, { k: "nombre", l: "Nombre" },
        { k: "rol", l: "Rol", type: "select", opts: [["admin", "Administración (ve todo)"], ["secretaria", "Secretaría (solo secretaría)"]] }
      ],
      defaults: { rol: "secretaria" },
      cols: [
        { l: "Persona", c: "main", v: function (r) { return "<b>" + esc(r.nombre || r.email) + '</b><span class="sub">' + esc(r.email) + "</span>"; } },
        { l: "Rol", v: function (r) { return '<span class="chip o">' + esc({ super: "Administración", admin: "Administración", secretaria: "Secretaría" }[r.rol]) + "</span>"; } }
      ]
    },
    notas: {
      table: "notas", name: "Notas y recomendaciones", one: "nota", order: [["resuelto", true], ["creado", false]],
      lead: "Observaciones, recomendaciones y problemas de los cultos y del evento. Son internas: no las ven los hermanos.",
      fields: [{ k: "texto", l: "Nota", type: "textarea", req: true }, { k: "tipo", l: "Tipo", type: "select", opts: TIPOS_N, half: true }, { k: "resuelto", l: "Resuelto", type: "bool", half: true }],
      defaults: { tipo: "nota" },
      cols: [
        { l: "Nota", c: "main", v: function (r) { return '<b class="' + (r.resuelto ? "off" : "") + '">' + esc(r.texto) + '</b><span class="sub">' + esc(r.autor) + " · " + esc(new Date(r.creado).toLocaleString("es-UY", { weekday: "short", hour: "2-digit", minute: "2-digit" })) + "</span>"; } },
        { l: "Tipo", v: function (r) { return '<span class="chip ' + (r.tipo === "problema" ? "r" : "o") + '">' + esc(lab(TIPOS_N, r.tipo)) + "</span>"; } },
        { l: "Estado", v: function (r) { return r.resuelto ? '<span class="chip g">Resuelto</span>' : "Pendiente"; } }
      ]
    },
    encuestas: {
      table: "encuestas", name: "Encuesta final", one: "respuesta", order: [["creado", false]], soloVer: true,
      lead: "Lo que respondieron los hermanos al terminar la convención: la nota de la convención y de la app (del 1 al 5) y sus recomendaciones.",
      fields: [],
      resumen: function (rows) {
        function prom(k) { var v = rows.map(function (r) { return r[k]; }).filter(Boolean); return v.length ? (v.reduce(function (a, b) { return a + b; }, 0) / v.length).toFixed(1).replace(".", ",") : "—"; }
        return '<div class="enc-sum"><div><small>Respuestas</small><b>' + rows.length + "</b></div><div><small>Convención</small><b>" + prom("conv") + " ★</b></div><div><small>Aplicación</small><b>" + prom("app_nota") + " ★</b></div></div>";
      },
      cols: [
        { l: "Recomendaciones", c: "main", v: function (r) {
          return "<b>" + esc(r.quien || "Sin nombre") + '</b><span class="sub">' + esc(r.app === "nacional" ? "Iglesias" : "Delegaciones") + " · " + esc(new Date(r.creado).toLocaleString("es-UY", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })) + "</span>" +
            (r.conv_txt ? '<span class="sub"><b>Convención:</b> ' + esc(r.conv_txt) + "</span>" : "") + (r.app_txt ? '<span class="sub"><b>App:</b> ' + esc(r.app_txt) + "</span>" : "");
        } },
        { l: "Convención", v: function (r) { return r.conv ? r.conv + " ★" : "—"; } },
        { l: "App", v: function (r) { return r.app_nota ? r.app_nota + " ★" : "—"; } }
      ]
    }
  };

  /* Cuadritos de la pantalla de inicio */
  var TILES = {
    secretaria: [
      { v: "registro", i: "chart", t: "Datos del culto", d: "Asistencia (adultos y niños), ofrenda, llenos del Espíritu Santo, arrepentidos y reconciliados" },
      { v: "orden", i: "list", t: "Orden de culto", d: "El orden de cada culto, en tabla" },
      { v: "pulpitoGo", i: "tablet", t: "Pantalla del púlpito", d: "Para la tablet: el orden en grande, con reloj" },
      { v: "notas", i: "note", t: "Notas", d: "Observaciones, recomendaciones y problemas" },
      { v: "perdidos", i: "search", t: "Objetos extraviados", d: "Publicá lo que se perdió o se encontró" },
      { v: "avisosSec", i: "bell", t: "Avisos", d: "Publicar un aviso en las apps de todos" }
    ],
    admin: [
      { v: "programa", i: "cal", t: "Cronograma", d: "Cultos, comidas y horarios" },
      { v: "avisos", i: "bell", t: "Avisos", d: "Lo que aparece arriba en las apps" },
      { v: "grupos", i: "users", t: "Grupos", d: "Delegaciones: datos, códigos y links" },
      { v: "alojamientos", i: "bed", t: "Hospedajes", d: "Hotel, casas e iglesias" },
      { v: "contactos", i: "phone", t: "Contactos", d: "El equipo que ven las delegaciones" },
      { v: "iglesias", i: "church", t: "Iglesias", d: "Pastores y direcciones" },
      { v: "encuestas", i: "chart", t: "Encuesta final", d: "Calificaciones y recomendaciones" },
      { v: "ajustes", i: "gear", t: "Ajustes", d: "Números, lema y modo prueba" },
      { v: "staff", i: "key", t: "Equipo", d: "Quién entra al panel", sup: true }
    ]
  };
  /* Tres capas: el link de Secretaría muestra SOLO lo de secretaría (entre quien entre);
     el link de Administración es el maestro: ve todo, y solo entran los de Administración. */
  function esAdmin() { return S.rol === "super" || S.rol === "admin"; }
  function canSee(v) {
    var inSec = TILES.secretaria.some(function (x) { return x.v === v; }) || v === "pulpito";
    if (PANEL === "secretaria") return !!S.rol && inSec;
    return esAdmin();
  }
  function lk(name) {
    var rows = S.lookups[name] || [];
    return [["", "—"]].concat(rows.map(function (r) { return [r.id, r.nombre]; }));
  }
  /* Ordena por día respetando las actividades sin hora (van antes de la siguiente) */
  function ordenarDia(rows) {
    var byDay = {};
    rows.forEach(function (r) { (byDay[r.fecha] = byDay[r.fecha] || []).push(r); });
    var out = [];
    Object.keys(byDay).sort().forEach(function (d) {
      var list = byDay[d], timed = list.filter(function (r) { return r.hora; }).sort(function (a, b) { return a.hora < b.hora ? -1 : a.hora > b.hora ? 1 : 0; });
      var untimed = list.filter(function (r) { return !r.hora; });
      // sin hora: antes del primer culto del día (o al principio)
      untimed.forEach(function (u) {
        var idx = timed.findIndex(function (t) { return t.tipo === "culto" && (t.lugar === u.lugar || !u.lugar); });
        if (idx < 0) idx = 0;
        timed.splice(idx, 0, u);
      });
      out = out.concat(timed);
    });
    return out;
  }

  /* ---------------- Datos ---------------- */
  function load(name) {
    var cfg = T[name]; if (!cfg) return Promise.resolve();
    var q = db.from(cfg.table).select("*");
    (cfg.order || []).forEach(function (o) { q = q.order(o[0], { ascending: o[1] }); });
    return q.then(function (r) { if (r.error) throw r.error; S.rows[name] = cfg.sort ? cfg.sort(r.data) : r.data; });
  }
  function loadLookups() {
    return Promise.all([
      db.from("alojamientos").select("id,nombre").order("nombre"),
      db.from("contactos").select("id,nombre").order("orden"),
      db.from("programa").select("id,fecha,hora,fin,titulo,tipo,nota").eq("tipo", "culto").order("fecha").order("hora")
    ]).then(function (r) { S.lookups.alojamientos = r[0].data || []; S.lookups.contactos = r[1].data || []; S.lookups.cultos = r[2].data || []; });
  }

  /* ---------------- Pantallas ---------------- */
  function render() {
    if (S.drag) return; // no interrumpir mientras se arrastra una fila
    var app = $("#app");
    if (S.pulpito) {
      // se redibuja sin mover la lista: queda donde la dejó la persona
      var prev = $(".pp-list"), top = prev ? prev.scrollTop : 0;
      app.innerHTML = pulpitoHTML();
      var nl = $(".pp-list"); if (nl) nl.scrollTop = top;
      afterPulpito(); return;
    }
    if (!S.user) { app.innerHTML = loginHTML(); return; }
    if (!S.rol) { app.innerHTML = topHTML() + '<main><div class="login"><h2>Sin acceso</h2><p>Tu correo (' + esc(S.user.email) + ') todavía no está en el equipo. Pedile a Administración que te agregue en <b>Equipo</b> y volvé a entrar.</p><button class="btn" data-a="logout">Salir</button></div></main>'; return; }
    if (PANEL === "admin" && !esAdmin()) { app.innerHTML = topHTML() + '<main><div class="login"><h2>Este link es de Administración</h2><p>Tu acceso es de <b>Secretaría</b>. Entrá por el link de Secretaría.</p><a class="btn orange" href="' + ROOT + 'secretaria/">Ir a Secretaría</a> <button class="btn" data-a="logout">Salir</button></div></main>'; return; }
    app.innerHTML = topHTML() + "<main>" + (S.view === "home" ? homeHTML() : bodyHTML()) + "</main>";
  }
  function viewTitle() {
    if (S.view === "home") return PANEL === "secretaria" ? "Secretaría" : "Administración";
    var all = TILES.secretaria.concat(TILES.admin), t = all.filter(function (x) { return x.v === S.view; })[0];
    return t ? t.t : "";
  }
  function topHTML() {
    return '<header class="top"><div class="top-row">' +
      (S.view !== "home" && S.user && S.rol ? '<button class="backb" data-a="home" aria-label="Volver al inicio">' + I.back + "</button>" : '<img src="../icons/icon-192.png" alt="">') +
      "<h1>" + esc(viewTitle()) + "<small>Convención Nacional 2026</small></h1>" +
      (S.user ? '<div class="who">' + esc(S.nombre || S.user.email) + '<br><button data-a="logout">Salir</button></div>' : "") + "</div></header>";
  }
  function loginHTML() {
    if (SEC) return '<main><div class="login"><img src="../icons/icon-192.png" alt="" style="width:56px;border-radius:12px;margin-bottom:14px"><h2>Secretaría</h2><p>Dios te bendiga. Poné el código de Secretaría para entrar.</p>' +
      (S.msg ? '<div class="msg ' + (S.msgBad ? "bad" : "") + '">' + S.msg + "</div>" : "") +
      '<form id="secForm"><label class="f big"><span>Código</span><input name="codigo" type="password" inputmode="numeric" pattern="[0-9]*" autocomplete="off" required autofocus></label>' +
      '<button class="btn orange" style="width:100%" type="submit">Entrar</button></form></div></main>';
    return '<main><div class="login"><img src="../icons/icon-192.png" alt="" style="width:56px;border-radius:12px;margin-bottom:14px"><h2>' + (S.signup ? "Crear mi acceso" : (PANEL === "secretaria" ? "Secretaría" : "Administración")) + "</h2>" +
      "<p>" + (S.signup ? "Usá el mismo correo que te agregaron en el equipo y elegí una contraseña (mínimo 8 letras o números)." : "Entrá con tu correo y tu contraseña.") + "</p>" +
      (S.msg ? '<div class="msg ' + (S.msgBad ? "bad" : "") + '">' + S.msg + "</div>" : "") +
      '<form id="loginForm"><label class="f"><span>Correo</span><input type="email" name="email" autocomplete="email" required></label>' +
      '<label class="f"><span>Contraseña</span><input type="password" name="pass" autocomplete="' + (S.signup ? "new-password" : "current-password") + '" minlength="8" required></label>' +
      '<button class="btn orange" style="width:100%" type="submit">' + (S.signup ? "Crear acceso" : "Entrar") + "</button></form>" +
      '<p style="margin:14px 0 0;text-align:center"><button class="btn sm" data-a="toggleSignup">' + (S.signup ? "Ya tengo acceso" : "Es mi primera vez: crear mi acceso") + "</button></p></div></main>";
  }
  function tile(x) { return '<button class="tile" data-a="go" data-v="' + x.v + '"><span class="ti">' + I[x.i] + "</span><b>" + esc(x.t) + "</b><span>" + esc(x.d) + "</span></button>"; }
  function homeHTML() {
    var nombre = (S.nombre || "").split(" ")[0];
    var h = '<section class="hello"><p>Dios te bendiga' + (nombre ? ", " + esc(nombre) : "") + '</p><h2>¿Qué vas a hacer hoy?</h2></section>';
    var sec = TILES.secretaria.filter(function (x) { return canSee(x.v === "pulpitoGo" ? "orden" : x.v === "avisosSec" ? "perdidos" : x.v); });
    if (PANEL === "secretaria") return h + '<div class="tiles">' + sec.map(tile).join("") + "</div>";
    var adm = TILES.admin.filter(function (x) { return canSee(x.v); });
    [["Administración", adm], ["Secretaría", sec]].forEach(function (g) { if (g[1].length) h += '<h2 class="h">' + g[0] + '</h2><div class="tiles">' + g[1].map(tile).join("") + "</div>"; });
    if (esAdmin()) h += '<h2 class="h">Ver las apps</h2><div class="tiles small"><a class="tile" href="' + ROOT + '" target="_blank" rel="noopener"><span class="ti">' + I.eye + '</span><b>App de delegaciones</b></a><a class="tile" href="' + ROOT + 'nacional/" target="_blank" rel="noopener"><span class="ti">' + I.eye + "</span><b>App de las iglesias</b></a></div>";
    return h;
  }

  function bodyHTML() {
    var t = S.view;
    if (t === "ajustes") return ajustesHTML();
    if (t === "orden") return ordenHTML();
    if (t === "registro") return registroHTML();
    if (t === "perdidos") return perdidosHTML();
    if (t === "avisosSec") return avisosSecHTML();
    var cfg = T[t], rows = S.rows[t];
    if (!rows) return '<div class="empty">Cargando…</div>';
    var h = '<p class="lead">' + esc(cfg.lead) + "</p>" + (cfg.soloVer ? (cfg.resumen ? cfg.resumen(rows) : "") : '<div class="bar"><button class="btn orange" data-a="new">' + I.plus + " Agregar " + esc(cfg.one) + "</button></div>");
    if (!rows.length) return h + '<div class="empty">Todavía no hay nada acá.</div>';
    if (cfg.group) {
      var groups = {}, orderG = [];
      rows.forEach(function (r) { var g = cfg.group(r); if (!groups[g]) { groups[g] = []; orderG.push(g); } groups[g].push(r); });
      orderG.forEach(function (g) { h += '<h2 class="h">' + esc(cfg.groupLabel(g)) + "</h2>" + tableHTML(cfg, groups[g]); });
    } else h += tableHTML(cfg, rows);
    return h;
  }
  /* Tabla: en computadora, filas con columnas; en el celular, cada fila es una tarjeta */
  function tableHTML(cfg, rows) {
    var pk = cfg.pk || "id", cols = cfg.cols;
    var tpl = "48px " + cols.map(function (c) { return c.c === "main" ? "minmax(220px, 2.4fr)" : c.c === "time" ? "84px" : c.c === "acts" ? "auto" : "minmax(90px, 1fr)"; }).join(" ");
    var h = '<div class="tbl" style="--cols:' + tpl + '"><div class="tr th"><span>#</span>' + cols.map(function (c) { return "<span>" + esc(c.l) + "</span>"; }).join("") + "</div>";
    rows.forEach(function (r, i) {
      h += '<div class="tr"' + (cfg.soloVer ? "" : ' data-a="edit" data-v="' + esc(r[pk]) + '" role="button" tabindex="0"') + '><span class="num">' + (i + 1) + "</span>" +
        cols.map(function (c) { return '<span class="td ' + (c.c || "") + '"' + (c.l && c.c !== "main" && c.c !== "time" ? ' data-l="' + esc(c.l) + '"' : "") + ">" + c.v(r) + "</span>"; }).join("") + "</div>";
    });
    return h + "</div>";
  }

  /* ---------------- Formulario ---------------- */
  function fieldHTML(f, v) {
    var id = "f_" + f.k, help = f.help ? " <em>· " + esc(f.help) + "</em>" : "", inp;
    if (f.type === "bool") return '<label class="check"><input type="checkbox" name="' + f.k + '"' + (v ? " checked" : "") + "> " + esc(f.l) + "</label>";
    if (f.type === "textarea") inp = '<textarea name="' + f.k + '" id="' + id + '"' + (f.req ? " required" : "") + ">" + esc(v) + "</textarea>";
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
  function sheet(html) { closeForm(); var w = document.createElement("div"); w.id = "sheet"; w.innerHTML = '<div class="sheet-bg" data-a="closeBg"><div class="sheet" role="dialog" aria-modal="true">' + html + "</div></div>"; document.body.appendChild(w); return w; }
  function openForm(name, row) {
    var cfg = T[name], isNew = !row, r = row || JSON.parse(JSON.stringify(cfg.defaults || {}));
    var h = "<h2>" + (isNew ? "Nuevo: " + esc(cfg.one) : esc(cfg.one)) + '</h2><form id="editForm">';
    var fs = cfg.fields;
    for (var i = 0; i < fs.length; i++) {
      if (fs[i].half && fs[i + 1] && fs[i + 1].half) { h += '<div class="two">' + fieldHTML(fs[i], r[fs[i].k]) + fieldHTML(fs[i + 1], r[fs[i + 1].k]) + "</div>"; i++; }
      else h += fieldHTML(fs[i], r[fs[i].k]);
    }
    h += '<div class="acts">' + (isNew ? "<span></span>" : '<button type="button" class="btn bad" data-a="del">Borrar</button>') + '<div style="display:flex;gap:8px"><button type="button" class="btn" data-a="close">Cancelar</button><button type="submit" class="btn orange">Guardar</button></div></div></form>';
    var w = sheet(h);
    S.editing = { name: name, row: row };
    var first = w.querySelector("input:not([type=checkbox]),textarea"); if (first && isNew) setTimeout(function () { first.focus(); }, 60);
  }
  function closeForm() { var s = $("#sheet"); if (s) s.remove(); }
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
        else if (f.type === "select" && f.k === "alojamiento" && !v) out[f.k] = null;
        else out[f.k] = v;
      }
    });
    return out;
  }
  function save(form, confirmed) {
    var ed = S.editing, cfg = T[ed.name], pk = cfg.pk || "id", data = readForm(form, cfg), old = ed.row;
    if (!old && cfg.confirmNew && data.activo && !confirmed) { confirmarAviso(data.texto, data.app, function () { save(form, true); }); return; }
    var q;
    if (old) q = db.from(cfg.table).update(data).eq(pk, old[pk]).select();
    else {
      if (cfg.textId && !data.id) data.id = slug(data.nombre);
      if (ed.name === "notas" || ed.name === "avisos") data.autor = S.user.email;
      if (ed.name === "iglesias") { data.saludo = data.saludo || "Hermanos de " + data.nombre; data.foto = cfg.defaults.foto; }
      q = db.from(cfg.table).insert(data).select();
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
  /* Confirmación antes de publicar algo en las apps de todos */
  function confirmarAviso(texto, app, ok) {
    var quien = app === "delegaciones" ? "la app de las delegaciones" : app === "nacional" ? "la app de las iglesias de Uruguay" : "la app de todas las iglesias y de las delegaciones";
    var w = document.createElement("div"); w.id = "confirm";
    w.innerHTML = '<div class="sheet-bg"><div class="sheet confirm"><span class="ti big">' + I.bell + "</span><h2>¿Publicar en " + esc(quien) + "?</h2><blockquote>" + esc(texto) + '</blockquote><p class="lead">Les va a aparecer a todos arriba en Inicio y como notificación.</p><div class="acts"><button class="btn" data-a="noPub">Cancelar</button><button class="btn orange" data-a="siPub">Sí, publicar</button></div></div></div>';
    document.body.appendChild(w); S.onConfirm = ok;
  }
  function proponerAviso(old, r) {
    var cuando = (old.fecha !== r.fecha ? dia(r.fecha) + " a las " : "a las ") + r.hora;
    var txt = "⏰ Cambio de horario: " + r.titulo + " ahora empieza " + cuando + (r.fin ? " (termina tipo " + r.fin + ")" : "") + ".";
    sheet("<h2>¿Avisamos a todos?</h2><p class=\"lead\">Cambiaste el horario. Este aviso les llega a " + esc(lab(APPS, r.app).toLowerCase()) + ' y queda arriba en Inicio hasta que termine ese día.</p><label class="f"><span>Texto del aviso</span><textarea id="avisoTxt">' + esc(txt) + '</textarea></label><div class="acts"><button class="btn" data-a="close">No avisar</button><button class="btn orange" data-a="sendAviso" data-v="' + esc(r.app) + "|" + esc(r.fecha) + '">Enviar aviso</button></div>');
  }

  /* ---------------- Ajustes ---------------- */
  function ajustesHTML() {
    var rows = S.rows.ajustes;
    if (!rows) return '<div class="empty">Cargando…</div>';
    return '<p class="lead">Datos generales de las dos apps. <b>modo prueba</b>: con «si», los botones de WhatsApp y llamar no abren números reales; poné «no» cuando todo esté listo.</p><form id="ajForm"><div class="tbl plain">' +
      rows.map(function (r) { return '<label class="tr f"><span><b>' + esc(r.clave.replace(/_/g, " ")) + "</b>" + (r.ayuda ? '<small style="display:block;color:var(--muted)">' + esc(r.ayuda) + "</small>" : "") + '</span><input name="' + esc(r.clave) + '" value="' + esc(r.valor) + '"></label>'; }).join("") +
      '</div><div class="bar" style="margin-top:14px"><button class="btn orange" type="submit">Guardar ajustes</button></div></form>';
  }

  /* ---------------- Secretaría: culto elegido ---------------- */
  function pickDefaultCulto() {
    var cs = S.lookups.cultos || [];
    if (S.culto || !cs.length) return;
    var now = new Date(), pick = cs[0];
    cs.forEach(function (c) { if (new Date(c.fecha + "T" + (c.hora || "00:00")) - 45 * 6e4 <= now) pick = c; });
    S.culto = pick.id;
  }
  function cultoSel() {
    pickDefaultCulto();
    return '<nav class="seg cultos">' + (S.lookups.cultos || []).map(function (c) { return '<button class="' + (c.id === S.culto ? "on" : "") + '" data-a="pickCulto" data-v="' + c.id + '"><b>' + esc(cultoCorto(c)) + "</b><small>" + esc(diaCorto(c.fecha)) + "</small></button>"; }).join("") + "</nav>";
  }
  function elCulto() { return (S.lookups.cultos || []).filter(function (x) { return x.id === S.culto; })[0]; }

  /* ---------------- Orden de culto (tabla como la escaleta) ---------------- */
  /* Texto con formato: negrita, cursiva, subrayado y listas. Lo que se escribió antes
     (texto común) se muestra igual que siempre, con sus saltos de línea. */
  var RICH_TAGS = ["b", "strong", "i", "em", "u", "ul", "ol", "li", "br", "div", "p"];
  var RICH_RE = /<\/?(b|strong|i|em|u|ul|ol|li|br|div|p)\b[^>]*>/i;
  function limpiarHTML(html) {
    var t = document.createElement("template"); t.innerHTML = html;
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) return;
        if (c.nodeType !== 1) { c.parentNode.removeChild(c); return; }
        walk(c);
        var tag = c.tagName.toLowerCase();
        if (tag === "script" || tag === "style") { c.parentNode.removeChild(c); return; }
        if (RICH_TAGS.indexOf(tag) < 0) { while (c.firstChild) c.parentNode.insertBefore(c.firstChild, c); c.parentNode.removeChild(c); return; }
        while (c.attributes.length) c.removeAttribute(c.attributes[0].name);
      });
    })(t.content);
    return t.innerHTML;
  }
  function rich(s) {
    s = s == null ? "" : String(s);
    if (!RICH_RE.test(s)) return esc(s).replace(/\n/g, "<br>");
    return limpiarHTML(s);
  }
  function plano(s) { // para buscar y para la pantalla chica: sin etiquetas
    s = s == null ? "" : String(s);
    if (!RICH_RE.test(s)) return s;
    var d = document.createElement("div"); d.innerHTML = limpiarHTML(s.replace(/<\/(li|div|p)>|<br\s*\/?>/gi, "$& ")); return d.textContent;
  }
  function editorHTML(name, label, help, val) {
    var ini = rich(val);
    return '<div class="f"><span>' + label + (help ? " <em>· " + help + "</em>" : "") + '</span><div class="rte"><div class="rte-bar" role="toolbar" aria-label="Formato">' +
      '<button type="button" data-cmd="bold" title="Negrita"><b>N</b></button><button type="button" data-cmd="italic" title="Cursiva"><i>C</i></button><button type="button" data-cmd="underline" title="Subrayado"><u>S</u></button>' +
      '<button type="button" data-cmd="insertUnorderedList" title="Lista con puntos">• Lista</button><button type="button" data-cmd="insertOrderedList" title="Lista numerada">1. Lista</button><button type="button" data-cmd="removeFormat" title="Quitar formato">✕ Formato</button></div>' +
      '<div class="rte-in" contenteditable="true" data-name="' + name + '">' + ini + "</div></div></div>";
  }
  /* Guarda texto común si no hay formato; si hay negrita/listas, guarda el formato */
  function leerEditor(el, original) {
    if (el.innerHTML === el.getAttribute("data-ini")) return original == null ? "" : original; // no se tocó: queda exactamente igual
    var html = limpiarHTML(el.innerHTML);
    if (!/<(b|strong|i|em|u|ul|ol|li)\b/i.test(html)) return (el.innerText || "").replace(/ /g, " ").replace(/\n{3,}/g, "\n\n").trim();
    return html.replace(/(<br>|<div><br><\/div>|\s)+$/g, "").trim();
  }

  /* Etiquetas de colores (las crea Secretaría) */
  var COLORES = ["#E86A17", "#8E2A1F", "#C9932E", "#B23A3A", "#4F7A5A", "#2F6F8F", "#5A3E8E", "#6B5751"];
  function etiq() { return S.lookups.etiq || []; }
  function etiqDe(it) { var ids = Array.isArray(it.etiquetas) ? it.etiquetas : []; return etiq().filter(function (e) { return ids.indexOf(e.id) >= 0; }); }
  function chipEtiq(e) { return '<span class="tag" style="--tc:' + esc(e.color) + '">' + esc(e.nombre) + "</span>"; }
  function minTxt(m) { m = Math.round(Number(m) || 0); if (!m) return "—"; var h = Math.floor(m / 60), r = m % 60; return h ? h + " h" + (r ? " " + r + " min" : "") : r + " min"; }
  function sumaHora(hora, min) {
    if (!hora) return "";
    var p = hora.split(":"), t = Number(p[0]) * 60 + Number(p[1]) + Math.round(min);
    return String(Math.floor(t / 60) % 24).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
  }
  function ocFiltro() { S.ocF = S.ocF || { q: "", tags: [], sort: "orden" }; return S.ocF; }
  function ocFiltrando() { var f = ocFiltro(); return !!(f.q || f.tags.length || f.sort !== "orden"); }
  function sinAcento(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }

  function ordenHTML() {
    var h = '<p class="lead">Cada momento del culto, uno después del otro. Tocá una fila para editarla (con negrita, listas y Enter), arrastrala desde los puntitos <span class="gripi">' + I.grip + '</span> para cambiarla de lugar, poné los minutos que dura y marcá ✓ lo que ya pasó.</p>' + cultoSel();
    var c = elCulto();
    if (!c) return h + '<div class="empty">No hay cultos cargados en el Cronograma.</div>';
    var items = S.rows.orden;
    h += '<div class="bar"><h2 class="h" style="margin:0;flex:1">' + esc(c.titulo) + '</h2><button class="btn" data-a="printOC">' + I.print + ' Imprimir / PDF</button><button class="btn" data-a="tagsOC">' + I.tag + ' Etiquetas</button><button class="btn dark" data-a="pulpito">' + I.tablet + ' Pantalla del púlpito</button><button class="btn orange" data-a="newOC">' + I.plus + " Agregar momento</button></div>";
    if (!items) return h + '<div class="empty">Cargando…</div>';
    if (!items.length) return h + '<div class="empty">Todavía no hay momentos. Tocá «Agregar momento».</div>';

    // tiempos: hora aproximada de cada momento según los minutos (no se mueve con el reloj)
    var acum = 0, inicio = {}, total = 0, sinT = 0;
    items.forEach(function (it) { inicio[it.id] = acum; var m = Number(it.minutos) || 0; acum += m; total += m; if (!m) sinT++; });
    var f = ocFiltro(), q = sinAcento(f.q.trim());
    var vis = items.map(function (it, i) { return { it: it, n: i + 1 }; }).filter(function (o) {
      var it = o.it;
      if (q && sinAcento(it.titulo + " " + plano(it.responsable) + " " + plano(it.detalle) + " " + etiqDe(it).map(function (e) { return e.nombre; }).join(" ")).indexOf(q) < 0) return false;
      if (f.tags.length) { var ids = Array.isArray(it.etiquetas) ? it.etiquetas : []; if (!f.tags.some(function (t) { return ids.indexOf(t) >= 0; })) return false; }
      return true;
    });
    if (f.sort === "largo") vis.sort(function (a, b) { return (Number(b.it.minutos) || 0) - (Number(a.it.minutos) || 0); });
    if (f.sort === "corto") vis.sort(function (a, b) { return (Number(a.it.minutos) || 1e9) - (Number(b.it.minutos) || 1e9); });

    h += '<div class="oc-sum"><div><small>Duración estimada</small><b>' + minTxt(total) + "</b></div>" +
      (c.hora ? "<div><small>Empieza</small><b>" + esc(c.hora.slice(0, 5)) + "</b></div><div><small>Terminaría ≈</small><b>" + sumaHora(c.hora, total) + "</b></div>" : "") +
      "<div><small>Momentos</small><b>" + items.length + "</b></div>" +
      (sinT ? '<p class="oc-warn">' + sinT + (sinT === 1 ? " momento no tiene" : " momentos no tienen") + " tiempo todavía.</p>" : "") + "</div>";

    h += '<div class="oc-filt"><label class="oc-q">' + I.search + '<input id="ocQ" type="search" placeholder="Buscar: coros, popurrí, un nombre…" value="' + esc(f.q) + '"></label>' +
      '<select id="ocSort" aria-label="Ordenar"><option value="orden"' + (f.sort === "orden" ? " selected" : "") + '>Orden del culto</option><option value="largo"' + (f.sort === "largo" ? " selected" : "") + '>Lo que dura más</option><option value="corto"' + (f.sort === "corto" ? " selected" : "") + ">Lo que dura menos</option></select>" +
      '<div class="oc-tags">' + etiq().map(function (e) { return '<button class="tag ' + (f.tags.indexOf(e.id) >= 0 ? "on" : "") + '" style="--tc:' + esc(e.color) + '" data-a="ocTagF" data-v="' + e.id + '">' + esc(e.nombre) + "</button>"; }).join("") +
      (ocFiltrando() ? '<button class="btn sm" data-a="ocClear">Quitar filtros</button>' : "") + "</div></div>";
    if (ocFiltrando()) {
      var sub = vis.reduce(function (s, o) { return s + (Number(o.it.minutos) || 0); }, 0);
      h += '<p class="oc-note">Mostrando ' + vis.length + " de " + items.length + " · suman " + minTxt(sub) + ". Para arrastrar, quitá los filtros.</p>";
    }
    if (!vis.length) return h + '<div class="empty">Ningún momento coincide con el filtro.</div>';

    h += '<div class="tbl oc" id="ocList" style="--cols:56px minmax(190px,2fr) minmax(130px,1.2fr) minmax(160px,1.7fr) 92px auto"><div class="tr th"><span>#</span><span>Momento</span><span>Responsable</span><span>Observaciones</span><span>Tiempo</span><span></span></div>';
    vis.forEach(function (o) {
      var it = o.it, tags = etiqDe(it);
      h += '<div class="tr ' + (it.hecho ? "done" : "") + (S.upd[it.id] ? " upd" : "") + '" data-id="' + it.id + '" data-a="editOC" data-v="' + it.id + '" role="button" tabindex="0">' +
        '<span class="ocn"><span class="grip" data-grip="' + it.id + '" title="Arrastrar para mover" aria-label="Arrastrar para mover">' + I.grip + '</span><span class="num">' + o.n + "</span></span>" +
        '<span class="td main"><b>' + esc(it.titulo) + "</b>" + (tags.length ? '<span class="tags">' + tags.map(chipEtiq).join("") + "</span>" : "") + "</span>" +
        '<span class="td rt" data-l="Responsable">' + rich(it.responsable) + '</span><span class="td rt" data-l="Obs.">' + rich(it.detalle) + "</span>" +
        '<span class="td oc-t"><label class="oc-min"><input type="number" inputmode="numeric" min="0" step="1" data-min="' + it.id + '" value="' + (it.minutos == null ? "" : esc(it.minutos)) + '" placeholder="–" aria-label="Minutos"><small>min</small></label>' +
        (c.hora ? "<small>≈ " + sumaHora(c.hora, inicio[it.id]) + "</small>" : "") + "</span>" +
        '<span class="td acts"><button class="btn sm ' + (it.hecho ? "" : "ok") + '" data-a="doneOC" data-v="' + it.id + '" aria-label="Marcar hecho">' + (it.hecho ? "↺" : "✓") + '</button><button class="btn sm" data-a="upOC" data-v="' + it.id + '" aria-label="Subir">▲</button><button class="btn sm" data-a="downOC" data-v="' + it.id + '" aria-label="Bajar">▼</button></span></div>';
    });
    h += '<div class="tr nohover oc-tot"><span></span><span class="td main"><b>Total estimado</b></span><span class="td"></span><span class="td"></span><span class="td oc-t"><b>' + minTxt(total) + "</b></span><span></span></div>";
    return h + "</div>";
  }
  function loadOrden() {
    if (!S.culto) return Promise.resolve();
    return Promise.all([
      db.from("orden_culto").select("*").eq("culto", S.culto).order("orden"),
      db.from("registro_culto").select("culto,iniciado").eq("culto", S.culto).maybeSingle(),
      loadEtiq()
    ]).then(function (r) {
      if (S.drag) return; // mientras se arrastra no se redibuja
      var nuevo = r[0].data || [], viejo = S.rows.orden, mismo = S.ordenDe === S.culto && viejo;
      // lo que cambió desde otro aparato se marca «Actualizado» unos segundos (marcar ✓ no cuenta)
      if (mismo) {
        var antes = {}; viejo.forEach(function (x, i) { antes[x.id] = { x: x, i: i }; });
        nuevo.forEach(function (x, i) {
          var a = antes[x.id];
          if (!a || a.x.titulo !== x.titulo || a.x.responsable !== x.responsable || a.x.detalle !== x.detalle || String(a.x.minutos) !== String(x.minutos) || JSON.stringify(a.x.etiquetas) !== JSON.stringify(x.etiquetas) || a.i !== i) S.upd[x.id] = Date.now() + 9000;
        });
        if (Object.keys(S.upd).length) { clearTimeout(S.updT); S.updT = setTimeout(function () { S.upd = {}; if (S.pulpito || S.view === "orden") render(); }, 9200); }
      }
      S.ordenDe = S.culto; S.rows.orden = nuevo;
      S.iniciado = r[1].data && r[1].data.iniciado ? new Date(r[1].data.iniciado) : null;
    });
  }
  /* Avisa al instante a las otras pantallas (tablet del púlpito) que el orden cambió */
  var vivo = null;
  function canalVivo() {
    if (vivo) return vivo;
    vivo = sb.channel("orden-vivo", { config: { broadcast: { self: false } } })
      .on("broadcast", { event: "cambio" }, function (m) {
        if (m.payload && m.payload.culto === S.culto && (S.pulpito || S.view === "orden")) loadOrden().then(render);
      }).subscribe();
    return vivo;
  }
  function avisarCambio() { try { canalVivo().send({ type: "broadcast", event: "cambio", payload: { culto: S.culto } }); } catch (e) {} }
  function tagsPick() {
    return etiq().map(function (e) { return '<button type="button" class="tag ' + (S.ocTags.indexOf(e.id) >= 0 ? "on" : "") + '" style="--tc:' + esc(e.color) + '" data-a="ocTagT" data-v="' + e.id + '">' + esc(e.nombre) + "</button>"; }).join("");
  }
  function openOC(item) {
    var r = item || { titulo: "", responsable: "", detalle: "", hora: "", minutos: null, etiquetas: [] };
    S.ocTags = (Array.isArray(r.etiquetas) ? r.etiquetas : []).slice();
    sheet("<h2>" + (item ? "Momento" : "Nuevo momento") + '</h2><form id="ocForm">' +
      '<label class="f"><span>Actividad</span><input name="titulo" list="momentos" value="' + esc(r.titulo) + '" required placeholder="ej: Alabanza especial"><datalist id="momentos">' + MOMENTOS.map(function (m) { return '<option value="' + esc(m) + '">'; }).join("") + "</datalist></label>" +
      editorHTML("responsable", "Responsable", "quién canta, dirige o predica", r.responsable) +
      editorHTML("detalle", "Observaciones", "coros, canción, detalle", r.detalle) +
      '<div class="two"><label class="f"><span>Tiempo estimado <em>· en minutos</em></span><input name="minutos" type="number" inputmode="numeric" min="0" step="1" value="' + (r.minutos == null ? "" : esc(r.minutos)) + '" placeholder="ej: 10"></label><span></span></div>' +
      '<div class="f"><span>Etiquetas <em>· tocá para poner o sacar</em></span><div class="oc-tags" id="ocTagsPick">' + tagsPick() + "</div>" +
      '<div class="oc-newtag"><input id="ocNewTag" placeholder="Nueva etiqueta…" maxlength="30"><button type="button" class="btn sm" data-a="ocTagNew">' + I.plus + " Crear</button></div></div>" +
      '<div class="acts">' + (item ? '<button type="button" class="btn bad" data-a="delOC" data-v="' + item.id + '">Borrar</button>' : "<span></span>") + '<div style="display:flex;gap:8px"><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn orange" type="submit">Guardar</button></div></div></form>');
    S.editingOC = item || null;
    Array.prototype.forEach.call(document.querySelectorAll("#sheet .rte-in"), function (el) { el.setAttribute("data-ini", el.innerHTML); });
    try { document.execCommand("styleWithCSS", false, false); } catch (e) {}
    if (!item) setTimeout(function () { var x = $("#sheet input"); if (x) x.focus(); }, 60);
  }
  function guardarOrden(items) {
    Promise.all(items.map(function (x, k) { return x.orden !== k ? db.from("orden_culto").update({ orden: k }).eq("id", x.id) : null; })).then(function (rs) {
      var err = rs.filter(function (r) { return r && r.error; })[0];
      if (err) { toast("No se pudo guardar el orden: " + err.error.message); loadOrden().then(render); return; }
      items.forEach(function (x, k) { x.orden = k; }); avisarCambio();
    });
  }
  function moveOC(id, dir) {
    if (ocFiltrando()) { toast("Para mover, quitá los filtros"); return; }
    var items = S.rows.orden || [], i = items.findIndex(function (x) { return x.id === id; }), j = i + dir;
    if (i < 0 || j < 0 || j >= items.length) return;
    var a = items[i]; items[i] = items[j]; items[j] = a; render();
    guardarOrden(items);
  }
  /* Arrastrar una fila desde los puntitos (mouse, dedo o lápiz) */
  function dragOC(e, grip) {
    if (ocFiltrando()) { toast("Para arrastrar, quitá los filtros"); return; }
    var row = grip.closest(".tr"), list = $("#ocList"); if (!row || !list) return;
    e.preventDefault();
    S.drag = true;
    var rc = row.getBoundingClientRect(), offY = e.clientY - rc.top;
    var ph = document.createElement("div"); ph.className = "tr oc-ph"; ph.style.height = rc.height + "px";
    list.insertBefore(ph, row);
    row.classList.add("dragging");
    row.style.cssText = "position:fixed;left:" + rc.left + "px;top:" + rc.top + "px;width:" + rc.width + "px;z-index:60";
    var lastY = e.clientY, scr = null;
    function place(y) {
      row.style.top = (y - offY) + "px";
      var rows = Array.prototype.filter.call(list.querySelectorAll(".tr[data-id]"), function (r) { return r !== row; }), target = null;
      for (var i = 0; i < rows.length; i++) { var b = rows[i].getBoundingClientRect(); if (y < b.top + b.height / 2) { target = rows[i]; break; } }
      if (target) { if (ph.nextSibling !== target) list.insertBefore(ph, target); }
      else { var tot = list.querySelector(".oc-tot"); list.insertBefore(ph, tot); }
    }
    function mv(ev) { lastY = ev.clientY; place(lastY); }
    scr = setInterval(function () {
      if (lastY < 80) { window.scrollBy(0, -14); place(lastY); } else if (lastY > innerHeight - 80) { window.scrollBy(0, 14); place(lastY); }
    }, 30);
    function up() {
      clearInterval(scr);
      document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up);
      list.insertBefore(row, ph); ph.parentNode.removeChild(ph); row.style.cssText = ""; row.classList.remove("dragging");
      S.drag = false;
      var ids = Array.prototype.map.call(list.querySelectorAll(".tr[data-id]"), function (r) { return r.getAttribute("data-id"); });
      var by = {}; (S.rows.orden || []).forEach(function (x) { by[x.id] = x; });
      var items = ids.map(function (id) { return by[id]; }).filter(Boolean);
      if (items.length !== (S.rows.orden || []).length) { loadOrden().then(render); return; }
      var cambio = items.some(function (x, k) { return x !== S.rows.orden[k]; });
      S.rows.orden = items; render();
      if (cambio) guardarOrden(items);
    }
    document.addEventListener("pointermove", mv); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
  }
  document.addEventListener("pointerdown", function (e) {
    var g = e.target.closest && e.target.closest("[data-grip]");
    if (g && (e.button === 0 || e.pointerType !== "mouse")) dragOC(e, g);
  });
  /* Botones de formato: no sacan el foco del texto */
  document.addEventListener("mousedown", function (e) {
    var b = e.target.closest && e.target.closest("[data-cmd]"); if (!b) return;
    e.preventDefault();
    var ed = b.closest(".rte").querySelector(".rte-in"); if (document.activeElement !== ed) ed.focus();
    document.execCommand(b.getAttribute("data-cmd"), false, null);
  });
  /* Minutos desde la tabla: se guardan al salir del casillero */
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "ocSort") { ocFiltro().sort = t.value; render(); return; }
    if (!t.getAttribute || !t.getAttribute("data-min")) return;
    var id = t.getAttribute("data-min"), it = (S.rows.orden || []).filter(function (x) { return x.id === id; })[0]; if (!it) return;
    var v = t.value.trim() === "" ? null : Math.max(0, Math.round(Number(t.value.replace(",", "."))));
    if (v !== null && isNaN(v)) return;
    if (v === (it.minutos == null ? null : Number(it.minutos))) return;
    it.minutos = v;
    db.from("orden_culto").update({ minutos: v }).eq("id", id).then(function (r) { if (r.error) return toast("No se guardó el tiempo: " + r.error.message); avisarCambio(); render(); });
  });
  document.addEventListener("input", function (e) {
    if (e.target.id !== "ocQ") return;
    ocFiltro().q = e.target.value; var pos = e.target.selectionStart; render();
    var q = $("#ocQ"); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (x) {} }
  });

  /* Administrar etiquetas */
  function openTags() {
    sheet('<h2>Etiquetas</h2><p class="lead" style="margin-bottom:12px">Creá etiquetas de colores (por ejemplo «Coros», «Popurrí», «Especial») para marcar los momentos y después filtrar por ellas.</p><div id="tagsBox">' + tagsBoxHTML() + "</div>" +
      '<div class="oc-newtag" style="margin-top:12px"><input id="tagNuevo" placeholder="Nombre de la etiqueta nueva…" maxlength="30"><button type="button" class="btn sm orange" data-a="tagAdd">' + I.plus + " Crear</button></div>" +
      '<div class="acts"><span></span><button type="button" class="btn" data-a="close">Listo</button></div>');
  }
  function tagsBoxHTML() {
    if (!etiq().length) return '<div class="empty">Todavía no hay etiquetas.</div>';
    return etiq().map(function (e) {
      return '<div class="tag-row"><input value="' + esc(e.nombre) + '" data-tagname="' + e.id + '" maxlength="30" aria-label="Nombre"><div class="sw">' +
        COLORES.map(function (col) { return '<button type="button" class="' + (col.toLowerCase() === String(e.color).toLowerCase() ? "on" : "") + '" style="background:' + col + '" data-a="tagColor" data-v="' + e.id + "|" + col + '" aria-label="Color"></button>'; }).join("") +
        '</div><button type="button" class="btn sm bad" data-a="tagDel" data-v="' + e.id + '">Borrar</button></div>';
    }).join("");
  }
  function loadEtiq() { return db.from("oc_etiquetas").select("*").order("orden").order("nombre").then(function (r) { if (!r.error) S.lookups.etiq = r.data || []; }); }
  function crearEtiq(nombre) {
    nombre = (nombre || "").trim(); if (!nombre) return Promise.resolve(null);
    var col = COLORES[etiq().length % COLORES.length];
    return db.from("oc_etiquetas").insert({ nombre: nombre, color: col, orden: etiq().length + 1 }).then(function (r) {
      if (r.error) { toast("No se pudo crear: " + r.error.message); return null; }
      var n = (r.data && r.data[0]) || null; return loadEtiq().then(function () { return n; });
    });
  }
  document.addEventListener("focusout", function (e) {
    var id = e.target.getAttribute && e.target.getAttribute("data-tagname"); if (!id) return;
    var t = etiq().filter(function (x) { return x.id === id; })[0], v = e.target.value.trim();
    if (!t || !v || v === t.nombre) return;
    t.nombre = v; db.from("oc_etiquetas").update({ nombre: v }).eq("id", id).then(function (r) { if (r.error) toast(r.error.message); render(); });
  });

  /* Imprimir / PDF: una tabla prolija (no una captura de la página) */
  function printOC(todos) {
    var w = window.open("", "_blank");
    if (!w) { toast("Permití las ventanas emergentes para imprimir"); return; }
    w.document.write("<p style='font:16px sans-serif;padding:20px'>Preparando…</p>");
    var cultos = todos ? (S.lookups.cultos || []) : [elCulto()].filter(Boolean);
    Promise.all(cultos.map(function (c) { return c.id === S.culto && S.rows.orden ? Promise.resolve({ data: S.rows.orden }) : db.from("orden_culto").select("*").eq("culto", c.id).order("orden"); })).then(function (rs) {
      var secs = cultos.map(function (c, k) {
        var items = rs[k].data || [], acum = 0, total = items.reduce(function (s, x) { return s + (Number(x.minutos) || 0); }, 0);
        var filas = items.map(function (it, i) {
          var hi = c.hora ? sumaHora(c.hora, acum) : ""; acum += Number(it.minutos) || 0;
          return "<tr><td class='n'>" + (i + 1) + "</td><td class='h'>" + hi + "</td><td><b>" + esc(it.titulo) + "</b>" + (etiqDe(it).length ? "<div class='tg'>" + etiqDe(it).map(chipEtiq).join("") + "</div>" : "") + "</td><td>" + rich(it.responsable) + "</td><td>" + rich(it.detalle) + "</td><td class='m'>" + (Number(it.minutos) ? Math.round(it.minutos) + "′" : "") + "</td></tr>";
        }).join("");
        return "<section><header><div><p class='k'>" + esc(cultoCorto(c)) + " · " + esc(new Date(c.fecha + "T12:00:00").toLocaleDateString("es-UY", { weekday: "long", day: "numeric", month: "long" })) + (c.hora ? " · " + esc(c.hora.slice(0, 5)) : "") + "</p><h2>" + esc(c.titulo) + "</h2></div>" +
          "<div class='dur'><small>Duración estimada</small><b>" + minTxt(total) + "</b>" + (c.hora && total ? "<small>termina ≈ " + sumaHora(c.hora, total) + "</small>" : "") + "</div></header>" +
          (items.length ? "<table><thead><tr><th>#</th><th>Hora</th><th>Momento</th><th>Responsable</th><th>Observaciones</th><th>Min</th></tr></thead><tbody>" + filas + "</tbody><tfoot><tr><td colspan='5'>Total estimado</td><td class='m'>" + minTxt(total) + "</td></tr></tfoot></table>" : "<p class='vacio'>Sin momentos cargados.</p>") + "</section>";
      }).join("");
      var css = "@page{size:A4 landscape;margin:12mm}*{box-sizing:border-box;margin:0;padding:0}body{font-family:Poppins,Arial,sans-serif;color:#1F0F0C;font-size:10.5pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}" +
        ".top{display:flex;align-items:center;gap:12px;border-bottom:3px solid #E86A17;padding-bottom:8px;margin-bottom:12px}.top img{width:40px;height:40px;border-radius:8px}.top h1{font-family:Oswald,'Arial Narrow',sans-serif;font-weight:500;text-transform:uppercase;font-size:17pt;color:#8E2A1F;line-height:1}.top p{font-size:9pt;color:#6B5751}" +
        ".bt{position:fixed;top:10px;right:10px;display:flex;gap:8px}.bt button{font:600 13px Poppins,Arial;padding:10px 16px;border:0;border-radius:999px;background:#E86A17;color:#fff;cursor:pointer}.bt button+button{background:#eee;color:#222}@media print{.bt{display:none}}@media screen{body{padding:28px;max-width:1200px;margin:0 auto}}" +
        "section{margin-bottom:16px}section+section{break-before:page}header{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin-bottom:8px}.k{font-size:9pt;text-transform:uppercase;letter-spacing:.06em;color:#B4511A;font-weight:600}h2{font-family:Oswald,'Arial Narrow',sans-serif;font-weight:500;font-size:15pt;text-transform:uppercase;line-height:1.1}" +
        ".dur{text-align:right;background:#F6EFE6;border-radius:10px;padding:6px 12px}.dur small{display:block;font-size:8pt;color:#6B5751}.dur b{font-family:Oswald,'Arial Narrow',sans-serif;font-size:15pt;color:#8E2A1F;font-weight:500}" +
        "table{width:100%;border-collapse:collapse}thead{display:table-header-group}th{background:#8E2A1F;color:#fff;font-size:8.5pt;text-transform:uppercase;letter-spacing:.05em;text-align:left;padding:6px 8px}td{padding:6px 8px;border-bottom:1px solid #E7DCCF;vertical-align:top;line-height:1.35}tr{break-inside:avoid}tbody tr:nth-child(even) td{background:#FBF6F0}" +
        "td.n{width:28px;font-weight:700;color:#8E2A1F}td.h{width:54px;color:#6B5751;white-space:nowrap}td.m{width:58px;text-align:right;white-space:nowrap;font-weight:600}th:nth-child(3){width:24%}th:nth-child(4){width:20%}" +
        "td ul,td ol{padding-left:16px;margin:2px 0}tfoot td{font-weight:700;background:#F6EFE6;border-bottom:0;text-align:right}.tg{margin-top:3px}.tag{display:inline-block;font-size:7.5pt;font-weight:600;color:#fff;background:var(--tc);border-radius:999px;padding:1px 7px;margin:0 3px 2px 0}.vacio{color:#6B5751;font-style:italic}";
      var doc = "<!doctype html><html lang='es'><head><meta charset='utf-8'><title>Orden de culto · Convención Nacional Uruguay 2026</title><link rel='stylesheet' href='" + ROOT + "fonts.css'><style>" + css + "</style></head><body>" +
        "<div class='bt'><button onclick='print()'>Imprimir / Guardar PDF</button><button onclick='close()'>Cerrar</button></div>" +
        "<div class='top'><img src='" + ROOT + "img/logo.png' alt=''><div><h1>Orden de culto</h1><p>Convención Nacional Uruguay 2026 · «Transformados a su imagen» · impreso el " + esc(new Date().toLocaleString("es-UY", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })) + "</p></div></div>" +
        secs + "</body></html>";
      w.document.open(); w.document.write(doc); w.document.close();
      setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 700);
    });
  }

  /* ---------------- Pantalla del púlpito ---------------- */
  var channel = null, wake = null, tick = null;
  function dur(ms) { var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); s = s % 60; return (h ? h + ":" : "") + String(m).padStart(h ? 2 : 1, "0") + ":" + String(s).padStart(2, "0"); }
  function pulpitoHTML() {
    var c = elCulto() || {}, now = new Date(), tema = (c.titulo || "").split(":").slice(1).join(":").trim();
    // la foto va solo de un costado; el resto, oscuro para leer bien
    var foto = '<div class="pp-photo" style="background-image:url(\'../img/culto2.jpg\')"></div>';
    if (!S.iniciado) {
      return '<div class="pulpito start">' + foto + '<section class="pp-welcome"><button class="x" data-a="closePulpito">Salir</button><img src="../img/logo.png" alt="" class="pp-logo"><p class="pp-kicker">Convención Nacional Uruguay 2026 · «Transformados a su imagen»</p>' +
        '<h1>Dios te bendiga</h1><p class="pp-sub">' + esc(cultoCorto(c)) + (tema ? "<br>" + esc(tema) : "") + "</p>" +
        '<button class="pp-go" data-a="iniciar">Iniciemos el culto</button><p class="pp-clock-s" id="ppClock">' + hhmm(now) + "</p>" +
        '<nav class="pp-cultos">' + (S.lookups.cultos || []).map(function (x) { return '<button class="' + (x.id === S.culto ? "on" : "") + '" data-a="pickCultoP" data-v="' + x.id + '">' + esc(cultoCorto(x)) + "</button>"; }).join("") + "</nav></section></div>";
    }
    var items = S.rows.orden || [], cur = items.findIndex(function (x) { return !x.hecho; });
    return '<div class="pulpito run"><aside class="pp-side">' + foto + '<div class="pp-side-in"><img src="../img/logo.png" alt="" class="pp-logo sm"><p class="pp-kicker">' + esc(cultoCorto(c)) + "</p><h2>" + esc(tema || c.titulo || "") + "</h2>" +
      '<div class="pp-clock" id="ppClock">' + hhmm(now) + '</div><div class="pp-timer"><small>Desde el inicio</small><span id="ppTimer">' + dur(now - S.iniciado) + "</span></div>" +
      '<div class="pp-btns"><button data-a="closePulpito">Salir</button><button data-a="reiniciar">Reiniciar cronómetro</button></div></div></aside>' +
      '<ol class="pp-list">' + (items.length ? items.map(function (it, i) {
        return '<li class="' + (it.hecho ? "done" : i === cur ? "now" : "") + (S.upd[it.id] ? " upd" : "") + '" data-a="doneOC" data-v="' + it.id + '"><span class="k">' + (i + 1) + "</span><div><b>" + esc(it.titulo) + "</b>" + (it.responsable ? '<span class="resp rt">' + rich(it.responsable) + "</span>" : "") + (it.detalle ? '<span class="obs rt">' + rich(it.detalle) + "</span>" : "") + "</div>" + (S.upd[it.id] ? '<span class="updb">Actualizado</span>' : "") + "</li>";
      }).join("") : "<li><div><b>Todavía no hay orden cargado para este culto.</b></div></li>") + "</ol>" +
      '<button id="ppJump" class="pp-jump" data-a="ppJump" hidden aria-label="Ir al momento actual"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg><span>Momento actual</span></button></div>';
  }
  /* Nunca se mueve sola. Si el momento actual no se ve, aparece una flechita para ir a él. */
  function afterPulpito() {
    var l = $(".pp-list"); if (!l) return;
    l.onscroll = flechaPulpito; flechaPulpito();
  }
  function flechaPulpito() {
    var l = $(".pp-list"), n = $(".pp-list li.now"), b = $("#ppJump"); if (!l || !b) return;
    if (!n) { b.hidden = true; return; }
    var lr = l.getBoundingClientRect(), nr = n.getBoundingClientRect();
    var arriba = nr.bottom < lr.top + 40, abajo = nr.top > lr.bottom - 40;
    b.hidden = !(arriba || abajo);
    b.className = "pp-jump " + (arriba ? "up" : "down");
  }
  function irAlActual() { var n = $(".pp-list li.now"); if (n) n.scrollIntoView({ block: "center", behavior: "smooth" }); }
  function openPulpito() {
    S.pulpito = true; render();
    try { if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {}); } catch (e) {}
    if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (w) { wake = w; }).catch(function () {});
    clearInterval(tick);
    tick = setInterval(function () {
      var now = new Date(), c = $("#ppClock"), t = $("#ppTimer");
      if (c) c.textContent = hhmm(now);
      if (t && S.iniciado) t.textContent = dur(now - S.iniciado);
    }, 1000);
  }
  function closePulpito() {
    S.pulpito = false; clearInterval(tick);
    if (wake) { try { wake.release(); } catch (e) {} wake = null; }
    if (document.fullscreenElement) try { document.exitFullscreen(); } catch (e) {}
    render();
  }
  function setInicio(d) {
    S.iniciado = d; render();
    db.from("registro_culto").upsert({ culto: S.culto, iniciado: d ? d.toISOString() : null }, { onConflict: "culto" }).then(function (r) { if (r.error) toast("No se guardó la hora de inicio: " + r.error.message); });
  }
  var pollT = null;
  function subscribeOrden() {
    if (SEC) {
      // Secretaría: además del aviso instantáneo, revisa cada 5 segundos por las dudas
      clearInterval(pollT);
      pollT = setInterval(function () {
        var act = document.activeElement, escribiendo = act && (act.id === "ocQ" || (act.getAttribute && act.getAttribute("data-min")));
        if ((S.view === "orden" || S.pulpito) && document.visibilityState === "visible" && !$("#sheet") && !S.drag && !escribiendo) loadOrden().then(function () { if (!S.drag) render(); });
      }, 5000);
      return;
    }
    if (channel) sb.removeChannel(channel);
    channel = sb.channel("orden")
      .on("postgres_changes", { event: "*", schema: "public", table: "orden_culto" }, function () { loadOrden().then(function () { if (S.view === "orden" || S.pulpito) render(); }); })
      .on("postgres_changes", { event: "*", schema: "public", table: "registro_culto" }, function () { loadOrden().then(function () { if (S.pulpito) render(); }); })
      .subscribe();
  }
  document.addEventListener("visibilitychange", function () { if (S.pulpito && document.visibilityState === "visible" && navigator.wakeLock && !wake) navigator.wakeLock.request("screen").then(function (w) { wake = w; }).catch(function () {}); });

  /* ---------------- Datos del culto ---------------- */
  function registroHTML() {
    var regs = {};
    (S.rows.registro || []).forEach(function (r) { regs[r.culto] = r; });
    // datos fijos + los que agrega Secretaría (se guardan en «extras»)
    var campos = [{ k: "adultos", l: "Adultos" }, { k: "ninos", l: "Niños" }, { k: "asistencia", l: "Asistencia" }, { k: "ofrenda", l: "Ofrenda ($)", dec: true, plata: true }, { k: "llenos", l: "Llenos del Espíritu Santo" }, { k: "arrepentidos", l: "Arrepentidos" }, { k: "reconciliados", l: "Reconciliados" }]
      .concat((S.rows.campos || []).map(function (x) { return { k: "x_" + x.id, id: x.id, l: x.nombre, dec: x.decimales, extra: true }; }));
    function val(r, cp) { if (!r) return null; var v = cp.extra ? (r.extras || {})[cp.id] : r[cp.k]; return v == null || v === "" ? null : Number(v); }
    function fmt(cp, v) { return v == null ? "—" : cp.plata ? "$ " + Number(v).toLocaleString("es-UY") : Number(v).toLocaleString("es-UY"); }
    var h = '<p class="lead">Arriba ves todos los cultos con sus números; tocá uno para cargarlo o corregirlo. Solo lo ve secretaría. Con «Agregar otro dato» podés sumar lo que necesites contar.</p><div class="stat">' +
      campos.map(function (cp) { var t = 0; Object.keys(regs).forEach(function (k) { t += val(regs[k], cp) || 0; }); return "<div><b>" + fmt(cp, t) + "</b><span>" + esc(cp.l) + (cp.k === "asistencia" ? " total" : "") + "</span></div>"; }).join("") + "</div>";
    // todos los cultos a la vista, con su total al final
    h += '<h2 class="h">Todos los cultos</h2><div class="tbl" style="--cols:minmax(160px,2fr) repeat(' + campos.length + ', minmax(80px,1fr))"><div class="tr th"><span>Culto</span>' + campos.map(function (cp) { return "<span>" + esc(cp.l.replace(" del Espíritu Santo", "").replace(" ($)", "")) + "</span>"; }).join("") + "</div>" +
      (S.lookups.cultos || []).map(function (x) { var y = regs[x.id]; return '<div class="tr nohover" data-a="pickCulto" data-v="' + x.id + '" style="cursor:pointer"><span class="td main"><b>' + esc(cultoCorto(x)) + "</b><small>" + esc(diaCorto(x.fecha)) + (x.hora ? " · " + esc(x.hora) : "") + "</small>" + (y && y.notas ? '<small class="reg-nota">' + esc(y.notas) + "</small>" : "") + "</span>" + campos.map(function (cp) { return '<span class="td" data-l="' + esc(cp.l) + '">' + fmt(cp, val(y, cp)) + "</span>"; }).join("") + "</div>"; }).join("") +
      '<div class="tr nohover reg-tot"><span class="td main"><b>Total de la convención</b></span>' + campos.map(function (cp) { var t = 0, hay = false; Object.keys(regs).forEach(function (k) { var v = val(regs[k], cp); if (v != null) { hay = true; t += v; } }); return '<span class="td" data-l="' + esc(cp.l) + '"><b>' + (hay ? fmt(cp, t) : "—") + "</b></span>"; }).join("") + "</div></div>";
    h += '<h2 class="h">Cargar o corregir un culto</h2>' + cultoSel();
    var c = elCulto(); if (!c) return h;
    var r = regs[c.id] || {};
    function num(cp) {
      var v = val(r, cp);
      return '<label class="f big"><span>' + esc(cp.l) + (cp.extra ? ' <button type="button" class="campo-x" data-a="campoDel" data-v="' + cp.id + '" aria-label="Quitar este dato">✕</button>' : "") + '</span><input type="number" inputmode="' + (cp.dec ? "decimal" : "numeric") + '" step="any" name="' + cp.k + '" value="' + (v == null ? "" : esc(v)) + '" placeholder="0"></label>';
    }
    h += '<form class="panelbox" data-culto="' + c.id + '"><h2 class="h" style="margin-top:0">' + esc(c.titulo) + '</h2><div class="two">' + campos.map(num).join("") + "</div>" +
      '<button type="button" class="btn" data-a="campoNew" style="margin-bottom:14px">' + I.plus + " Agregar otro dato</button>" +
      '<label class="f"><span>Notas del culto</span><textarea name="notas">' + esc(r.notas || "") + '</textarea></label><button class="btn orange" type="submit" style="width:100%">Guardar datos del culto</button></form>';
    return h;
  }
  function loadCampos() { return db.from("registro_campos").select("*").order("orden").order("creado").then(function (r) { S.rows.campos = r.error ? [] : r.data || []; }); }
  function openCampo() {
    sheet('<h2>Agregar otro dato</h2><form id="campoForm"><label class="f"><span>¿Qué querés contar?</span><input name="nombre" required maxlength="40" placeholder="ej: Bautizados, Niños presentados, Visitas"></label>' +
      '<label class="check"><input type="checkbox" name="decimales"> Puede llevar decimales (por ejemplo, plata)</label>' +
      '<div class="acts"><span></span><div style="display:flex;gap:8px"><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn orange" type="submit">Agregar</button></div></div></form>');
    setTimeout(function () { var x = $("#sheet input"); if (x) x.focus(); }, 60);
  }

  /* ---------------- Objetos extraviados ---------------- */
  function perdidosHTML() {
    var rows = S.rows.perdidos || [];
    var h = '<p class="lead">Lo que se pierde o se encuentra. Al publicarlo aparece en las apps de todos. Cuando se resuelva, tocá «Ya está».</p><div class="bar"><button class="btn orange" data-a="newPerdido">' + I.plus + " Publicar objeto</button></div>";
    if (!rows.length) return h + '<div class="empty">No hay objetos publicados.</div>';
    return h + '<div class="tbl" style="--cols:minmax(220px,3fr) minmax(110px,1fr) auto">' + rows.map(function (r) {
      return '<div class="tr nohover"><span class="td main"><b class="' + (r.activo ? "" : "off") + '">' + esc(r.texto) + '</b></span><span class="td"><span class="chip ' + (r.tipo === "perdido" ? "r" : "g") + '">' + esc(lab(TIPOS_A, r.tipo)) + '</span></span><span class="td acts">' + (r.activo ? '<button class="btn sm" data-a="perdidoOk" data-v="' + r.id + '">Ya está</button>' : '<span class="chip">Resuelto</span>') + "</span></div>";
    }).join("") + "</div>";
  }
  function openPerdido() {
    sheet('<h2>Objeto extraviado</h2><form id="perdForm"><label class="f"><span>¿Qué pasó?</span><select name="tipo"><option value="encontrado">Encontramos algo</option><option value="perdido">Alguien perdió algo</option></select></label>' +
      '<label class="f"><span>Descripción <em>· qué es, dónde y a quién avisar</em></span><textarea name="texto" required placeholder="ej: Se encontró una campera azul en la fila 5 del teatro. Retirarla en la mesa de recepción."></textarea></label>' +
      '<div class="acts"><span></span><div style="display:flex;gap:8px"><button type="button" class="btn" data-a="close">Cancelar</button><button class="btn orange" type="submit">Publicar</button></div></div></form>');
    setTimeout(function () { var x = $("#sheet textarea"); if (x) x.focus(); }, 60);
  }

  /* ---------------- Avisos (secretaría): simple y con confirmación ---------------- */
  function avisosSecHTML() {
    var rows = (S.rows.avisos || []).filter(function (r) { return r.tipo !== "perdido" && r.tipo !== "encontrado"; });
    var h = '<p class="lead">Un aviso para todos, por ejemplo: «Hay un auto gris mal estacionado en la puerta del teatro». Aparece arriba en las apps y llega como notificación.</p>' +
      '<form id="avisoSecForm" class="panelbox"><label class="f"><span>Aviso</span><textarea name="texto" required placeholder="Escribí el aviso…"></textarea></label><div class="two"><label class="f"><span>Para</span><select name="app">' + APPS.map(function (a) { return '<option value="' + a[0] + '">' + esc(a[1]) + "</option>"; }).join("") + '</select></label><label class="f"><span>Tipo</span><select name="tipo"><option value="aviso">Aviso</option><option value="urgente">Importante</option></select></label></div><button class="btn orange" type="submit" style="width:100%">Publicar aviso</button></form>';
    if (rows.length) h += '<h2 class="h">Publicados</h2><div class="tbl" style="--cols:minmax(220px,3fr) minmax(110px,1fr) auto">' + rows.map(function (r) {
      return '<div class="tr nohover"><span class="td main"><b class="' + (r.activo ? "" : "off") + '">' + esc(r.texto) + '</b><span class="sub">' + esc(new Date(r.creado).toLocaleString("es-UY", { weekday: "short", hour: "2-digit", minute: "2-digit" })) + '</span></span><span class="td">' + esc(lab(APPS, r.app)) + '</span><span class="td acts">' + (r.activo ? '<button class="btn sm" data-a="perdidoOk" data-v="' + r.id + '">Sacar</button>' : '<span class="chip">Sacado</span>') + "</span></div>";
    }).join("") + "</div>";
    return h;
  }

  /* ---------------- Abrir una sección ---------------- */
  function go(v) {
    closeForm();
    if (v === "pulpitoGo") { S.view = "orden"; render(); loadLookups().then(function () { pickDefaultCulto(); return loadOrden(); }).then(function () { subscribeOrden(); openPulpito(); }); return; }
    if (v === "home") { S.view = "home"; render(); window.scrollTo(0, 0); return; }
    if (!canSee(v === "avisosSec" ? "perdidos" : v)) return;
    S.view = v; render(); window.scrollTo(0, 0);
    var p;
    if (v === "orden") p = loadLookups().then(function () { pickDefaultCulto(); return loadOrden(); }).then(subscribeOrden);
    else if (v === "registro") p = Promise.all([loadLookups(), loadCampos()]).then(function () { pickDefaultCulto(); return db.from("registro_culto").select("*"); }).then(function (r) { S.rows.registro = r.data || []; });
    else if (v === "perdidos") p = db.from("avisos").select("*").in("tipo", ["perdido", "encontrado"]).order("creado", { ascending: false }).then(function (r) { S.rows.perdidos = r.data || []; });
    else if (v === "avisosSec") p = db.from("avisos").select("*").order("creado", { ascending: false }).limit(30).then(function (r) { S.rows.avisos = r.data || []; });
    else if (v === "ajustes") p = db.from("ajustes").select("*").order("clave").then(function (r) { S.rows.ajustes = r.data || []; });
    else p = Promise.all([load(v), loadLookups()]);
    p.then(render).catch(function (e) { toast("Error: " + (e.message || e)); });
  }

  /* ---------------- Eventos ---------------- */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-a]"); if (!el) return;
    var a = el.getAttribute("data-a"), v = el.getAttribute("data-v");
    if (a === "closeBg" && e.target !== el) return;
    var rows = S.rows[S.view] || [];
    switch (a) {
      case "go": go(v); break;
      case "home": go("home"); break;
      case "logout": if (SEC) { secSalir(); break; } sb.auth.signOut().then(function () { S.user = null; S.rol = null; S.view = "home"; render(); }); break;
      case "toggleSignup": S.signup = !S.signup; S.msg = ""; render(); break;
      case "new": openForm(S.view, null); break;
      case "edit": var pk = T[S.view].pk || "id"; openForm(S.view, rows.filter(function (r) { return String(r[pk]) === v; })[0]); break;
      case "close": case "closeBg": closeForm(); break;
      case "noPub": $("#confirm").remove(); break;
      case "siPub": $("#confirm").remove(); if (S.onConfirm) S.onConfirm(); S.onConfirm = null; break;
      case "del":
        if (!confirm("¿Borrar esto? No se puede deshacer.")) return;
        var ed = S.editing, cfg = T[ed.name], k = cfg.pk || "id";
        db.from(cfg.table).delete().eq(k, ed.row[k]).then(function (r) { if (r.error) return toast("No se pudo borrar: " + r.error.message); closeForm(); toast("Borrado"); load(ed.name).then(render); });
        break;
      case "sendAviso":
        var pr = v.split("|"), txt = $("#avisoTxt").value.trim(); if (!txt) return;
        db.from("avisos").insert({ texto: txt, tipo: "horario", app: pr[0], hasta: new Date(pr[1] + "T23:59:00-03:00").toISOString(), autor: S.user.email }).then(function (r) { if (r.error) return toast(r.error.message); closeForm(); toast("Aviso enviado a todos"); });
        break;
      case "copyLink": case "waLink": case "verComo":
        e.stopPropagation();
        var g = (S.rows.grupos || []).filter(function (x) { return x.id === v; })[0]; if (!g) return;
        var link = grupoLink(g);
        if (a === "copyLink") { (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(function () { toast("Link copiado"); }, function () { prompt("Copiá este link:", link); }); }
        else if (a === "waLink") { var msg = g.pais === "br"
          ? "Olá! Este é o portal da Convenção 2026 para vocês: " + link + "\n\nSe o portal pedir, o seu número para desbloquear o aplicativo é " + g.codigo + "."
          : "¡Hola! Este es el portal de la Convención 2026 para ustedes: " + link + "\n\nSi el portal te lo pide, tu número para desbloquear la aplicación es " + g.codigo + "."; window.open("https://wa.me/" + digits(g.whatsapp) + "?text=" + encodeURIComponent(msg), "_blank"); }
        else window.open(link, "_blank");
        break;
      case "verIglesia": e.stopPropagation(); window.open(ROOT + "nacional/?ig=" + encodeURIComponent(v), "_blank"); break;
      case "pickCulto": S.culto = v; S.rows.orden = null; render(); loadOrden().then(render);
        if (el.classList.contains("tr")) setTimeout(function () { var fm = $("form[data-culto]"); if (fm) fm.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
        break;
      case "pickCultoP": S.culto = v; loadOrden().then(render); break;
      case "newOC": openOC(null); break;
      case "printOC":
        sheet('<h2>Imprimir orden de culto</h2><p class="lead">Se abre una tabla prolija para imprimir o guardar como PDF (en la ventana de imprimir elegí «Guardar como PDF»).</p><div style="display:grid;gap:10px"><button class="btn orange" data-a="printUno">' + I.print + " Solo este culto</button><button class=\"btn\" data-a=\"printTodos\">" + I.print + ' Todos los cultos</button></div><div class="acts"><span></span><button type="button" class="btn" data-a="close">Cancelar</button></div>');
        break;
      case "printUno": closeForm(); printOC(false); break;
      case "printTodos": closeForm(); printOC(true); break;
      case "tagsOC": loadEtiq().then(openTags); break;
      case "ocTagF": var tf = ocFiltro().tags, ti = tf.indexOf(v); if (ti >= 0) tf.splice(ti, 1); else tf.push(v); render(); break;
      case "ocClear": S.ocF = { q: "", tags: [], sort: "orden" }; render(); break;
      case "ocTagT": var tt = S.ocTags || [], tk = tt.indexOf(v); if (tk >= 0) tt.splice(tk, 1); else tt.push(v); $("#ocTagsPick").innerHTML = tagsPick(); break;
      case "ocTagNew": var ni = $("#ocNewTag"); crearEtiq(ni.value).then(function (n) { if (!n) return; S.ocTags.push(n.id); ni.value = ""; $("#ocTagsPick").innerHTML = tagsPick(); }); break;
      case "tagAdd": var na = $("#tagNuevo"); crearEtiq(na.value).then(function (n) { if (!n) return; na.value = ""; $("#tagsBox").innerHTML = tagsBoxHTML(); render(); }); break;
      case "tagColor":
        var pc = v.split("|"), te = etiq().filter(function (x) { return x.id === pc[0]; })[0]; if (!te) return;
        te.color = pc[1]; $("#tagsBox").innerHTML = tagsBoxHTML(); render();
        db.from("oc_etiquetas").update({ color: pc[1] }).eq("id", pc[0]).then(function (r) { if (r.error) toast(r.error.message); });
        break;
      case "tagDel":
        if (!confirm("¿Borrar esta etiqueta? Los momentos no se borran, solo dejan de mostrarla.")) return;
        db.from("oc_etiquetas").delete().eq("id", v).then(function (r) { if (r.error) return toast(r.error.message); ocFiltro().tags = ocFiltro().tags.filter(function (x) { return x !== v; }); loadEtiq().then(function () { $("#tagsBox").innerHTML = tagsBoxHTML(); render(); }); });
        break;
      case "editOC": if (e.target.closest("button, input, label, [data-grip]")) return; openOC((S.rows.orden || []).filter(function (x) { return x.id === v; })[0]); break;
      case "delOC": if (!confirm("¿Borrar este momento?")) return; db.from("orden_culto").delete().eq("id", v).then(function () { closeForm(); avisarCambio(); loadOrden().then(render); }); break;
      case "doneOC":
        e.stopPropagation();
        var it = (S.rows.orden || []).filter(function (x) { return x.id === v; })[0]; if (!it) return;
        it.hecho = !it.hecho; render(); db.from("orden_culto").update({ hecho: it.hecho }).eq("id", v).then(function () { avisarCambio(); }); break;
      case "upOC": e.stopPropagation(); moveOC(v, -1); break;
      case "downOC": e.stopPropagation(); moveOC(v, 1); break;
      case "pulpito": openPulpito(); break;
      case "ppJump": irAlActual(); break;
      case "closePulpito": closePulpito(); break;
      case "iniciar": setInicio(new Date()); break;
      case "reiniciar": if (confirm("¿Volver a la pantalla de bienvenida y reiniciar el cronómetro?")) setInicio(null); break;
      case "newPerdido": openPerdido(); break;
      case "campoNew": openCampo(); break;
      case "campoDel":
        e.preventDefault();
        if (!confirm("¿Quitar este dato de la lista? Los números que ya se cargaron no se borran de la base.")) return;
        db.from("registro_campos").delete().eq("id", v).then(function (r) { if (r.error) return toast(r.error.message); loadCampos().then(render); });
        break;
      case "perdidoOk": db.from("avisos").update({ activo: false }).eq("id", v).then(function () { toast("Listo, ya no aparece en las apps"); go(S.view); }); break;
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (S.pulpito) closePulpito(); else closeForm(); }
    if ((e.key === "Enter" || e.key === " ") && e.target.getAttribute && e.target.getAttribute("role") === "button" && e.target.getAttribute("data-a")) { e.preventDefault(); e.target.click(); }
  });
  document.addEventListener("submit", function (e) {
    var f = e.target; e.preventDefault();
    if (f.id === "secForm") {
      sb.rpc("sec_entrar", { p_codigo: f.codigo.value.trim() }).then(function (r) {
        var d = r.data;
        if (d && d.token) { try { localStorage.setItem("sec_token", d.token); } catch (e) {} S.msg = ""; secEntrar(); return; }
        S.msgBad = true;
        S.msg = r.error ? "No hay conexión. Probá de nuevo." : d && d.bloqueado ? "Probaste muchas veces. Esperá " + d.bloqueado + " minutos y volvé a intentar." : "Ese código no es. Probá de nuevo.";
        render();
      });
      return;
    }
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
      var ups = (S.rows.ajustes || []).filter(function (r) { return f.elements[r.clave] && f.elements[r.clave].value !== r.valor; }).map(function (r) { return db.from("ajustes").update({ valor: f.elements[r.clave].value.trim() }).eq("clave", r.clave); });
      Promise.all(ups).then(function () { toast(ups.length ? "Ajustes guardados" : "No hubo cambios"); go("ajustes"); });
    } else if (f.id === "ocForm") {
      var org = S.editingOC || {}, ed = function (n) { return f.querySelector('.rte-in[data-name="' + n + '"]'); };
      var mv = f.minutos.value.trim(), mn = mv === "" ? null : Math.max(0, Math.round(Number(mv.replace(",", "."))));
      var d = { titulo: f.titulo.value.trim(), responsable: leerEditor(ed("responsable"), org.responsable), detalle: leerEditor(ed("detalle"), org.detalle), minutos: isNaN(mn) ? null : mn, etiquetas: (S.ocTags || []).slice() };
      if (S.editingOC) { // solo se manda lo que cambió: no se pisa lo que otra persona esté editando
        Object.keys(d).forEach(function (k) { var a = org[k], b = d[k]; if (k === "etiquetas" ? JSON.stringify(a || []) === JSON.stringify(b) : String(a == null ? "" : a) === String(b == null ? "" : b)) delete d[k]; });
        if (!Object.keys(d).length) { closeForm(); return; }
      }
      var q = S.editingOC ? db.from("orden_culto").update(d).eq("id", S.editingOC.id) : db.from("orden_culto").insert(Object.assign(d, { culto: S.culto, orden: (S.rows.orden || []).length }));
      q.then(function (r) { if (r.error) return toast(r.error.message); closeForm(); avisarCambio(); loadOrden().then(render); });
    } else if (f.dataset.culto) {
      var n = function (k) { var x = f.elements[k].value.trim(); return x === "" ? null : Number(x.replace(",", ".")); };
      var prev = (S.rows.registro || []).filter(function (x) { return x.culto === f.dataset.culto; })[0] || {}, ex = Object.assign({}, prev.extras || {});
      (S.rows.campos || []).forEach(function (cp) { var el = f.elements["x_" + cp.id]; if (el) ex[cp.id] = n("x_" + cp.id); });
      var tot = n("asistencia"); if (tot == null && (n("adultos") != null || n("ninos") != null)) tot = (n("adultos") || 0) + (n("ninos") || 0); // si no ponen el total, se suma solo
      db.from("registro_culto").upsert({ culto: f.dataset.culto, adultos: n("adultos"), ninos: n("ninos"), asistencia: tot, ofrenda: n("ofrenda"), llenos: n("llenos"), arrepentidos: n("arrepentidos"), reconciliados: n("reconciliados"), extras: ex, notas: f.elements.notas.value.trim() }, { onConflict: "culto" })
        .then(function (r) { if (r.error) return toast(r.error.message); toast("Datos del culto guardados"); go("registro"); });
    } else if (f.id === "campoForm") {
      var nom = f.nombre.value.trim(); if (!nom) return;
      db.from("registro_campos").insert({ nombre: nom, decimales: f.decimales.checked, orden: (S.rows.campos || []).length + 1 }).then(function (r) { if (r.error) return toast(r.error.message); closeForm(); toast("Dato agregado"); loadCampos().then(render); });
    } else if (f.id === "perdForm") {
      var dp = { texto: f.texto.value.trim(), tipo: f.tipo.value, app: "ambas", autor: S.user.email };
      confirmarAviso(dp.texto, "ambas", function () { db.from("avisos").insert(dp).then(function (r) { if (r.error) return toast(r.error.message); closeForm(); toast("Publicado en las apps"); go("perdidos"); }); });
    } else if (f.id === "avisoSecForm") {
      var da = { texto: f.texto.value.trim(), app: f.app.value, tipo: f.tipo.value, autor: S.user.email };
      if (!da.texto) return;
      confirmarAviso(da.texto, da.app, function () { db.from("avisos").insert(da).then(function (r) { if (r.error) return toast(r.error.message); toast("Aviso publicado"); go("avisosSec"); }); });
    }
  });

  /* ---------------- Sesión ---------------- */
  function afterAuth(session) {
    S.user = session ? session.user : null; S.msg = "";
    if (!S.user) { render(); return; }
    db.from("staff").select("rol,nombre").eq("email", S.user.email.toLowerCase()).maybeSingle().then(function (r) {
      S.rol = r.data ? r.data.rol : null; S.nombre = r.data ? r.data.nombre : "";
      S.view = "home"; render();
    });
  }
  if (SEC) { if (secToken()) secEntrar(); }
  else sb.auth.getSession().then(function (r) { afterAuth(r.data.session); });
  render();
})();
