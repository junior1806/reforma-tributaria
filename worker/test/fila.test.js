import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tratar, normalizar, chaveDe, _limparCache } from "../src/index.js";

const HTML = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
function kvFalso() {
  const m = new Map();
  return { m, async get(k, t) { const v = m.get(k); return v ? (t === "json" ? JSON.parse(v.v) : v.v) : null; },
    async put(k, v, o) { m.set(k, { v, metadata: o?.metadata }); },
    async list({ prefix }) { return { keys: [...m].filter(([k]) => k.startsWith(prefix)).map(([name, x]) => ({ name, metadata: x.metadata })) }; } };
}
const f = async (url) => String(url).includes("turnstile") ? new Response('{"success":true}') : new Response(HTML);
function env(kv) { return { SITE_URL: "https://s/", ORIGENS: "https://solutionsnowit.com", TURNSTILE_SECRET: "s", FILA: kv, FILA_TOKEN: "segredo-longo-123" }; }
function cliente(input) { const c = { n: 0, messages: { create: async () => { c.n++; return { stop_reason: "tool_use", usage: {},
  content: [{ type: "tool_use", name: "responder", id: "t", input }] }; } } }; return c; }
const pedir = (q) => new Request("https://w/pergunta", { method: "POST", headers: { origin: "https://solutionsnowit.com" }, body: JSON.stringify({ pergunta: q, token: "t" }) });
const adm = (path, init = {}, token = "segredo-longo-123") => new Request("https://w" + path, { ...init, headers: { authorization: "Bearer " + token } });

test("normaliza acentos, caixa e pontuação", async () => {
  assert.equal(normalizar("  Como FUNCIONA o drawback?? "), "como funciona o drawback");
  assert.equal(await chaveDe("Drawback?"), await chaveDe("drawback"));
});

test("pergunta vai para a fila e a repetida sai do cache, sem nova chamada", async () => {
  _limparCache();
  const kv = kvFalso(), c = cliente({ tipo: "oficial", resposta: "Segundo a Receita…", secao: "", perfil: "", fontes: [{ titulo: "RFB", url: "https://www.gov.br/x" }] });
  const r1 = await (await tratar(pedir("Como funciona o drawback?"), env(kv), { fetch: f, cliente: c })).json();
  const r2 = await (await tratar(pedir("como funciona o DRAWBACK"), env(kv), { fetch: f, cliente: c })).json();
  assert.equal(c.n, 1); assert.deepEqual(r1, r2);
  const item = [...kv.m.values()][0];
  assert.equal(JSON.parse(item.v).vezes, 2); assert.equal(item.metadata.status, "pendente");
});

test("fila exige senha; worker do notebook lê pendentes e marca como enviada", async () => {
  _limparCache();
  const kv = kvFalso();
  await tratar(pedir("zzz pergunta sem resposta"), env(kv), { fetch: f, cliente: cliente({ tipo: "nao_encontrado", resposta: "", secao: "", perfil: "", fontes: [] }) });
  assert.equal((await tratar(adm("/pendentes", {}, "errado-errado-errad"), env(kv))).status, 401);
  const lista = await (await tratar(adm("/pendentes"), env(kv))).json();
  assert.equal(lista.total, 1);
  const it = lista.itens[0];
  assert.equal(it.pergunta, "zzz pergunta sem resposta"); assert.equal(it.motivo, "o guia não responde");
  const r = await tratar(adm(`/pendentes/${it.id}/status`, { method: "POST", body: JSON.stringify({ status: "enviada", nota: "ponte item 12" }) }), env(kv));
  assert.equal(r.status, 200);
  assert.equal((await (await tratar(adm("/pendentes"), env(kv))).json()).total, 0);
  assert.equal((await tratar(adm(`/pendentes/${it.id}/status`, { method: "POST", body: JSON.stringify({ status: "apagar" }) }), env(kv))).status, 400);
});

test("pergunta sem resposta não é servida do cache: chama a IA de novo", async () => {
  _limparCache();
  const kv = kvFalso(), c = cliente({ tipo: "nao_encontrado", resposta: "", secao: "", perfil: "", fontes: [] });
  await tratar(pedir("abc def ghi"), env(kv), { fetch: f, cliente: c });
  await tratar(pedir("abc def ghi"), env(kv), { fetch: f, cliente: c });
  assert.equal(c.n, 2);
});

test("primeira vez avisa a ponte uma única vez; repetição não gera outro item", async () => {
  _limparCache();
  const kv = kvFalso(), avisos = [];
  const ff = async (url, init) => {
    if (String(url).endsWith("/site/duvida")) { avisos.push({ auth: init.headers.authorization, corpo: JSON.parse(init.body) }); return new Response('{"item_id":42}'); }
    return f(url, init);
  };
  const e = { ...env(kv), PONTE_URL: "https://ponte.exemplo/base/", PONTE_TOKEN: "tok-site" };
  const c = cliente({ tipo: "nao_encontrado", resposta: "", secao: "", perfil: "", fontes: [] });
  await tratar(pedir("pergunta inédita xyz"), e, { fetch: ff, cliente: c });
  await tratar(pedir("Pergunta inédita XYZ?"), e, { fetch: ff, cliente: c });
  assert.equal(avisos.length, 1);
  assert.equal(avisos[0].auth, "Bearer tok-site");
  assert.match(avisos[0].corpo.titulo, /^\[Site Reforma\] Dúvida sem resposta: pergunta inédita xyz/);
  assert.equal(JSON.parse([...kv.m.values()][0].v).ponte, 42);
});

test("ponte fora do ar não atrapalha a resposta ao visitante", async () => {
  _limparCache();
  const kv = kvFalso();
  const ff = async (url, init) => String(url).endsWith("/site/duvida") ? new Response("x", { status: 502 }) : f(url, init);
  const e = { ...env(kv), PONTE_URL: "https://ponte.exemplo/base", PONTE_TOKEN: "tok-site" };
  const r = await tratar(pedir("outra pergunta qualquer"), e, { fetch: ff, cliente: cliente({ tipo: "guia", resposta: "Veja o cronograma.", secao: "cronograma", perfil: "", fontes: [] }) });
  assert.equal(r.status, 200);
  assert.equal(JSON.parse([...kv.m.values()][0].v).ponte, null); // tenta de novo na próxima vez
});
