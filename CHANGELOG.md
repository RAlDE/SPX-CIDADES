# Histórico de versões

## 0.1.7
- Preserva CEP retornado válido inclusive Return, sentido desconhecido e fora da base; não atribui cidade do comprador indevidamente.
- Coluna CEP (SPX), busca por CEP, cópia sem cabeçalho preservada. Nenhuma consulta externa ou mudança na fila.
- Evidência 0.1.6: 1536 consultados e retornados, 1501 com cidade, 35 sem cidade; 8/8 lotes.

## 0.1.6
- Ordem BR, CEP, cidade na tabela e cópia principal. Exportação sem cabeçalhos nem diagnóstico; preserva pendentes em branco. Opção BR + cidade sem cabeçalho.
- Fila e loader inalterados. Usuário confirmou funcionamento rápido da 0.1.5; volume/duração não informados.

## 0.1.5 — 03/12/2026
- Até 2.000 BRs únicos; lotes de 199 e intervalo de 300 ms após resposta (11 lotes para 2.000).
- Remove duplicados diretamente no campo ao colar/soltar, terminar edição e pesquisar; mantém itens inválidos para correção e contagem de removidos.
- Pesquisa com um clique, sem diálogos de confirmação de início/substituição. Aviso fixo sobre autorização e substituição; GEO e Limpar mantidos.
- Menos redesenhos da tabela; sem paralelismo ou retry. Loader 1.0.0, CEP/GEO, endpoint e outros projetos inalterados. Teste real pendente.

## 0.1.4 — 03/12/2026
- Pesquisa sequencial automática de até 1.500 BRs únicos, até 200 por lote, intervalo de 1,2 s, sem botão Próximo lote.
- Contadores explícitos de progresso, duplicados, não retornados e sem cidade; preserva resultados parciais e exportação.
- Parar pesquisa; interrompe por recusa/erro sem retry. Loader 1.0.0 e CEP/GEO preservados. Teste real de volume pendente.

## Loader 1.0.0 / módulo 0.1.3 — 03/12/2026
- Modelo SPX-DV: catálogo e módulo remotos, userScripts, atualização pelo GitHub ao clicar CID.
- Repo permanece privado; autorização local de leitura mínima, configuração única, revisão consistente por SHA e falha fechada.
- Painel interno preservado. Versão nova com painel existente solicita F5 sem interromper operações. Sem GitHub Desktop nem ZIP recorrente.
- Testes simulados de carregador; navegador e SPX reais pendentes.

## 0.1.2 — 03/12/2026 — painel interno
- Remove janela separada; injeta painel flutuante Shadow DOM na página SPX clicada, com arraste, minimizar e ocultar/reabrir.
- Restaura CSS ausente na árvore 0.1.1, embute HTML/CSS, confirmações internas.
- Preserva consulta e GEO; teste real ainda pendente.

## 0.1.1 — 03/12/2026 — piloto sem navegação
- Atende solicitação de não abrir a página de etiquetas: consulta explícita na aba SPX original, janela CID independente.
- Remove botões e fluxo de leitura DOM de AWB; mantém lotes de até 200 e avanço explícito, filtros e cópia.
- POST observado previamente, com confirmação de autorização/efeitos; sem impressão ou retry automático, bloqueios interrompem consulta. Teste real pendente.
- GEO comprador disponível para resultados pendentes de sentido desconhecido, sem classificar pelo CEP do vendedor. Malha oficial ainda não incluída.
- 8 verificações simuladas de consulta e sintaxe aprovadas. Nenhum outro projeto alterado.

## 0.1.0 — 03/12/2026 — piloto, não validado no SPX
- Manifest V3, ícone CID e janela independente para qualquer página.
- Entrada em lote até 200 por consulta, preparo da aba AWB visível, confirmação manual, leitura da tabela e paginação manual, filtro por cidade/BR, cópia BR + cidade / TSV.
- Base preliminar de oito faixas municipais CEP; Forward apenas, Return não usa CEP do vendedor; importação local de malha e GEO opt-in autorizada.
- Importação opcional de response sanitizado, sem POST automático; recusa respostas sem retcode=0 e scope_denied=false. Campos desconhecidos/indisponíveis ficam pendentes.
- Testes de funções puras com dados fictícios; sem execução real do SPX, sem malha oficial no pacote.
- Repositório privado criado pelo usuário após bloqueio de criação pelo conector.
