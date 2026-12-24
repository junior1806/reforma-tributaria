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

## Passo a passo para ligar (Vanderlei)

1. **Anthropic** — em https://platform.claude.com, crie a conta, compre créditos (a partir de US$ 5) e,
   em *Settings → Limits*, defina o limite mensal de gasto (sugestão: US$ 10). Em *API keys*, crie uma chave.
   Não cole a chave em chat nenhum.
2. **Cloudflare** — crie a conta gratuita em https://dash.cloudflare.com.
3. **Turnstile** — no painel da Cloudflare, *Turnstile → Add widget*: nome "Tire sua dúvida",
   domínios `solutionsnowit.com` e `junior1806.github.io`, modo **Invisible**. Guarde a *Site key* (pública) e a *Secret key*.
4. **Worker** — no computador, nesta pasta: `npm install`, `npx wrangler login`, depois
   `npx wrangler secret put ANTHROPIC_API_KEY` (cole a chave da Anthropic) e
   `npx wrangler secret put TURNSTILE_SECRET` (cole a Secret key do Turnstile).
   Para a fila: `npx wrangler kv namespace create FILA` (cole o id no `wrangler.toml`, no lugar de
   `PREENCHER_COM_O_ID_DO_KV`) e `npx wrangler secret put FILA_TOKEN` (uma senha longa, só para ler a fila). Por fim, `npx wrangler deploy`.
   O comando mostra o endereço do Worker (algo como `https://reforma-tributaria-duvidas.<conta>.workers.dev`).
5. **Me passe** o endereço do Worker e a *Site key* do Turnstile (os dois são públicos). Eu ligo no site:
   preencho `IA_URL` e `IA_SITEKEY` no `index.html` e libero `challenges.cloudflare.com` e o endereço do Worker na CSP.

## Testes

`npm install && npm test` roda os testes com a IA e a rede simuladas (não gasta nada).
