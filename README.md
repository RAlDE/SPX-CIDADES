# SPX-CIDADES v0.1.2 — painel flutuante dentro do SPX

Consulta de município do comprador para reporte EH/volumosos. **Ao clicar no ícone CID, a caixa abre dentro da página SPX atual, em qualquer rota.** Sem aba AWB, janela separada, item adicional na barra de tarefas ou impressão.

## Instalar e testar
1. Baixe o ZIP do repositório, extraia e instale extension/ em chrome://extensions (Modo do desenvolvedor > Carregar sem compactação). Remova a versão anterior ou substitua os arquivos e recarregue. Não mantenha versões duplicadas.
2. Recarregue uma aba SPX autenticada. Clique no ícone CID. Arraste o cabeçalho; use − para minimizar, × para ocultar e o ícone para reabrir. Os resultados permanecem na memória da página até recarregá-la.
3. Cole quatro BRs conhecidos, clique Pesquisar cidades. Confirme no próprio painel somente se o uso for autorizado e a operação de consulta tiver sido verificada quanto a efeitos. O POST AWB observado ainda não foi validado independentemente.
4. Confira CEP e cidade. Próximo lote para avançar (até 200, limite real não comprovado). Recusa/limite interrompe sem retry automático. Classificação CEP preliminar por faixa.
5. Return: nunca usar CEP do vendedor. GEO comprador somente com autorização e malha IBGE GeoJSON WGS84 importada, não incluída. Sem coordenadas para terceiros. Copie antes de recarregar.

Leia PROJECT_CONTEXT.md, HANDOFF.md, CHANGELOG.md e TEST_RESULTS.txt antes de editar. Teste real de interface e API pendente; nenhum outro projeto alterado.


## Atualização pelo Git — procedimento preferido (03/12/2026)

O usuário informou que não quer baixar ZIP a cada versão. A extensão descompactada instalada no Chrome não se atualiza apenas porque houve um commit no GitHub. A versão 0.1.2 foi conferida em main (manifest.json com version=0.1.2); o relato de 0.1.0 na tela indica que é preciso conferir a pasta local carregada e eventuais instâncias antigas.

Procedimento: clonar o repositório privado uma única vez pelo GitHub Desktop ou Git CLI autenticado, carregar a pasta extension desse clone no Chrome, remover/desativar a instalação antiga, e, nas versões seguintes, executar Pull origin (ou git pull --ff-only no clone), recarregar a extensão em chrome://extensions e recarregar a aba SPX. Não solicitar credenciais ao usuário. Não há atualizador automático implementado nesta versão. Preservar o painel interno sem abrir novas páginas/janelas. Não alterar outros projetos.
