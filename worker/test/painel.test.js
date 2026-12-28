import { test } from "node:test";
import assert from "node:assert/strict";
import { tratar, _limparCache } from "../src/index.js";

function kvFalso() {
  const m = new Map();
  return { m, async get(k, t) { const v = m.get(k); return v ? (t === "json" ? JSON.parse(v.v) : v.v) : null; },
    async put(k, v, o) { m.set(k, { v, metadata: o?.metadata }); },
    async list({ prefix }) { return { list_complete: true, keys: [...m].filter(([k]) => k.startsWith(prefix)).map(([name, x]) => ({ name, metadata: x.metadata })) }; } };
}
const TOKEN = "segredo-longo-123";
const env = (kv) => ({ FILA: kv, FILA_TOKEN: TOKEN, ORIGENS: "https://solutionsnowit.com" });
const basic = (senha) => "Basic " + btoa("vanderlei:" + senha);
const ID = "a".repeat(24);
function comItem(kv, extra = {}) {
  kv.m.set("p:" + ID, { v: JSON.stringify({ id: ID, pergunta: "Tenho que pagar <b>ITCMD</b>?", tipo: "oficial", resposta: "Depende do estado.",
    fontes: [{ titulo: "Planalto", url: "https://www.planalto.gov.br/x" }], vezes: 2, status: "pendente", ultima: "2026-12-28T01:00:00Z", ...extra }), metadata: {} });
}

test("painel pede senha e recusa senha errada", async () => {
  _limparCache(); const kv = kvFalso(); comItem(kv);
  const r1 = await tratar(new Request("https://w.dev/painel"), env(kv));
  assert.equal(r1.status, 401); assert.match(r1.headers.get("www-authenticate"), /Basic/);
  const r2 = await tratar(new Request("https://w.dev/painel", { headers: { authorization: basic("errado-errado-errad") } }), env(kv));
  assert.equal(r2.status, 401);
});

test("painel mostra a pergunta escapada, contagens e resposta", async () => {
  const kv = kvFalso(); comItem(kv);
  const r = await tratar(new Request("https://w.dev/painel", { headers: { authorization: basic(TOKEN) } }), env(kv));
  assert.equal(r.status, 200); assert.equal(r.headers.get("cache-control"), "no-store");
  const h = await r.text();
  assert.ok(h.includes("Tenho que pagar &lt;b&gt;ITCMD&lt;/b&gt;?")); assert.ok(!h.includes("<b>ITCMD"));
  assert.ok(h.includes("Depende do estado.")); assert.ok(h.includes("2×"));
});

test("botão muda o status só vindo do próprio painel", async () => {
  const kv = kvFalso(); comItem(kv);
  const corpo = () => new URLSearchParams({ status: "publicada", volta: "pendente" });
  const fora = await tratar(new Request("https://w.dev/painel/" + ID, { method: "POST", body: corpo(),
    headers: { authorization: basic(TOKEN), origin: "https://mal.exemplo" } }), env(kv));
  assert.equal(fora.status, 403);
  const ok = await tratar(new Request("https://w.dev/painel/" + ID, { method: "POST", body: corpo(),
    headers: { authorization: basic(TOKEN), origin: "https://w.dev" } }), env(kv));
  assert.equal(ok.status, 303); assert.equal(ok.headers.get("location"), "/painel?status=pendente");
  assert.equal(JSON.parse(kv.m.get("p:" + ID).v).status, "publicada");
  assert.equal(kv.m.get("p:" + ID).metadata.status, "publicada");
});

test("token da rodada lê a fila mas não abre o painel", async () => {
  const kv = kvFalso(); comItem(kv); const e = { ...env(kv), RODADA_TOKEN: "rodada-token-456789" };
  const l = await tratar(new Request("https://w.dev/pendentes", { headers: { authorization: "Bearer rodada-token-456789" } }), e);
  assert.equal(l.status, 200); assert.equal((await l.json()).total, 1);
  const p = await tratar(new Request("https://w.dev/painel", { headers: { authorization: basic("rodada-token-456789") } }), e);
  assert.equal(p.status, 401);
  const sem = await tratar(new Request("https://w.dev/pendentes", { headers: { authorization: "Bearer " } }), { ...env(kv) });
  assert.equal(sem.status, 401);
});
