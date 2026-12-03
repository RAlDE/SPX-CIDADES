# SPX-CIDADES v0.1.2 — painel flutuante dentro do SPX

Consulta de município do comprador para reporte EH/volumosos. **Ao clicar no ícone CID, a caixa abre dentro da página SPX atual, em qualquer rota.** Sem aba AWB, janela separada, item adicional na barra de tarefas ou impressão.

## Instalar e testar
1. Baixe o ZIP do repositório, extraia e instale extension/ em chrome://extensions (Modo do desenvolvedor > Carregar sem compactação). Remova a versão anterior ou substitua os arquivos e recarregue. Não mantenha versões duplicadas.
2. Recarregue uma aba SPX autenticada. Clique no ícone CID. Arraste o cabeçalho; use − para minimizar, × para ocultar e o ícone para reabrir. Os resultados permanecem na memória da página até recarregá-la.
3. Cole quatro BRs conhecidos, clique Pesquisar cidades. Confirme no próprio painel somente se o uso for autorizado e a operação de consulta tiver sido verificada quanto a efeitos. O POST AWB observado ainda não foi validado independentemente.
4. Confira CEP e cidade. Próximo lote para avançar (até 200, limite real não comprovado). Recusa/limite interrompe sem retry automático. Classificação CEP preliminar por faixa.
5. Return: nunca usar CEP do vendedor. GEO comprador somente com autorização e malha IBGE GeoJSON WGS84 importada, não incluída. Sem coordenadas para terceiros. Copie antes de recarregar.

Leia PROJECT_CONTEXT.md, HANDOFF.md, CHANGELOG.md e TEST_RESULTS.txt antes de editar. Teste real de interface e API pendente; nenhum outro projeto alterado.
