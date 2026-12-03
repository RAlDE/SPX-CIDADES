# HANDOFF — módulo 0.1.7

Ler PROJECT_CONTEXT.md primeiro. Prioridade CEP retornado pelo SPX para todos os sentidos. CEP (SPX) não significa CEP comprador em Return. Preservar cidade do comprador somente quando legitimamente resolvida; não inferir sentido numérico desconhecido. Testar os casos anteriores de Return, comparar CEP com tela autorizada e copiar três colunas sem cabeçalho. Fila 2000/199/300ms inalterada, sem novas consultas. Usuário demonstrou 1536/1536 retornados na 0.1.6. Não publicar dados reais.

## Histórico
# HANDOFF — módulo 0.1.6

Ler PROJECT_CONTEXT.md primeiro. Usuário validou velocidade e funcionamento da 0.1.5; preservar. Ajuste pontual da tabela/cópia: BR, CEP, cidade; exportação principal 3 colunas, sem cabeçalho, pendentes com vazios. Opção de 2 colunas também sem cabeçalho; diagnóstico segue na tela. Atualizar pelo GitHub, sem ZIP. Validar copiando e colando em três colunas da planilha. Não modificar consulta nem loader.

## Histórico
# HANDOFF — módulo 0.1.5

Ler PROJECT_CONTEXT.md (estado atual primeiro). Atualização remota, Loader 1.0.0 inalterado. Pesquisa direta até 2.000 BRs únicos, campo limpa duplicados, lotes 199 e intervalo de 300 ms após resposta, 11 lotes para 2.000. Testar volume gradualmente e somente com autorização: colar lista com duplicados, conferir campo, pesquisar um clique, validar 199/200/2.000, contadores, Parar pesquisa e recusa. Não afirmar velocidade real sem teste. Não contornar restrições. Preservar CEP/GEO, demais extensões e loader. Nenhum dado real no Git público.

## Histórico
# HANDOFF — módulo 0.1.4

Ler PROJECT_CONTEXT.md primeiro. Atualização remota já funcional segundo relato do usuário, sem ZIP. Fila automática para até 1.500 únicos; 200 por chamada e intervalos, sem retry. Teste no SPX autorizado: primeiro 201 (200+1), depois 1.500 se volume permitido. Comparar consultados/retornados/cidades/ausentes; 199 não significa automaticamente erro da API. Testar Parar pesquisa e recusa. Não alterar loader, outros projetos, fonte CEP/GEO ou permissões. Nenhum BR real no Git público.

## Histórico
# HANDOFF — Loader 1.0.0 / módulo 0.1.3

O usuário quer atualização exatamente no espírito do SPX-DV, sem baixar versões repetidas. Ler PROJECT_CONTEXT.md (estado atual), README, CHANGELOG, catalog.json, extension/background.js e modules/cidades/module.js. Loader novo exige instalação única e acesso de leitura privado, ativar scripts de usuário. Depois clique CID consulta main e executa na aba SPX. Não abrir nova aba, janela, AWB nem redirecionar. Não tornar repo público sem autorização. Nunca pedir token no chat. Testar: salvar token mínimo no navegador; conferir módulo remoto, abrir painel em duas rotas, minimizar/toggle, publicar versão de teste e validar F5 controlado; validar erro de acesso sem fallback; então teste real de consulta autorizado com quatro BRs. Não alterar outros projetos.

## Histórico
# HANDOFF — v0.1.2

Ler PROJECT_CONTEXT.md (estado atual primeiro), README.md e CHANGELOG.md. **Nunca abrir AWB nem janela separada.** Testar clique CID em duas rotas distintas, arrastar, minimizar, ocultar/reabrir mantendo lista. Confirmar que não cria item na barra de tarefas nem interfere na bipagem. Depois, somente com autorização e verificação de efeito exclusivamente consultivo, testar quatro BRs Forward, CEP/cidade, lote maior e Return com malha oficial. Recusa interrompe; não contornar. Não abrir AWB como fallback. Nenhum outro projeto alterado.

## Histórico
# HANDOFF — SPX-CIDADES 0.1.1 — 03/12/2026

Leia PROJECT_CONTEXT.md (seção atual primeiro), README.md, CHANGELOG.md e código. **Não voltar a abrir a página AWB.** O usuário quer resultados dentro do CID sem mudar a página atual. O commit inicial v0.1.0 abriu AWB de propósito para confirmar manualmente; a v0.1.1 substitui isso por consulta explícita na sessão da aba de origem, sujeita à confirmação de autorização e efeitos. O POST não foi testado independentemente no SPX. Não tentar contornar bloqueios, permissões ou limites. Se a chamada for recusada, investigar apenas a integração autorizada e manter a alternativa de importação de Response. Não introduzir cookie/token manual, impressão ou outra ação de escrita.

Teste: instalar v0.1.1, abrir CID pelo ícone em outra rota SPX (não AWB), consultar quatro BRs conhecidos após confirmar que o uso é autorizado e somente consulta; comparar CEP e cidade, verificar que nenhuma aba foi aberta e que status/pedido/etiqueta não foram alterados. Validar Return (CEP vendedor não usado; GEO comprador com malha oficial ainda não incluída), lote parcial e depois até 200, sessão expirada, sem permissão, HTTP 429. Não afirmar sucesso antes de teste real. Se der erro, enviar somente mensagem e contagem, não cookies/credenciais ou dados pessoais. Não mexer em outros projetos.

## Histórico anterior (v0.1.0)
# HANDOFF — 03/12/2026 — SPX-CIDADES 0.1.0

Ler PROJECT_CONTEXT.md, README.md, CHANGELOG.md e código antes de alterar. O usuário quer extensão independente para encontrar a cidade original do comprador no reporte EH de volumosos, pois o ZIP Code deixou de vir no arquivo de exportação. A página AWB acessível mostrou BR/CEP/Sentido em lote; response available_list confirmado. Forward por CEP; Return por GEO do comprador. O piloto evita automatizar POST de confirmação desconhecido, lê a tabela visível após o operador confirmar a consulta; nenhum outro projeto alterado. Não publicar dados operacionais reais.

O repositório privado RAlDE/SPX-CIDADES foi criado pelo usuário após bloqueio inicial de criação pelo conector. A malha oficial IBGE não foi baixada; importação GeoJSON é suportada, teste de GEO real pendente.

## Primeiro teste operacional

1. Instalar extension/, fixar CID. Testar quatro BRs conhecidos que o operador tem permissão de consultar, inicialmente Forward. Comparar BR/CEP/cidade com a tela original e referência confiável. Não imprimir nem alterar pedidos. Se a leitura da tabela falhar, utilizar o Response sanitizado no painel de diagnóstico, descartando os dados que não sejam BR, CEP e sentido. Não enviar cookies, tokens ou endereços.
2. Testar um Return conhecido: confirmar que Sentido é identificado e CEP do vendedor não aparece como cidade do comprador. Importar malha IBGE WGS84, se autorizada, consultar GEO e comparar município real. Se o campo não vier autorizado, manter pendente.
3. Após aprovação interna da finalidade, verificar limite real (200 informado, não verificado) e paginação. Testar gradualmente. Se houver HTTP 401/403/429, interromper e respeitar a restrição. Confirmar se o POST AWB realmente é consulta e não gera efeitos/etiqueta antes de automatizá-lo. Não disparar chamadas diretas por enquanto.
4. Relatar resultados agregados e exemplos fictícios no Git; somente publicar a próxima versão após correção pontual e testes. Sempre preservar o que estiver comprovado. Marcar pendências sem chutar cidade.


## Atualização pelo Git — procedimento preferido (03/12/2026)

O usuário informou que não quer baixar ZIP a cada versão. A extensão descompactada instalada no Chrome não se atualiza apenas porque houve um commit no GitHub. A versão 0.1.2 foi conferida em main (manifest.json com version=0.1.2); o relato de 0.1.0 na tela indica que é preciso conferir a pasta local carregada e eventuais instâncias antigas.

Procedimento: clonar o repositório privado uma única vez pelo GitHub Desktop ou Git CLI autenticado, carregar a pasta extension desse clone no Chrome, remover/desativar a instalação antiga, e, nas versões seguintes, executar Pull origin (ou git pull --ff-only no clone), recarregar a extensão em chrome://extensions e recarregar a aba SPX. Não solicitar credenciais ao usuário. Não há atualizador automático implementado nesta versão. Preservar o painel interno sem abrir novas páginas/janelas. Não alterar outros projetos.
