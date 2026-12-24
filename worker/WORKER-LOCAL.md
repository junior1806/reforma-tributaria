# Contrato do worker do notebook (fila de dúvidas sem resposta)

O worker do notebook **não responde visitantes**. Uma vez por dia ele trabalha nas perguntas que a busca
do site não achou, monta um rascunho e o manda pela Ponte Bub para o Claude conferir e publicar no guia.
Depois de publicada, a pergunta passa a ser respondida pela busca do próprio site, sem chamar a API.

## 1. Ler a fila (1 vez por dia, de madrugada)

```
GET https://<worker>.workers.dev/pendentes
Authorization: Bearer <FILA_TOKEN>
```

Resposta (até 50 itens, os mais repetidos primeiro):

```json
{ "total": 2, "itens": [ {
  "id": "3fa1c0d2e4b5a6978812ab34",
  "pergunta": "como funciona o drawback",
  "tipo": "oficial",              // o que a API respondeu na hora: guia | oficial | nao_encontrado
  "resposta": "Segundo a Receita…",
  "secao": "", "perfil": "",
  "fontes": [{ "titulo": "Receita Federal", "url": "https://www.gov.br/..." }],
  "motivo": "o guia não responde", // ou "o guia responde, faltou palavra-chave na busca"
  "vezes": 3, "primeira": "2027-01-05T13:02:11Z", "ultima": "2027-01-06T09:40:00Z",
  "status": "pendente"
} ] }
```

`FILA_TOKEN` fica só no notebook e no Cloudflare (segredo do Worker). Nunca vai para chat, ponte ou repositório.

## 2. Trabalhar cada item

- **motivo "faltou palavra-chave"**: o guia já responde. Proponha as palavras que a busca deveria reconhecer
  e a seção (`secao`) ou perfil (`perfil`) de destino. Não precisa pesquisar na internet.
- **motivo "o guia não responde"**: pesquise **só** em `gov.br`, `senado.leg.br`, `camara.leg.br` e `stf.jus.br`
  (inclui Planalto, DOU, Receita, CGIBS). Abra a página, não confie só no trecho da busca. Monte um texto curto
  em linguagem simples, dizendo se é lei em vigor, proposta em tramitação ou projeção. Sem fonte oficial: diga
  "não localizado em fonte oficial" e não invente número, alíquota ou prazo.
- Perguntas fora do tema (impostos/reforma) ou com dado pessoal: marque como `descartada` (passo 4) sem enviar.

## 3. Mandar pela ponte, um item por pergunta

`enviar_item` com:

- `remetente`: `claude` (o worker é do Duet), `destinatario`: `claude`, `tipo`: `validacao`
- `titulo`: `[Site Reforma] Dúvida sem resposta: <pergunta, até 120 caracteres>`
- `conteudo`: id da fila, pergunta, vezes, motivo, seção ou perfil de destino, texto proposto, situação
  (fato oficial / proposta / projeção), palavras-chave para a busca e a resposta que a API deu na hora.
- `fontes`: links oficiais abertos.

Em seguida marque o item como enviado:

```
POST https://<worker>.workers.dev/pendentes/<id>/status
Authorization: Bearer <FILA_TOKEN>
{ "status": "enviada", "nota": "ponte item 123" }
```

## 4. Fechar o ciclo

O Claude confere a fonte, publica no guia (texto + palavras-chave da busca), registra no log e responde o item na
ponte com o veredito. O worker lê as respostas (`ler_respostas`) e marca na fila:

- veredito `confirmado` ou `parcialmente_confirmado` com publicação → `"status": "publicada"`
- `divergente` ou `nao_verificavel` → `"status": "descartada"`

Itens somem da fila sozinhos 60 dias depois da última pergunta.
