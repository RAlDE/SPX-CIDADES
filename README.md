# SPX-CIDADES v0.1.0 — piloto assistido

Extensão independente de Chrome/Edge para recuperar **o município do comprador** em relatórios de ocorrências EH/volumosos. Nenhum outro projeto SPX é alterado.

**Estado:** piloto, 14 testes de lógica local aprovados. Teste real no SPX pendente. Repositório privado criado pelo usuário em 03/12/2026.

## Instalação

1. Baixe o repositório (Code > Download ZIP) e extraia. Abra chrome://extensions (Edge: edge://extensions).
2. Ative Modo do desenvolvedor e Carregar sem compactação; selecione a pasta extension (contém manifest.json).
3. Fixe o ícone CID. Abra uma página SPX em uma sessão autorizada. Clique no ícone.
4. Cole inicialmente quatro BRs conhecidos e clique **Pesquisar / preparar lote**. Uma aba visível da consulta de etiquetas abrirá e tentará preencher o campo.
5. Confira os BRs na página e clique manualmente em **Confirmar**, somente se esse uso for autorizado. Não clique em Imprimir. Volte à janela CID e clique **Ler resultados visíveis**.
6. Se a tabela tiver mais de uma página, leia cada página separadamente; use **Próximo lote** somente após concluir o lote atual. Limite piloto de 200 por lote, a validar no portal.
7. Copie BR + cidade para a planilha. Resultados pendentes não recebem cidade inventada. Cidades por faixa CEP são preliminares; valide antes de usar em reporte.

O piloto ainda exige clique manual no portal: o endpoint AWB observado usa POST e não foi verificado quanto a efeitos colaterais ou autorização para automatização. Não dispara automaticamente esse POST.

## Return / GEO

Return usa exclusivamente coordenadas autorizadas do comprador, nunca CEP do vendedor. Importe uma malha oficial dos municípios em GeoJSON WGS84 (EPSG:4326, longitude/latitude) em **Geolocalização e diagnóstico**. Fonte: [Malha Municipal IBGE](https://www.ibge.gov.br/geociencias/organizacao-do-territorio/malhas-territoriais/15774-malhas.html). O IBGE distribui shapefiles; pode ser necessário converter para GeoJSON no QGIS. A malha não está incluída. A extensão reconhece códigos IBGE/nome e importa apenas os oito municípios da base. Clique em Resolver pendentes por GEO somente com autorização para consultar trade_info. Consulta sequencial, interrompida em caso de acesso negado/limite, sem transmitir coordenadas a terceiros. Se GEO estiver indisponível ou protegido, manter pendente.

## Testes e continuidade

Execute `node tests/core.test.cjs` e `node --check extension/panel.js`. Leia [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md), [HANDOFF.md](HANDOFF.md), [CHANGELOG.md](CHANGELOG.md) e [TEST_RESULTS.txt](TEST_RESULTS.txt) antes de editar. A classificação de cidades não foi testada com malhas reais ou em navegador autenticado. Não há scripts remotos, upload automático, escrita na planilha, captura de cookies ou dados de clientes persistidos. Não publique respostas reais do SPX, identificadores reais, cookies ou tokens.
