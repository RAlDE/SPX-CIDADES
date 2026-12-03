# Histórico de versões

## 0.1.0 — 03/12/2026 — piloto, não validado no SPX
- Manifest V3, ícone CID e janela independente para qualquer página.
- Entrada em lote até 200 por consulta, preparo da aba AWB visível, confirmação manual, leitura da tabela e paginação manual, filtro por cidade/BR, cópia BR + cidade / TSV.
- Base preliminar de oito faixas municipais CEP; Forward apenas, Return não usa CEP do vendedor; importação local de malha e GEO opt-in autorizada.
- Importação opcional de response sanitizado, sem POST automático; recusa respostas sem retcode=0 e scope_denied=false. Campos desconhecidos/indisponíveis ficam pendentes.
- Testes de funções puras com dados fictícios; sem execução real do SPX, sem malha oficial no pacote.
- Repositório privado criado pelo usuário após bloqueio de criação pelo conector.
