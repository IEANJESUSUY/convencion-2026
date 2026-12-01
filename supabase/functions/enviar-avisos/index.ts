// Manda los avisos de la convención como notificaciones (Web Push), con la app cerrada.
// La llama pg_cron cada 5 minutos con la cabecera x-cron-token.
// Avisos: los que se publican en Administración y los programados de notif.js
// (cuenta regresiva, «En 20 minutos empieza el culto», etc.), calculados igual que en el celular.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const SITE = "https://ieanjesusuy.github.io/convencion-2026/";
const OFF = 3 * 3600e3; // Uruguay = UTC-3: notif.js calcula en hora local y acá el reloj está en UTC

async function cargar(rutas: string[]) {
  const g: any = { };
  g.window = g; g.self = g;
  for (const r of rutas) {
    const code = await (await fetch(SITE + r + "?v=" + Date.now())).text();
    new Function("window", "self", code)(g, g);
  }
  return g;
}

function mapProg(rows: any[], app: string) {
  return rows.filter((r) => (!r.app || r.app === "ambas" || r.app === app) && (!r.quienes || r.quienes === "todos")).map((r) => {
    const it: any = { id: r.id, fecha: r.fecha, hora: r.hora, tipo: r.tipo, titulo: r.titulo, lugar: r.lugar || "" };
    if (r.fin) it.fin = r.fin;
    if (r.equipo) it.equipo = r.equipo;
    if (r.destino) it.destino = r.destino;
    if (r.puntos) it.puntos = String(r.puntos).split(/\r?\n/).map((s: string) => s.trim()).filter(Boolean);
    return it;
  });
}

Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: cfg } = await sb.rpc("push_cfg");
  if (!cfg || req.headers.get("x-cron-token") !== cfg.cron_token) return new Response("no", { status: 401 });
  webpush.setVapidDetails(SITE, cfg.vapid_pub, cfg.vapid_priv);
  const now = Date.now();
  const url = new URL(req.url);
  const prueba = url.searchParams.get("prueba"); // ?prueba=texto → manda un aviso de prueba a todos

  const { data: subs } = await sb.from("push_subs").select("*").lt("fallos", 5);
  const envios: { app: string; lang: string | null; n: any }[] = [];

  if (prueba) envios.push({ app: "ambas", lang: null, n: { k: "prueba-" + now, title: "Convención Nacional 2026", body: prueba, tab: "inicio" } });

  // 1) Avisos publicados en Administración
  const { data: av } = await sb.from("avisos").select("*").eq("activo", true).eq("push_enviado", false);
  for (const a of av || []) {
    if (!a.hasta || Date.parse(a.hasta) > now) envios.push({ app: a.app || "ambas", lang: null, n: { k: "a" + a.id, title: "Aviso de la convención", body: a.texto, tab: a.tipo === "horario" ? "programa" : "inicio" } });
  }
  if ((av || []).length) await sb.from("avisos").update({ push_enviado: true }).in("id", av!.map((a: any) => a.id));

  // 2) Avisos programados (los mismos que calcula el celular)
  const { data: prog, error: progErr } = await sb.from("programa").select("*");
  const { data: ya } = await sb.from("push_enviados").select("k,app,lang");
  const sent = new Set((ya || []).map((x: any) => x.app + "|" + x.lang + "|" + x.k));
  const marcar: any[] = [];
  const dbg: any[] = [];
  for (const app of ["delegaciones", "nacional"]) {
    const g = await cargar(["preparacion.js", app === "nacional" ? "nacional/data.js" : "data.js", "notif.js"]);
    const D = g.DATA;
    D.programa = mapProg(prog || [], app);
    if (app === "delegaciones") D.personas = [{ id: "_push", nombre: "Hermano" }];
    for (const lang of app === "nacional" ? ["es"] : ["es", "pt"]) {
      const all = g.CONV_NOTIF.plan(D, app === "nacional" ? "visita" : "_push", lang).map((n: any) => ({ ...n, at: n.at + OFF }));
      if (url.searchParams.get("debug")) dbg.push([app, lang, all.length, all.filter((n: any) => n.at <= now).slice(-3).map((n: any) => n.k + "@" + new Date(n.at).toISOString())]);
      const due = all
        .filter((n: any) => n.at <= now && now - n.at < n.win && !sent.has(app + "|" + lang + "|" + n.k));
      if (!due.length) continue;
      if (!(subs || []).some((s: any) => s.app === app && s.lang === lang)) continue; // sin celulares suscritos: se guarda para cuando haya
      due.forEach((n: any) => marcar.push({ k: n.k, app, lang }));
      const pick = due.reduce((a: any, b: any) => (b.at > a.at ? b : a));
      envios.push({ app, lang, n: pick });
    }
  }
  if (marcar.length && !url.searchParams.get("debug")) await sb.from("push_enviados").upsert(marcar);

  // 3) Mandar
  let ok = 0, mal = 0;
  for (const e of envios) {
    const para = (subs || []).filter((s: any) => (e.app === "ambas" || s.app === e.app) && (!e.lang || s.lang === e.lang));
    const payload = JSON.stringify({ k: e.n.k, title: e.n.title, body: e.n.body, tab: e.n.tab || "inicio" });
    await Promise.all(para.map(async (s: any) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 6 * 3600, urgency: "high" });
        ok++;
      } catch (err: any) {
        mal++;
        if (err && (err.statusCode === 404 || err.statusCode === 410)) await sb.from("push_subs").delete().eq("endpoint", s.endpoint);
        else await sb.from("push_subs").update({ fallos: (s.fallos || 0) + 1 }).eq("endpoint", s.endpoint);
      }
    }));
  }
  return new Response(JSON.stringify({ envios: envios.map((e) => [e.app, e.lang, e.n.k]), ok, mal, subs: (subs || []).length, dbg, progErr }), { headers: { "Content-Type": "application/json" } });
});
