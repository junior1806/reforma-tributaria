import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tratar, validar, limparPergunta, dominioOficial, _limparCache } from "../src/index.js";
import { extrairGuia, textoParaIA } from "../src/guia.js";

const HTML = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const guia = extrairGuia(HTML);
const ENV = { SITE_URL: "https://solutionsnowit.com/reforma-tributaria/", ORIGENS: "https://solutionsnowit.com",
  MODELO: "claude-haiku-5-5", TURNSTILE_SECRET: "s", ANTHROPIC_API_KEY: "x" };

function fetchFalso(turnstileOk = true) {
  return async (url) => {
    if (String(url).includes("turnstile")) return new Response(JSON.stringify({ success: turnstileOk }));
    return new Response(HTML);
  };
}
function clienteFalso(input, extra = {}) {
  const chamadas = [];
  return { chamadas, messages: { create: async (p) => { chamadas.push(p);
    return { stop_reason: "tool_use", usage: { input_tokens: 10, output_tokens: 5 },
      content: [{ type: "tool_use", name: "responder", id: "t1", input }], ...extra }; } } };
}
function pedido(corpo, origem = "https://solutionsnowit.com") {
  return new Request("https://w.example/pergunta", { method: "POST", headers: { origin: origem, "content-type": "application/json" },
    body: JSON.stringify(corpo) });
}

test("extrai seções e perfis do guia publicado", () => {
  assert.ok(guia.secoes.length >= 13);
  assert.ok(guia.secoes.some((s) => s.id === "cronograma"));
  assert.ok(!guia.secoes.some((s) => s.id === "fontes"));
  assert.ok(guia.perfis.length >= 50);
  const t = textoParaIA(guia);
  assert.ok(t.length > 60000 && t.length < 200000, "tamanho " + t.length);
  assert.ok(!/<script|function\s*\(/.test(t));
});

test("limpa dados pessoais e corta a pergunta", () => {
  assert.equal(limparPergunta("meu cpf 123.456.789-00 e a@b.com"), "meu cpf [número] e [email]");
  assert.equal(limparPergunta("x".repeat(500)).length, 300);
});

test("só aceita domínios oficiais", () => {
  assert.ok(dominioOficial("https://www.gov.br/receitafederal/x"));
  assert.ok(dominioOficial("https://www12.senado.leg.br/noticias"));
  assert.ok(!dominioOficial("https://gov.br.golpe.com/x"));
  assert.ok(!dominioOficial("https://g1.globo.com/x"));
  assert.ok(!dominioOficial("javascript:alert(1)"));
});

test("validação derruba fonte não oficial e seção inventada", () => {
  assert.deepEqual(validar({ tipo: "oficial", resposta: "a", secao: "", perfil: "", fontes: [{ titulo: "b", url: "https://blog.com" }] }, guia).tipo, "nao_encontrado");
  const v = validar({ tipo: "guia", resposta: "**Sim**", secao: "inventada", perfil: "diarista", fontes: [] }, guia);
  assert.equal(v.secao, ""); assert.equal(v.perfil, "diarista"); assert.equal(v.resposta, "Sim");
  assert.equal(validar(null, guia).tipo, "nao_encontrado");
});

test("pergunta válida chega à IA com guia em cache e busca restrita", async () => {
  _limparCache();
  const c = clienteFalso({ tipo: "guia", resposta: "Está no cronograma.", secao: "cronograma", perfil: "", fontes: [] });
  const r = await tratar(pedido({ pergunta: "quando começa a valer o imposto novo?", token: "t" }), ENV, { fetch: fetchFalso(), cliente: c });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("access-control-allow-origin"), "https://solutionsnowit.com");
  const d = await r.json();
  assert.equal(d.tipo, "guia"); assert.equal(d.secao, "cronograma");
  const p = c.chamadas[0];
  assert.equal(p.model, "claude-haiku-5-5");
  assert.equal(p.system[1].cache_control.type, "ephemeral");
  const ws = p.tools.find((t) => t.name === "web_search");
  assert.deepEqual(ws.allowed_domains, ["gov.br", "senado.leg.br", "camara.leg.br", "stf.jus.br"]);
  assert.equal(ws.max_uses, 2);
});

test("recusa origem estranha, Turnstile inválido e pergunta vazia", async () => {
  const c = clienteFalso({});
  assert.equal((await tratar(pedido({ pergunta: "oi tudo bem", token: "t" }, "https://outro.com"), ENV, { fetch: fetchFalso(), cliente: c })).status, 403);
  assert.equal((await tratar(pedido({ pergunta: "oi tudo bem", token: "t" }), ENV, { fetch: fetchFalso(false), cliente: c })).status, 403);
  assert.equal((await tratar(pedido({ pergunta: " ", token: "t" }), ENV, { fetch: fetchFalso(), cliente: c })).status, 400);
  assert.equal(c.chamadas.length, 0);
});

test("limite por visitante devolve 429", async () => {
  const env = { ...ENV, LIMITE: { limit: async () => ({ success: false }) } };
  assert.equal((await tratar(pedido({ pergunta: "quando começa?", token: "t" }), env, { fetch: fetchFalso(), cliente: clienteFalso({}) })).status, 429);
});

test("erro da API vira 503 sem vazar detalhes", async () => {
  _limparCache();
  const c = { messages: { create: async () => { throw new Error("chave inválida sk-ant-xyz"); } } };
  const r = await tratar(pedido({ pergunta: "quando começa?", token: "t" }), ENV, { fetch: fetchFalso(), cliente: c });
  assert.equal(r.status, 503);
  assert.ok(!(await r.text()).includes("sk-ant"));
});

test("turno pausado pela busca é retomado", async () => {
  _limparCache();
  let n = 0;
  const c = { messages: { create: async (p) => { n++;
    if (n === 1) return { stop_reason: "pause_turn", usage: {}, content: [{ type: "text", text: "..." }] };
    assert.equal(p.messages.at(-1).role, "assistant");
    return { stop_reason: "tool_use", usage: {}, content: [{ type: "tool_use", name: "responder", id: "t", input:
      { tipo: "oficial", resposta: "Segundo a Receita, sim.", secao: "", perfil: "", fontes: [{ titulo: "Receita", url: "https://www.gov.br/receitafederal/pt-br" }] } }] }; } } };
  const d = await (await tratar(pedido({ pergunta: "pergunta difícil", token: "t" }), ENV, { fetch: fetchFalso(), cliente: c })).json();
  assert.equal(n, 2); assert.equal(d.tipo, "oficial"); assert.equal(d.fontes.length, 1);
});
