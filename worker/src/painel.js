// Painel das perguntas que foram para a IA. Login pelo navegador (usuário qualquer, senha = FILA_TOKEN).
const STATUS = ["pendente", "enviada", "publicada", "descartada"];
const TIPOS = { guia: "Guia (faltou palavra na busca)", oficial: "Fonte oficial (fora do guia)", nao_encontrado: "Não encontrado" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const data = (iso) => { try { return new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }); } catch { return ""; } };

export function senhaDoBasic(request) {
  const h = request.headers.get("authorization") || "";
  if (!/^Basic\s+/i.test(h)) return "";
  try { const t = atob(h.replace(/^Basic\s+/i, "")); return t.slice(t.indexOf(":") + 1); } catch { return ""; }
}

const CAB = {
  "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex",
  "referrer-policy": "no-referrer", "x-content-type-options": "nosniff",
  "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
};
export const pedirLogin = () => new Response("Senha necessária", { status: 401, headers: { "www-authenticate": 'Basic realm="Painel Tire sua duvida", charset="UTF-8"', "cache-control": "no-store" } });

export async function itensDaFila(kv) {
  const itens = []; let cursor;
  do {
    const l = await kv.list({ prefix: "p:", limit: 1000, cursor });
    for (const k of l.keys) { const v = await kv.get(k.name, "json"); if (v) itens.push(v); }
    cursor = l.list_complete === false ? l.cursor : undefined;
  } while (cursor);
  return itens;
}

export function htmlPainel(itens, filtro) {
  const cont = (campo, v) => itens.filter((i) => (i[campo] || (campo === "status" ? "pendente" : "")) === v).length;
  const vis = itens.filter((i) => !filtro || (i.status || "pendente") === filtro)
    .sort((a, b) => String(b.ultima).localeCompare(String(a.ultima)));
  const card = (t, n) => `<div class="k"><b>${n}</b><span>${esc(t)}</span></div>`;
  const filtros = ["", ...STATUS].map((s) => `<a href="?${s ? "status=" + s : ""}" class="${s === (filtro || "") ? "on" : ""}">${s || "todas"} (${s ? cont("status", s) : itens.length})</a>`).join("");
  const linhas = vis.map((i) => `<article>
  <p class="q">${esc(i.pergunta)}</p>
  <p class="m"><span class="t t-${esc(i.tipo)}">${esc(TIPOS[i.tipo] || i.tipo)}</span> · ${i.vezes || 1}× · última ${esc(data(i.ultima))} · ${esc(i.status || "pendente")}${i.ponte ? " · ponte #" + esc(i.ponte) : ""}</p>
  ${i.resposta ? `<details><summary>Resposta dada</summary><p>${esc(i.resposta)}</p>${(i.fontes || []).map((f) => `<p class="f">${esc(f.titulo)}: ${esc(f.url)}</p>`).join("")}${i.secao ? `<p class="f">Seção: ${esc(i.secao)}</p>` : ""}${i.perfil ? `<p class="f">Perfil: ${esc(i.perfil)}</p>` : ""}</details>` : ""}
  ${i.nota ? `<p class="f">Nota: ${esc(i.nota)}</p>` : ""}
  <form method="post" action="/painel/${esc(i.id)}"><input type="hidden" name="volta" value="${esc(filtro || "")}">
  ${STATUS.filter((s) => s !== (i.status || "pendente")).map((s) => `<button name="status" value="${s}">${s}</button>`).join("")}</form>
</article>`).join("") || "<p>Nenhuma pergunta aqui.</p>";
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Painel · Tire sua dúvida</title>
<style>body{font:15px/1.45 system-ui,sans-serif;margin:0;padding:16px;max-width:860px;margin:auto;background:#f6f6f4;color:#1d1d1b}
h1{font-size:1.25rem}.ks{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:12px 0}
.k{background:#fff;border-radius:10px;padding:10px}.k b{display:block;font-size:1.5rem}.k span{font-size:.8rem;color:#666}
nav a{display:inline-block;margin:0 6px 6px 0;padding:5px 10px;border-radius:999px;background:#fff;color:#1d1d1b;text-decoration:none;font-size:.85rem}nav a.on{background:#1d1d1b;color:#fff}
article{background:#fff;border-radius:10px;padding:12px;margin:10px 0}.q{font-weight:600;margin:0 0 4px}.m,.f{font-size:.82rem;color:#555;margin:2px 0}
.t{font-weight:600}.t-oficial{color:#9a5b00}.t-guia{color:#1f6f3f}.t-nao_encontrado{color:#9b1c1c}
details{margin:6px 0;font-size:.9rem}button{margin:6px 6px 0 0;padding:6px 10px;border:1px solid #ccc;border-radius:8px;background:#fafafa;font-size:.85rem}</style></head><body>
<h1>Perguntas que foram para a IA</h1>
<p class="m">Só entram aqui as perguntas que a busca do site não achou. Ficam guardadas por 60 dias.</p>
<div class="ks">${card("perguntas", itens.length)}${card("pendentes", cont("status", "pendente"))}${card(TIPOS.guia, cont("tipo", "guia"))}${card(TIPOS.oficial, cont("tipo", "oficial"))}${card(TIPOS.nao_encontrado, cont("tipo", "nao_encontrado"))}${card("vezes perguntadas", itens.reduce((s, i) => s + (i.vezes || 1), 0))}</div>
<nav>${filtros}</nav>${linhas}</body></html>`;
}

export async function tratarPainel(request, env, url, autorizadoCom) {
  if (!env.FILA || !autorizadoCom(senhaDoBasic(request))) return pedirLogin();
  if (request.method === "GET" && url.pathname === "/painel") {
    const filtro = STATUS.includes(url.searchParams.get("status")) ? url.searchParams.get("status") : "";
    return new Response(htmlPainel(await itensDaFila(env.FILA), filtro), { headers: CAB });
  }
  const m = url.pathname.match(/^\/painel\/([a-f0-9]{24})$/);
  if (request.method === "POST" && m) {
    if ((request.headers.get("origin") || "") !== url.origin) return new Response("origem inválida", { status: 403 });
    const fd = await request.formData().catch(() => null);
    const status = fd && fd.get("status"); const volta = fd && STATUS.includes(fd.get("volta")) ? fd.get("volta") : "";
    if (!STATUS.includes(status)) return new Response("status inválido", { status: 400 });
    const chave = "p:" + m[1]; const v = await env.FILA.get(chave, "json");
    if (!v) return new Response("não encontrada", { status: 404 });
    v.status = status; v.alteradaEm = new Date().toISOString();
    await env.FILA.put(chave, JSON.stringify(v), { expirationTtl: 60 * 86400, metadata: { status: v.status, vezes: v.vezes, tipo: v.tipo } });
    return new Response(null, { status: 303, headers: { location: "/painel" + (volta ? "?status=" + volta : ""), "cache-control": "no-store" } });
  }
  return new Response("não encontrado", { status: 404 });
}
