# SPX-CIDADES v0.1.1 — piloto sem navegação

Consulta em lote de municípios do comprador para o reporte EH/volumosos, independente do SPX-DV. **Não abre a página de etiquetas nem muda a rota atual.**

## Instalação e teste
1. Baixe o ZIP do repositório, extraia e selecione a pasta extension em chrome://extensions (Modo do desenvolvedor > Carregar sem compactação). Se já usa o CID, remova a versão 0.1.0 ou substitua a pasta e recarregue. Não mantenha duas versões.
2. Em uma aba autenticada do SPX, clique no ícone CID. Cole inicialmente quatro BRs Forward conhecidos.
3. Clique **Pesquisar cidades**. O piloto pede confirmação explícita: só prosseguir se o uso do POST observado estiver autorizado e verificado como consulta sem efeito operacional. O CID usa a sessão normal da aba de origem; não abre AWB, não navega, não imprime.
4. Compare BR, CEP, cidade e situação. Para listas maiores, **Próximo lote** consulta até 200 BRs por vez. Falha HTTP/retcode/escopo interrompe o fluxo, sem reenvio automático ou contorno de permissões. Se a origem foi fechada, feche o CID e reabra pelo ícone em uma aba válida.
5. Copie BR + cidade; resultados de faixa CEP são preliminares e precisam de validação. BRs não retornados ficam pendentes.

## Return / GEO
O CEP de Return é do vendedor e não deve ser utilizado para cidade original do comprador. Códigos numéricos de fluxo ainda não confirmados ficam pendentes, sem classificação pelo CEP. Para resolver pendentes retornados, importe uma malha municipal oficial GeoJSON WGS84 (EPSG:4326) no diagnóstico e clique Resolver pendentes por GEO, somente se autorizado a consultar trade_info. A malha não está incluída; fonte: [IBGE](https://www.ibge.gov.br/geociencias/organizacao-do-territorio/malhas-territoriais/15774-malhas.html). Não transmitir coordenadas a terceiros. GEO protegido/ausente não recebe cidade por aproximação.

## Continuidade
Leia PROJECT_CONTEXT.md, HANDOFF.md, CHANGELOG.md e TEST_RESULTS.txt antes de editar. Versão de teste, sem validação do novo POST no navegador real. Não publicar dados de clientes, cookies ou tokens. Nenhum outro projeto ou planilha alterado.
