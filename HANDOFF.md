# HANDOFF — 03/12/2026 — SPX-CIDADES 0.1.0

Ler PROJECT_CONTEXT.md, README.md, CHANGELOG.md e código antes de alterar. O usuário quer extensão independente para encontrar a cidade original do comprador no reporte EH de volumosos, pois o ZIP Code deixou de vir no arquivo de exportação. A página AWB acessível mostrou BR/CEP/Sentido em lote; response available_list confirmado. Forward por CEP; Return por GEO do comprador. O piloto evita automatizar POST de confirmação desconhecido, lê a tabela visível após o operador confirmar a consulta; nenhum outro projeto alterado. Não publicar dados operacionais reais.

O repositório privado RAlDE/SPX-CIDADES foi criado pelo usuário após bloqueio inicial de criação pelo conector. A malha oficial IBGE não foi baixada; importação GeoJSON é suportada, teste de GEO real pendente.

## Primeiro teste operacional

1. Instalar extension/, fixar CID. Testar quatro BRs conhecidos que o operador tem permissão de consultar, inicialmente Forward. Comparar BR/CEP/cidade com a tela original e referência confiável. Não imprimir nem alterar pedidos. Se a leitura da tabela falhar, utilizar o Response sanitizado no painel de diagnóstico, descartando os dados que não sejam BR, CEP e sentido. Não enviar cookies, tokens ou endereços.
2. Testar um Return conhecido: confirmar que Sentido é identificado e CEP do vendedor não aparece como cidade do comprador. Importar malha IBGE WGS84, se autorizada, consultar GEO e comparar município real. Se o campo não vier autorizado, manter pendente.
3. Após aprovação interna da finalidade, verificar limite real (200 informado, não verificado) e paginação. Testar gradualmente. Se houver HTTP 401/403/429, interromper e respeitar a restrição. Confirmar se o POST AWB realmente é consulta e não gera efeitos/etiqueta antes de automatizá-lo. Não disparar chamadas diretas por enquanto.
4. Relatar resultados agregados e exemplos fictícios no Git; somente publicar a próxima versão após correção pontual e testes. Sempre preservar o que estiver comprovado. Marcar pendências sem chutar cidade.
