# IA de reserva do "Tire sua dúvida"

Cloudflare Worker que só é chamado quando a busca do assistente do site não acha a resposta.
Ele manda a pergunta ao Claude Haiku 5.5 junto com o texto do guia publicado (relido a cada hora).
A IA responde primeiro com o guia; se o guia não tratar do assunto, busca **só** em domínios oficiais
(`gov.br`, `senado.leg.br`, `camara.leg.br`, `stf.jus.br`). Toda resposta passa por `validar()`:
seção inexistente, perfil inexistente ou link fora desses domínios é descartado.

## Fila das perguntas sem resposta

Toda pergunta que chega à IA (a busca do site não achou) fica guardada no KV `FILA` por até 60 dias.
A mesma pergunta repetida em até 7 dias recebe a resposta guardada, sem nova chamada à API.
Na primeira vez que uma pergunta aparece, ela deve virar um item "[Site Reforma] Dúvida sem resposta" na Ponte Bub para o Claude
(pendente: a ponte ganhar um remetente próprio "site" com token). Alternativa: a rodada do Claude lê `GET /pendentes`
com `FILA_TOKEN` e marca cada item com `POST /pendentes/<id>/status`.

## Proteções

- Turnstile (anti-robô invisível) em toda pergunta.
- Limite de 5 perguntas por minuto por IP (`[[ratelimits]]` no `wrangler.toml`).
- Só aceita chamadas de `solutionsnowit.com` e `junior1806.github.io` (`ORIGENS`).
- Pergunta com até 300 caracteres; CPF, telefone e e-mail viram `[número]`/`[email]` antes de sair.
- O log do Worker registra só o tipo de resposta e o consumo de tokens, nunca a pergunta.
- Teto de gasto: definido no Console da Anthropic (Limits). Se estourar, a API recusa e o site mostra a mensagem de sempre.

## Passo a passo para ligar (Vanderlei, feito pelo painel em 27/12/2026)

1. **Anthropic** — em https://platform.claude.com, workspace próprio "site-reforma" com limite mensal de gasto
   (sugestão: US$ 10), créditos sem recarga automática e uma chave de API criada nesse workspace.
   Não cole a chave em chat nenhum.
2. **Turnstile** — no painel da Cloudflare, *Turnstile → Add widget*: nome "Tire sua dúvida",
   hostnames `solutionsnowit.com`, `www.solutionsnowit.com` e `junior1806.github.io`, modo **Non-interactive**
   (o Invisible exige citar o adendo de privacidade do Turnstile na política do site). Pre-clearance desligado.
3. **KV** — *Storage & Databases → KV → Create*, nome `FILA`; o id já está no `wrangler.toml`.
4. **Worker** — *Workers & Pages → Import a repository*: `junior1806/reforma-tributaria`, nome
   `reforma-tributaria-duvidas`, build command vazio, deploy command `npx wrangler deploy`, root directory `/worker`.
   Em *Settings → Builds*, production branch = a branch que tem a pasta `worker/`.
5. **Segredos** — no Worker, *Settings → Variables and Secrets*, tipo Secret: `ANTHROPIC_API_KEY`,
   `TURNSTILE_SECRET`, `FILA_TOKEN` (senha do painel `/painel`) e `RODADA_TOKEN` (só lê e marca a fila, para a rodada do Claude; não abre o painel). Depois `PONTE_URL` e `PONTE_TOKEN`, quando a ponte tiver o remetente "site".
6. **Ligar no site** — com o endereço `*.workers.dev` e a *Site key*, preencher `IA_URL` e `IA_SITEKEY` no `index.html`
   e liberar `challenges.cloudflare.com` e o endereço do Worker na CSP.

## Testes

`npm install && npm test` roda os testes com a IA e a rede simuladas (não gasta nada).
