// Extrai o texto do guia publicado, seção por seção, para servir de única base à IA.

const ENTIDADES = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };

function limpar(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<(br|\/p|\/li|\/h[1-6]|\/tr|\/details|\/summary|\/article|\/div)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => ENTIDADES[m])
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

export function extrairGuia(html) {
  const secoes = [];
  const re = /<section id="([a-z0-9-]+)"[^>]*>([\s\S]*?)<\/section>/gi;
  let m;
  while ((m = re.exec(html))) {
    const id = m[1];
    if (id === "fontes") continue; // a lista de fontes é longa e não responde dúvidas
    const titulo = limpar((m[2].match(/<h2[^>]*>([\s\S]*?)<\/h2>/i) || [, id])[1]);
    secoes.push({ id, titulo, texto: limpar(m[2]) });
  }
  const perfis = [];
  const rp = /P\("([a-z0-9-]+)","([^"]+)"/g;
  while ((m = rp.exec(html))) perfis.push({ id: m[1], nome: m[2] });
  const ref = (html.match(/Referência:\s*<strong>([^<]+)<\/strong>/) || [, ""])[1];
  return { secoes, perfis, referencia: ref };
}

export function textoParaIA(guia) {
  const partes = [`GUIA "REFORMA TRIBUTÁRIA" — data de referência: ${guia.referencia || "não informada"}`];
  for (const s of guia.secoes) partes.push(`\n=== SEÇÃO #${s.id} — ${s.titulo} ===\n${s.texto}`);
  partes.push("\n=== PERFIS DO \"MEU CASO\" (busca por profissão) ===");
  for (const p of guia.perfis) partes.push(`- ${p.id}: ${p.nome}`);
  return partes.join("\n");
}
