import { createClient } from "npm:@supabase/supabase-js@2";
import * as C from "./core.min.js";
const URL_ = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(URL_, SRK, { auth: { persistSession: false } });
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...CORS, "Content-Type": "application/json" } });
const err = (m: string, st = 400) => out({ error: m }, st);
const ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const mkCode = () => { const a = new Uint32Array(5); crypto.getRandomValues(a); return [...a].map(v => ABC[v % ABC.length]).join(""); };
const cleanName = (s: unknown) => String(s ?? "").replace(/[<>&"'`]/g, "").trim().slice(0, 18);

async function withTable(code: string, fn: (T: any) => string | Promise<string>) {
  for (let i = 0; i < 5; i++) {
    const { data: row } = await db.from("ptables").select("ver").eq("code", code).maybeSingle();
    if (!row) return { error: "Стол не найден" };
    const { data: pr } = await db.from("ptables_priv").select("full_state").eq("code", code).maybeSingle();
    if (!pr) return { error: "Стол не найден" };
    const T = C.tLoad(pr.full_state), hn0 = T.hn;
    const r = await fn(T);
    if (r !== "ok") return { error: r, pub: C.tPub(T), noop: true };
    if (T.hn !== hn0 || (T.holes && T.status === "play")) {
      const rows = Object.entries(T.holes || {}).map(([uid, cards]) => ({ code, uid, hn: T.hn, cards }));
      if (rows.length && T.hn !== hn0) await db.from("pholes").upsert(rows);
    }
    const full = C.tSave(T), pub = C.tPub(T), members = T.seats.filter((p: any) => p.uid).map((p: any) => p.uid);
    const { data: ok, error } = await db.rpc("ptable_save", { p_code: code, p_ver: row.ver, p_full: full, p_pub: pub, p_status: T.status, p_members: members });
    if (error) return { error: "Ошибка сервера" };
    if (ok) return { pub };
  }
  return { error: "Стол занят, попробуй ещё раз" };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  let b: any = {};
  try { b = await req.json(); } catch { return err("bad json"); }
  const a = b.a;
  if (a === "signup") {
    const email = String(b.email || "").trim().toLowerCase(), pw = String(b.password || ""), name = cleanName(b.name);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return err("Проверь почту");
    if (pw.length < 6) return err("Пароль — минимум 6 символов");
    if (name.length < 2) return err("Имя — минимум 2 буквы");
    const { data, error } = await db.auth.admin.createUser({ email, password: pw, email_confirm: true, user_metadata: { name } });
    if (error) return err(/already|exists|registered/i.test(error.message) ? "Такая почта уже зарегистрирована — войди" : "Не получилось зарегистрироваться");
    await db.from("profiles").upsert({ uid: data.user.id, name });
    return out({ ok: true });
  }
  const tok = (req.headers.get("Authorization") || "").replace("Bearer ", "");
  const { data: ud } = await db.auth.getUser(tok);
  const user = ud?.user;
  if (!user) return err("Нужно войти", 401);
  const uid = user.id;
  const { data: prof } = await db.from("profiles").select("name").eq("uid", uid).maybeSingle();
  let name = prof?.name || cleanName(user.user_metadata?.name) || "Игрок";
  if (!prof) await db.from("profiles").upsert({ uid, name });
  const now = Date.now();
  if (a === "name") { const n = cleanName(b.name); if (n.length < 2) return err("Имя — минимум 2 буквы"); await db.from("profiles").upsert({ uid, name: n }); return out({ ok: true, name: n }); }
  if (a === "me") return out({ uid, name });
  if (a === "create") {
    for (let i = 0; i < 5; i++) {
      const code = mkCode(), T = C.tNew(code, uid, name, b.cfg || {});
      const { error } = await db.from("ptables").insert({ code, host: uid, status: "lobby", members: [uid], pub: C.tPub(T) });
      if (error) continue;
      await db.from("ptables_priv").insert({ code, full_state: C.tSave(T) });
      return out({ pub: C.tPub(T) });
    }
    return err("Не получилось создать стол");
  }
  const code = String(b.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  if (!code) return err("Нужен код стола");
  let r;
  switch (a) {
    case "get": { const { data } = await db.from("ptables").select("pub").eq("code", code).maybeSingle(); return data ? out({ pub: data.pub }) : err("Стол не найден", 404); }
    case "join": r = await withTable(code, T => C.tJoin(T, uid, name)); break;
    case "addbot": r = await withTable(code, T => T.host !== uid ? "Только хозяин стола" : C.tAddBot(T)); break;
    case "remove": r = await withTable(code, T => T.host !== uid ? "Только хозяин стола" : C.tRemove(T, +b.id)); break;
    case "start": r = await withTable(code, T => T.host !== uid ? "Только хозяин стола" : C.tStart(T, now)); break;
    case "leave": r = await withTable(code, T => { const x = C.tLeave(T, uid); if (x === "host") { T.status = "closed"; return "ok"; } return x; }); break;
    case "act": r = await withTable(code, T => C.tAct(T, uid, String(b.type), +b.to || 0, now)); break;
    case "tick": r = await withTable(code, T => C.tTick(T, now)); if (r.noop) return out({ pub: r.pub }); break;
    default: return err("unknown");
  }
  if (r.error) return out({ error: r.error, pub: r.pub }, 200);
  return out(r);
});
