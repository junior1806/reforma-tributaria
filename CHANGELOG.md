# Registro de alterações — Site Reforma Tributária

Este arquivo é o **log oficial de alterações** do site. Ele existe para que qualquer pessoa ou agente de IA que for mexer no site saiba o que já foi feito, por quem, com base em qual fonte, e o que ainda está pendente.

**Regra de ouro:** antes de alterar qualquer coisa, leia este arquivo inteiro (ou pelo menos as entradas mais recentes) e confira o commit mais recente do repositório. Depois de alterar e publicar, **adicione uma entrada nova no topo da lista** (mais recente primeiro), seguindo o formato abaixo. Nunca apague entradas antigas; se algo foi corrigido depois, registre a correção em uma entrada nova.

## Formato de cada entrada

```
## AAAA-MM-DD — Título curto da alteração
- **Autor:** Muse (Bub) | Claude | Vanderlei
- **Commit:** <sha curto ou "pendente de publicação">
- **O que mudou:** descrição objetiva do que foi alterado (seções, perfis, números, datas).
- **Fonte oficial:** norma/órgão e link que sustentam a alteração (DOU, Receita Federal, CGIBS, Senado, STF etc.). Sem fonte oficial, escreva "sem fonte oficial — pendente de confirmação" e NÃO publique como fato.
- **Verificação:** como foi conferido (ex.: "conferido ao vivo em junior1806.github.io/reforma-tributaria em DD/MM/AAAA HH:MM").
- **Pendências:** o que ficou aberto, se houver.
```

## Regras permanentes do site (valem para qualquer editor)

1. **Nenhum nome de participante de podcast, reel ou vídeo** aparece no site. Instituições e fontes oficiais podem ser citadas (Receita Federal, CGIBS, Senado, STF, TCU etc.).
2. **Validar antes de publicar:** toda afirmação nova precisa de fonte primária/oficial. Separar fato confirmado, proposta em tramitação, projeção e opinião. Manchete ou rede social não é fato.
3. **Tom direto.** Nunca rotular o conteúdo como "para leigos".
4. **CIDE-Digital é assunto separado** da reforma do consumo; fica em bloco próprio e nunca altera alíquotas de CBS/IBS.
5. **Parâmetros centrais atuais:** CBS referência 2027 = 10,5%; CBS efetiva 2027 = 10,4%; redutor de compras públicas = 39,7% (Resolução do Senado 61/2026). Só mudar com norma nova publicada.
6. **Data de referência:** ao publicar alteração de conteúdo, atualizar a data de referência exibida no site para o dia da publicação.
7. **Depois de publicar, verificar ao vivo** o endereço público (https://junior1806.github.io/reforma-tributaria/) e registrar o resultado neste log. Não afirmar que publicou sem conferir.
8. **Conteúdo geral, não orientação fiscal definitiva:** o site mantém o aviso de confirmar casos concretos com contador.
9. **Não remover conteúdo validado** sem registrar neste log o motivo e a fonte da remoção/correção.
10. **Estrutura atual:** página única (`index.html`) com as seções Meu caso (51 perfis por profissão), Resumo, Cronograma, Para você, Seletivo, Por dentro, Validação, Empresas, Risco operacional, Ajuste, CIDE-Digital, Omitidas, Em aberto, Glossário e Fontes.

---

## 2026-12-16 — Criação deste registro e das instruções para editores
- **Autor:** Muse (Bub)
- **Commit:** pendente de publicação (este commit)
- **O que mudou:** criados `CHANGELOG.md` (este log) e `CLAUDE.md` (instruções para o Claude e qualquer agente que edite o site). Nenhuma alteração no conteúdo do site nesta entrada além do registro retroativo abaixo.
- **Fonte oficial:** não se aplica (organização do repositório).
- **Verificação:** arquivos conferidos no repositório após a publicação.
- **Pendências:** decisão do Vanderlei sobre o perfil de fornecedor do governo (B2G/Simples) no Meu caso; pasta de instruções no Mac aguardando aprovação de permissão de arquivos.

## 2026-12-16 — Perfil Condomínio atualizado com o Ato Conjunto 12/2026
- **Autor:** Muse (Bub)
- **Commit:** c84415a
- **O que mudou:** perfil "Condomínio" do Meu caso reescrito em três situações: (1) não contribuinte (taxas ≥ 80% da receita) dispensado de DPS/NFS-e; (2) contribuinte sem opção (taxas < 80%) emite NFS-e das operações com terceiros desde 01/01/2027, com a nota da taxa dispensada até 31/12/2028 e consolidação mensal depois; (3) optante pelo regime regular emite tudo desde 2027. Item 12 das mudanças omitidas alinhado. Data de referência: 16/12/2026.
- **Fonte oficial:** Ato Conjunto RFB/CGIBS nº 12/2026 (09/12/2026, DOU 14/12/2026), arts. 33–35 e 40 — PDF oficial do CGIBS: https://www.cgibs.gov.br/upload/arquivos/202612/14071000-ato-conjunto-rfb-cgibs-12-09-12-dou-958751507-0-1.pdf
- **Verificação:** conferido ao vivo em junior1806.github.io/reforma-tributaria em 16/12/2026 (dispensa até 31/12/2028 e data 16/12/2026 visíveis).
- **Pendências:** fim da dispensa da nota da taxa em 31/12/2028; novo ato conjunto pode rever a disciplina posterior.

## 2026-12-15 — Atualização para 15/12/2026: EC 143/2026, Ato Conjunto 13/2026 e calendário fiscal
- **Autor:** Muse (Bub)
- **Commit:** d071bb9
- **O que mudou:** incorporados EC 143/2026 (IPI mantido sobre produtos do Seletivo, vedação de compensação art. 195 com exceção PIS/Cofins × CBS, teto de 80% para gastos tributários), Ato Conjunto 13/2026 (metodologia IPCA mensal para limites), Portaria ANAC 20460/2026 e calendário LDO/LOA (sessão conjunta 17/12/2026). Data de referência: 15/12/2026.
- **Fonte oficial:** EC 143/2026; Ato Conjunto RFB/CGIBS 13/2026; Portaria ANAC 20460/2026 (conferidos na execução diária de monitoramento de 15/12/2026).
- **Verificação:** conferido ao vivo em 15/12/2026.
- **Pendências:** LOA 2027 (números do PLOA; teto do MEI → nano R$ 55 mil); ato conjunto das rotas regionais de aviação; ADI 8053 e ADI 8060 sem decisão.

## 2026-12-15 — Meu caso expandido para 51 perfis de profissões
- **Autor:** Muse (Bub)
- **Commit:** 50e19fc
- **O que mudou:** 25 perfis novos (cuidador de idosos, farmácia, corretor de seguros, anfitrião de temporada, investidor, cartório, bets/loterias, aposentado/pensionista etc.), totalizando 51 perfis nomeados e 642 termos de busca, sem sinônimo duplicado entre perfis. Correções de enquadramento: personal trainer na redução de 30% (art. 127); educação restrita aos 9 itens formais do Anexo II (cursos livres/idiomas na alíquota cheia); livro no perfil de imunidade; administradora de condomínio tributada normalmente.
- **Fonte oficial:** LC 214/2025 (arts. 127, 133, 139–141, 146, 172–180, 181–233, 244–250, 251, 271, 284/287 e Anexos II, III, VII, X, XIV), Decreto 12.955/2026 e fontes setoriais listadas nas Fontes do site.
- **Verificação:** conferido ao vivo em 14/12/2026 às 23:48 (buscas de teste corretas; CBS 10,5%/10,4%).
- **Pendências:** tabela por litro dos combustíveis (fontes conflitantes — não publicar valor sem ato oficial); ADI 8060 (estética/acupuntura) sem decisão.

## 2026-12-15 — Caso manicure e documento do MEI em 2027
- **Autor:** Muse (Bub)
- **Commit:** 6f3e0db
- **O que mudou:** quadro "Caso manicure: nota para cada mão?" no Meu caso (R$ 100 → R$ 110,50 destacados em 2027 antes dos créditos; nanoempreendedora dispensada de documento até 31/12/2028; MEI com documento mensal consolidado/DASN-Simei para consumidor final pessoa física sem CNPJ). Cartão do MEI atualizado com a regra do documento consolidado.
- **Fonte oficial:** LC 214/2025 (arts. 21 e 47); Resoluções CGSN 190/195/196/2026; Ato Conjunto RFB/CGIBS 6/2026.
- **Verificação:** conferido ao vivo em 14/12/2026 às 23:15.
- **Pendências:** atos de operacionalização do documento consolidado do MEI.

## 2026-12-15 — Perfil diarista e empregada doméstica
- **Autor:** Muse (Bub)
- **Commit:** 5992fda
- **O que mudou:** perfil de diarista/empregada doméstica no Meu caso, com a regra dos 2 dias por semana (LC 150/2015) e o enquadramento como nanoempreendedora/MEI conforme a renda.
- **Fonte oficial:** LC 150/2015, art. 1º; LC 214/2025, art. 21.
- **Verificação:** conferido ao vivo em 14/12/2026.
- **Pendências:** nenhuma.

## 2026-12-15 — Repaginação visual editorial
- **Autor:** Muse (Bub)
- **Commit:** 3a0437a
- **O que mudou:** novo visual editorial (hero, cartões de perguntas, linha do tempo, cartão de nota fiscal, glossário), mantendo integralmente o conteúdo validado.
- **Fonte oficial:** não se aplica (visual).
- **Verificação:** conferido ao vivo em 14/12/2026.
- **Pendências:** nenhuma.

## 2026-12-15 — Seção Meu caso criada, com casos aviação e água mineral
- **Autor:** Muse (Bub)
- **Commit:** 581ec60
- **O que mudou:** criada a seção "Meu caso" com busca por profissão (25 perfis iniciais), quadro do caso aviação (fim do PIS/Cofins zero em 31/12/2026; CBS 10,4% + IBS 0,1% em 2027; redução de 40% para aéreo regional dependente de ato conjunto; base de metade na ida-e-volta internacional, art. 12, § 8º) e caso da água mineral (fora da cesta básica e da redução de 60%; 10,5% destacados em 2027 antes dos créditos).
- **Fonte oficial:** LC 214/2025 (arts. 12, 125, 128, 284, 287); Lei 14.592/2023; MP 1.404/2026; LC 224/2025.
- **Verificação:** conferido ao vivo em 14/12/2026.
- **Pendências:** ato conjunto CGIBS/Fazenda das rotas regionais; projetos sobre água mineral na cesta básica (PLP 27/2025).

## 2026-12-15 — CBS final e risco operacional 2027
- **Autor:** Muse (Bub)
- **Commit:** 0533f4a
- **O que mudou:** CBS final incorporada (referência 10,5%, efetiva 10,4%, redutor de compras públicas 39,7%) e seção de risco operacional da virada de 01/01/2027 (NF-e/NFC-e, RAD, split payment, ADI 8053, PNCT).
- **Fonte oficial:** Resolução do Senado Federal nº 61/2026 (DOU 11/12/2026); NT 2025.002 v1.60; TCU Acórdão 3079/2026; Ato Conjunto RFB/CGIBS 9/2026 (PNCT).
- **Verificação:** conferido ao vivo em 14/12/2026.
- **Pendências:** ADI 8053 sem liminar; validações pesadas da NF-e em 22/03/2027 e 26/04/2027.

## 2026-12-09 — Publicação inicial do site
- **Autor:** Muse (Bub)
- **Commit:** 4c23cf9
- **O que mudou:** primeira publicação pública do site (validações de afirmações de podcast, 12 mudanças omitidas, cronograma, calculadora do nanoempreendedor, Imposto Seletivo 2027, LC 239/2026, dividendos, perdão do MEI).
- **Fonte oficial:** LC 214/2025; LC 239/2026; Lei 15.270/2025; MP 1.399/2026; fontes listadas nas Fontes do site.
- **Verificação:** site público confirmado em 10/12/2026.
- **Pendências:** as registradas nas entradas seguintes.
