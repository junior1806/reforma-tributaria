# Instruções para o Claude (e qualquer agente) — Site Reforma Tributária

Você vai editar o site público **Reforma Tributária** (https://junior1806.github.io/reforma-tributaria/), do Vanderlei. Este site é mantido por mais de um agente (Muse/Bub e você, Claude). Para ninguém sobrescrever o trabalho do outro nem publicar informação errada, siga este protocolo **sempre**, nesta ordem.

## 0. O log de alterações fica em repositório privado

O log oficial de alterações (**CHANGELOG.md**) fica no repositório privado **`junior1806/reforma-tributaria-log`** (decisão do Vanderlei em 16/12/2026). As instruções completas de edição também estão lá, no arquivo `CLAUDE.md` daquele repositório. Se você não tiver acesso ao repositório privado, peça ao Vanderlei — não edite o site sem ler o log.

## 1. Antes de mexer em qualquer coisa

1. Leia o **`CHANGELOG.md`** do repositório privado `junior1806/reforma-tributaria-log` inteiro (ou, no mínimo, todas as entradas dos últimos 30 dias). Ele diz o que já foi feito, por quem, com qual fonte, e o que está pendente.
2. Confira o **commit mais recente** da branch `main` deste repositório e compare com a última entrada do log. Se houver commit sem entrada correspondente, trate o conteúdo desse commit como a verdade atual e registre a divergência no log antes de continuar.
3. Trabalhe sobre a versão atual do `index.html` deste repositório (não sobre cópia antiga).
4. Se a sua alteração tocar um tema listado como **pendência** no log, leia a pendência: ela indica o que ainda não foi confirmado em fonte oficial.

## 2. Regras de conteúdo (inegociáveis)

- **Fonte primária primeiro.** Toda afirmação, número, data ou prazo novo precisa de fonte oficial (DOU, Receita Federal, CGIBS, Senado, Câmara, STF, TCU, Planalto, IBGE, Banco Central). Imprensa confiável só quando a fonte oficial não publicar o detalhe — e, nesse caso, marque como pendente de confirmação em vez de publicar como fato.
- **Separe:** fato oficial confirmado × proposta em tramitação × projeção/estimativa × opinião. Nunca apresente proposta como lei vigente.
- **Nenhum nome** de participante de podcast, reel, vídeo ou rede social aparece no site. Cite instituições e normas, não pessoas da mídia.
- **Tom direto.** Nunca rotule o conteúdo como "para leigos".
- **Parâmetros centrais** (só mudar com norma nova publicada): CBS referência 2027 = 10,5%; CBS efetiva 2027 = 10,4%; redutor de compras públicas = 39,7% (Resolução do Senado 61/2026).
- **CIDE-Digital** (PL 6.155/2026) é pacote fiscal separado, **não** faz parte da reforma do consumo e nunca altera alíquotas de CBS/IBS. Fica sempre em bloco próprio.
- O site é informação geral, **não orientação fiscal definitiva**; mantenha o aviso de confirmar casos concretos com contador.
- **Não remova nem reescreva conteúdo validado** sem registrar no log o motivo e a fonte da correção.
- Estrutura atual: página única `index.html` com Meu caso (51 perfis por profissão, com busca por sinônimos — não duplique sinônimo entre perfis), Resumo, Cronograma, Para você, Seletivo, Por dentro, Validação, Empresas, Risco operacional, Ajuste, CIDE-Digital, Omitidas, Em aberto, Glossário e Fontes. Preserve a estrutura e o visual salvo pedido expresso do Vanderlei.

## 3. Ao alterar

1. Faça a alteração mínima necessária, no `index.html`.
2. Atualize a **data de referência** exibida no site para o dia da publicação.
3. Se adicionar fonte nova, inclua-a na seção **Fontes** com o link oficial.
4. Teste: a página abre sem erro, a busca do Meu caso continua funcionando (teste pelo menos os perfis afetados) e nenhum texto ficou quebrado.

## 4. Ao publicar

1. Faça commit na branch `main` deste repositório com mensagem clara em português, no padrão das mensagens existentes (ex.: "Atualiza perfil X com Ato Y/2026 e data DD/MM/AAAA").
2. **Imediatamente após o commit**, adicione uma entrada nova no **topo** do `CHANGELOG.md` do repositório privado `junior1806/reforma-tributaria-log`, no formato definido nele: data, título, autor (**Claude**), commit, o que mudou, fonte oficial com link, verificação e pendências.
3. Verifique o site **ao vivo** em https://junior1806.github.io/reforma-tributaria/ (o GitHub Pages pode levar 1–2 minutos para atualizar). Confira se a alteração aparece e se a data de referência mudou. Só então considere publicado — e registre a verificação no log.
4. Se algo falhar (push recusado, página não atualizou, fonte inacessível), **não afirme que publicou**. Registre a falha no log como pendência e avise o Vanderlei.

## 5. Coordenação com o outro agente

- O Muse (Bub) roda monitoramentos agendados que também atualizam este site (execução diária de Economia/Reforma e varredura semanal às segundas). Ele lê o log privado antes de editar e registra as alterações dele lá — faça o mesmo.
- Se você encontrar uma entrada do Muse posterior à sua última leitura, releia o log antes de publicar para não duplicar nem reverter o trabalho dele.
- Em caso de conflito entre o que você ia publicar e o que já está no log/site, **prevaleça a fonte oficial mais recente** e registre a correção no log.

## 6. O que nunca fazer

- Publicar número, alíquota ou prazo sem fonte oficial localizada.
- Mencionar nomes de pessoas da mídia/podcasts no site.
- Apagar entradas do `CHANGELOG.md`.
- Alterar alíquotas de CBS/IBS por causa da CIDE-Digital.
- Afirmar publicação sem ter conferido o endereço público.
