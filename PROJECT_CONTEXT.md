# Estado atual — módulo 0.1.7 / Loader 1.0.0

Evidência de produção da 0.1.6: captura do usuário mostra 1536 BRs únicos, 1536 consultados/retornados, 1501 com cidade, 35 sem cidade, lotes 8/8 e 1536 linhas copiadas. Dois exemplos Return estavam com CEP na interface AWB autorizada, mas CEP e cidade vazios no CID porque classify descartava CEP para todo sentido diferente de Forward. Usuário esclareceu: 'não importa a cidade preciso que os ceps apareçam'. A 0.1.7 preserva qualquer CEP de oito dígitos válido em formato retornado pelo SPX (não valida existência postal nacional), inclusive Return, sentido desconhecido e CEP fora da base. Título CEP (SPX) deixa explícito que não é necessariamente CEP do comprador; Return pode ser do vendedor. Não inferir cidade do comprador a partir desse CEP; cidade permanece vazia quando não resolvida. Sentido numérico Return ainda não confirmado no JSON: não inventar mapeamento. Busca por BR/CEP/cidade, com CEP com ou sem hífen. Cópia mantém BR, CEP, cidade sem cabeçalho, inclusive pendentes. Não mudar fonte, fluxo, geolocalização, endpoint, fila, velocidade ou loader. Sem consultas externas. Não publicar dados reais. Validação real de CEP 0.1.7 pendente.

## Histórico anterior
# Estado atual — módulo 0.1.6 / Loader 1.0.0

Usuário confirmou que a 0.1.5 funcionou e foi rápida (sem medição ou volume declarado). Preservar ce099487f775b9ee26876fe1a356c087c0753095 como referência. Pedido atual: BR, CEP e cidade nessa ordem, sem cabeçalhos ao colar. Implementado: tabela BR → CEP comprador → Cidade do comprador, mantém Sentido e Fonte/situação à direita. Botão principal Copiar BR + CEP + cidade exporta somente três campos separados por tab, sem cabeçalho, sem diagnóstico, CEP numérico de oito caracteres, ausentes vazios; opção BR + cidade preservada sem cabeçalho. Não muda ordem dos registros, inclui pendentes e copia todos os BRs da pesquisa, tal como antes. Não mudou fila, limite 2000, lote 199, intervalo 300 ms, confirmação de pesquisa, CEP/GEO, Return, loader ou outros projetos. Testes de exportação e preservação de código aprovados. Validação real da cópia ainda pendente.

## Histórico anterior
# Estado atual — módulo 0.1.5 / Loader 1.0.0 (03/12/2026)

Solicitações: aumentar limite de pesquisa de 1.500 para 2.000 BRs únicos; remover duplicados no próprio campo; iniciar pelo clique em Pesquisar sem as duas confirmações de início/substituição; lotes de 199 e transição rápida. Implementação: constantes MAX_SEARCH_IDS=2000, BATCH_SIZE=199, BATCH_DELAY_MS=300. Fila sequencial de 10 lotes de 199 + 1 lote de 10 para 2.000 únicos, espera 300 ms após resposta entre lotes, sem paralelismo/retry, sem alterar endpoint, filtros ou dados operacionais. A fila para em recusa/erro/timeout/limite; não contornar restrições globais. Reduzido redesenho duplicado da tabela durante integração de lote. Deduplicação normaliza BRs válidos e reescreve campo ao colar/soltar, concluir edição ou clicar Pesquisar; inválidos ficam visíveis e bloqueiam envio, excesso de 2.000 únicos bloqueia antes de qualquer chamada. Mantém ordem da primeira ocorrência e contagem de duplicados removidos. Pesquisa direta substitui resultados locais anteriores sem diálogo; aviso permanente no painel sobre substituição e autorização de uso/volume. Confirmações específicas de Limpar e GEO não alteradas. Não se presume aprovação organizacional nem validação independente dos efeitos do POST. Nenhuma alteração na lógica CEP/GEO/Return, exportação, loader ou outros projetos. Catálogo e módulo publicados no mesmo commit; repo público, nenhum dado real. Testes simulados aprovados para limites, 11 lotes, intervalo, deduplicação no campo, clique direto, cancelamento e recusa. Teste real pendente.

## Histórico anterior
# Estado atual — módulo 0.1.4 / Loader 1.0.0 (03/12/2026)

Usuário reportou que a 0.1.3 retorna 199 e não pesquisa itens além de 200/201. Causa comprovada em código: prepare() consultava somente current() e botão Próximo lote era manual. Não há evidência para afirmar causa exata de 199 (ausência na resposta, duplicidade de entrada ou falta de cidade). Agora fila sequencial até 1.500 BRs únicos por pesquisa; lotes até 200, 1,2 s entre lotes, sem paralelismo/retry automático. runBatches usa lookup existente e parseResponse, retorna erro/parada sem prosseguir. Contagens distintas: únicos, consultados (lote com resposta válida), retornados, com cidade, não retornados, sem cidade, repetidos, lotes concluídos. Todos os BRs únicos mantidos em records em ordem inicial; não retornados de resposta válida e ainda não consultados ficam distintos. Se primeiro lote retornar 199/200, segue para próximos normalmente; não presume permissão para reconsultar faltantes. Erro/recusa/limite para toda fila; não tentar superar limite global. Parar pesquisa aguarda apenas a requisição já iniciada, preserva resultados. CEP/GEO, Return, interface interna, autorização explícita, exportação e loader preservados. Usuário tornou repo público; não publicar dados reais. Atualizar catalog e módulo no mesmo commit; loader não mudou, sem reinstalação. Teste simulado 199, 200, 201, 400, 1500, retorno parcial, cinco erros, cancelamento, limite 1501, duplicado; teste real pendente.

## Histórico anterior
# Estado prioritário — Loader 1.0.0 / módulo 0.1.3 — 03/12/2026

**Pedido explícito:** "não quero isso, quero como spx dv". Não usar GitHub Desktop ou ZIP recorrente. O usuário exige caixa dentro de qualquer área SPX ao clicar no ícone. A arquitetura anterior 0.1.x era extensão descompactada com scripts locais; o relato de 0.1.0 não era resolvível por commit remoto. Após consultar README, catálogo e extension/background.js, manifest.json e popup.js do SPX-DV, confirmou-se catálogo remoto, userScripts e loader fixo. CID mantém repositório privado (diferente do DV público). Não alterar visibilidade, DV nem outros repos.

A partir deste release: extension/manifest.json versão **1.0.0** identifica o carregador; catalog.json e modules/cidades/module.js versão **0.1.3** identificam o módulo funcional. Loader usa chrome.userScripts.execute (Chrome 135+, mínimo manifesto 138) com USER_SCRIPT worldId cid-modular e ativação explícita do recurso "Permitir scripts de usuário". Não usa eval de código remoto em contexto da extensão, nem scripts remotos em options. Só executa na origem SPX e mediante clique do usuário. Não usa tabs.create/windows.create/tabs.reload. Não registra script que abra automaticamente em todas as páginas. A configuração é uma única instalação do novo loader; os próximos commits de módulo/catálogo são obtidos ao clicar CID. O Chrome antigo instalado não pode migrar sozinho sem uma instalação do carregador.

Acesso GitHub: repositório privado requer autorização própria. API oficial api.github.com/repos/RAlDE/SPX-CIDADES; token fine-grained escolhido pelo usuário exclusivamente para este repo, Contents read-only. Options local com input password, nunca retorna token em mensagens/status, storage.local setAccessLevel TRUSTED_CONTEXTS antes de ler/gravar. Token em disco local sem criptografia adicional; revogação/expiração tratadas. Não enviar token ao SPX, módulo remoto ou Git. Fetch GET somente, URLs fixas permitidas, credentials omit, redirect error; não repassar conteúdo SPX. Catálogo e código são lidos na revisão de commits/main (SHA validado), só caminho modules/cidades/module.js, versão marcador coincidente, fail closed para acesso negado, erros, escopo/catálogo inválidos. Cache apenas em memória após leitura de head autorizada; nenhuma execução em falha. A página de opções é separada da ação operacional e aberta apenas pelo usuário. Nova versão com painel anterior presente: notifica para copiar e F5, sem destruir consulta em curso nem recarregar outras abas. Mesmo módulo permite toggle. Alterações futuras no código do carregador/permissões podem exigir reinstalação.

O módulo combina core.js + panel.js da 0.1.2, apenas identificação de versão e guard de atualização. Não altera consulta AWB/GEO, faixa CEP preliminar, confirmação explícita e restrições; teste real anterior não ocorreu. Fonte de verdade funcional remota é modules/cidades/module.js; manter extension/core.js e panel.js como fontes de desenvolvimento/teste e gerar o módulo concatenando ambos com marcador de versão. Publicar catálogo e módulo em um único commit. Nunca registrar dados operacionais ou credenciais. Não declarar estabilidade até testar no Chrome/SPX.

## Histórico anterior (procedimento Git Desktop anterior superado)
# Estado atual — v0.1.2 (03/12/2026)

**Requisito reiterado pelo usuário: abrir a caixa flutuante dentro de qualquer página do SPX ao clicar no ícone.** A v0.1.0 abria AWB e janela; v0.1.1 removia AWB, mas mantinha chrome.windows.create. Isso era incorreto para o requisito. v0.1.2 usa chrome.action.onClicked e chrome.scripting.executeScript na aba clicada, mundo isolado, core.js e panel.js. Shadow DOM fechado isola estilos, arraste, minimizar, ocultar/reabrir, confirmação interna. Sem nova aba/janela, troca de rota ou redirecionamento. Lista em memória por documento. Recarregar perde resultados; copiar antes. Testar interferência nos atalhos/bipagem, SPA e UI real. CSS ausente na árvore intermediária 0.1.1 restaurado e adaptado. HTML/CSS embutidos em panel.js; arquivos de referência não são páginas abertas.

Consulta preservada da 0.1.1: POST observado, ação explícita e autorização/efeitos a validar; nenhuma verificação de produção independente. Fetch same-origin, sem leitura direta de cookies, até 200 por lote com avanço manual. Recusa interrompe. Campos mínimos, Return não usa CEP vendedor, GEO comprador exige malha oficial ainda não incluída. Não alterar outros projetos. Sintaxe e 8 verificações simuladas aprovadas; não afirmar que funcionou no navegador SPX.

## Histórico anterior (não confundir com o comportamento atual)
# PROJECT_CONTEXT — SPX-CIDADES

## Estado atual prioritário — v0.1.1 (03/12/2026)
O usuário testou v0.1.0 e rejeitou a abertura da página AWB: "tá abrindo a pagina que enviei para vc , não quero que abra essa pagina". **Regra de UX obrigatória: clicar no CID em qualquer página do SPX, colar BRs e pesquisar na janela própria sem abrir, trocar, atualizar ou redirecionar a aba de etiquetas.** Não misturar com SPX-DV.

Mudança específica: removidos do panel.js os caminhos de criação/navegação de aba AWB, preenchimento de textarea e leitura de tabela DOM. Mantidos janela, filtros, CEP, exportação, importação de Response e GEO. A nova pesquisa explícita usa chrome.scripting na aba de origem validada como https://spx.shopee.com.br, com fetch same-origin para o POST observado na consulta manual. Corpo shipment_ids e is_combine:1, até 200 por vez. A interface exige confirmação de que a finalidade foi autorizada e a ação é de consulta. **Não há validação independente de efeitos do POST ou aprovação organizacional comprovada**; não declarar somente leitura de servidor como fato. Se o usuário não puder confirmar, não executar o POST. Não lê cookies/tokens diretamente, não adiciona mecanismos de contorno. HTTP não OK, retcode não zero, scope_denied ausente/true, estrutura inesperada ou timeout interrompem o lote; não há retry automático. Cada lote seguinte exige clique. Resultado é filtrado por shipment_id pedido e reduzido a shipment_id/address_name/order_flow; não devolve endereço completo. Nenhuma impressão. Códigos desconhecidos de order_flow não classificam por CEP; podem ser resolvidos por GEO do comprador se acesso autorizado e malha disponível. O limite 200 foi relatado, não testado em produção. Manter pendências e não presumir que todos foram encontrados.

Testes: sintaxe JS, manifesto, verificação de ausência de chamadas de criação/navegação de aba no panel.js; 8 verificações de lookup com fetch simulado (campos minimizados, POST/corpo, HTTP 401/403/429 sem retry, scope_denied, origem incorreta e limite). Não houve execução real do POST no SPX. A geolocalização ainda precisa de malha oficial e validação. v0.1.0 foi preservada no histórico Git. Nenhum outro projeto modificado.

## Histórico v0.1.0 (texto anterior; abertura AWB não é mais comportamento atual)

# PROJECT_CONTEXT — SPX-CIDADES v0.1.0

## 1. Objetivo e limites

03/12/2026. O reporte de ocorrências EH dos volumosos perdeu a coluna ZIP Code da exportação em lote após mudança do SPX relatada pelo usuário. A extensão deve recuperar a cidade original do comprador por BR, em qualquer página do SPX ao clicar no ícone, permitir colar uma lista, pesquisar, filtrar e copiar BR/cidade para planilha. **Não tem relação com o lançamento de devoluções do SPX-DV.** Não alterar nenhum repositório existente, recebimentos, cancelamentos, etiquetas, pedidos, planilhas ou credenciais. O usuário autorizou iniciar o projeto e testes, com toda a documentação registrada. Após bloqueio inicial do conector (não permite criar repositórios), o usuário criou RAlDE/SPX-CIDADES privado, branch main, acesso de escrita confirmado em 03/12/2026.

## 2. Evidências reais coletadas na conversa

- Página https://spx.shopee.com.br/#/awbPrint/index, intitulada Imprimir etiqueta, acessível pelo perfil do usuário mesmo não estando no menu, segundo ele. Quatro BRs foram consultados na UI e exibiram Zipcode e Sentido. Status observados: OnHold, Delivering e Delivered. Endereços completos mascarados. Não reproduzir identificadores reais nem cookies das capturas.
- DevTools: search de notificações não é a fonte. O botão Confirmar da consulta fez POST /api/fleet_order/awb/shipping_label/confirm; corpo observado com shipment_ids (array de BRs) e is_combine: 1. HTTP 200 e retcode: 0. O uso para automação e inexistência de efeitos colaterais ainda NÃO foram verificados. O piloto não envia esse POST; prepara o campo e lê a tabela após consulta manual autorizada.
- Response recebido: data.available_list[], shipment_id e address_name (CEP de oito dígitos), order_flow=1 para os quatro Forward. unavailable_list vazio; total_count=0 apesar de quatro resultados. Nunca contar pelo total_count. scope_denied=false; sensitive_permission restringe dados de endereço. Não tentar obter dados bloqueados nem contornar permissões. Para retorno, usuário confirmou que o CEP exibido é do vendedor. Valor numérico de order_flow Return ainda não foi fornecido; não presumir que seja 2. Sentido da tabela textual Forward/Return é usado; código numérico desconhecido fica pendente.
- Limite de 200 BRs por consulta informado pelo usuário, mas o teste observado foi de quatro. UI tem paginação de 50 no print. O piloto divide em lotes de até 200; leitura manual de cada página; não tenta burlar limite, e itens ausentes permanecem pendentes.
- Regra desta extensão: **cidade original do comprador** tanto Forward quanto Return. Diverge intencionalmente da regra SPX-DV de bairro do vendedor no Return. O motivo do usuário é o reporte original de EH/volumosos.

## 3. Fontes de implementação

Leitura de referência no Git RAlDE/spx-dv: PROJECT_CONTEXT.md (blob e7c596d69b60597ce0e2b93e3c5f11fedf85cf85), PROJECT_MASTER_CONTEXT.md (840d8af15c4c7df96af48745b3a6c7237ee7ebd2), HANDOFF_2026-11-11_PENDENCIAS_RETURN_DASHBOARD.md (b979af80075635137dd127c04d7615866b6591d2) e modules/assistente-de-devolucoes/assistente.js (0fb7414c705a1d9977817a7e6317525d437f6ab7), em 03/12. Não copiamos código de captura, escrita ou integração Apps Script do DV. Fonte autorizada anteriormente observada: GET /api/fleet_order/order/detail/trade_info?shipment_id=...; data.buyer_info.buyer_geo_lat e buyer_geo_lng (wrappers previstos); GEO nulo/0,0 inválido. Coordenadas no Return precisam de validação real, e o uso precisa estar autorizado. Se o campo estiver bloqueado, negar/limitar acesso, não tentar outro endpoint para recuperar dados restritos. O piloto só chama trade_info explicitamente no modo GEO, não consulta endereço completo ou endpoint de dados sensíveis.

### CEP — base inicial de oito municípios (não oficial)

Fonte de faixas: https://buscocep.com.br/estado/santa-catarina (consultada em 03/12/2026 na preparação do piloto). Fonte dos códigos IBGE: https://www.ibge.gov.br/explica/codigos-dos-municipios.php. A base é preliminar por faixa e não confirma existência de cada CEP; substituir por base postal oficial/licenciada aprovada antes de produção. Não consulta ViaCEP ou serviços externos automaticamente. Cidades fora das faixas ficam pendentes. Luiz Alves é a grafia oficial do IBGE.

| Município | CEP inicial | CEP final | Código IBGE |
|---|---|---|---|
| Itajaí | 88300-001 | 88319-999 | 4208203 |
| Ilhota | 88320-000 | 88329-999 | 4207106 |
| Navegantes | 88370-001 | 88379-999 | 4211306 |
| Balneário Piçarras | 88380-000 | 88384-999 | 4212809 |
| Penha | 88385-000 | 88389-999 | 4212502 |
| Barra Velha | 88390-000 | 88394-999 | 4202107 |
| São João do Itaperiú | 88395-000 | 88399-999 | 4216354 |
| Luiz Alves | 89128-000 | 89129-999 | 4210001 |

### GEO

Fonte recomendada: Malha Municipal IBGE, https://www.ibge.gov.br/geociencias/organizacao-do-territorio/malhas-territoriais/15774-malhas.html. Arquivo não incluído (download indisponível no ambiente de criação). Importação local GeoJSON FeatureCollection EPSG:4326; mapeia código/nome. Algoritmo point-in-polygon trata Polygon/MultiPolygon, buracos, limites ambíguos e múltiplas cidades; não força cidade pela mais próxima. Sem malha válida, coordenadas válidas ou acesso permitido, permanece pendente. Não armazena coordenadas nem transmite a terceiros. Testado com geometria sintética, não malha real.

## 4. Arquitetura

extension/manifest.json: MV3 versão 0.1.0; permissão scripting limitada à origem SPX. background.js: abre janela CID. panel.js: lista, lotes, aba visível AWB, leitura de tabela, filtros, cópia, importação de Response sanitizado e GEO opt-in. core.js: funções puras para entrada, CEP, fluxo, JSON, geometria e TSV. Nenhum acesso persistente aos dados, nenhuma automação POST, impressão ou envio de planilha. A aba consulta é aberta em janela normal, não interfere no recebimento. Não guarda dados ao fechar a janela; copiar antes de fechar. O resultado tem um BR único por consulta; isso não é dedupe de ocorrências históricas do reporte. Se o reporte contém várias ocorrências do mesmo BR, juntar cidade à planilha por BR sem excluir linhas operacionais.

## 5. Riscos / critérios para próxima versão

- A retirada de item da exportação e do menu pode ser intencional. Confirmar autorização interna para finalidade, volume e uso de endpoint. Não assumir que uma página acessível autoriza toda automatização. Não contornar erro de permissão, mascaramento, CAPTCHA ou rate limit.
- O POST AWB tem semântica confirm ainda desconhecida. Não automatizar antes de verificar efeito, permissão e limite real. Se aprovado, implementar somente em ação explícita de pesquisa, lotes controlados, tratamento de indisponíveis e sem imprimir. Conferir que 200 enviados retornam 200 ou explicar individualmente os faltantes; correlacionar sempre por BR, nunca por posição.
- Validar CEPs de referência, CEP genérico, inválido, municípios vizinhos, mudança de destino, Return e fluxo desconhecido. Não usar CEP vendedor como comprador; se coordenada comprador estiver indisponível, não inferir pelo vendedor. Validar retorno real e malha oficial; sem confirmação não declarar estável.
- Testar UI real: campo, tabela, cabeçalhos, paginação, idioma pt-BR, sessão expirada, janela fechada, lote 200 e lista maior. Confirmar que extensão não toca no SPX-DV. Teste local de lógica não prova funcionamento no SPX.
- Não usar nomes de clientes, endereços completos ou credenciais em diagnóstico, Git ou planilha de resultado. Manter repo privado e revisão de conformidade.


## Atualização pelo Git — procedimento preferido (03/12/2026)

O usuário informou que não quer baixar ZIP a cada versão. A extensão descompactada instalada no Chrome não se atualiza apenas porque houve um commit no GitHub. A versão 0.1.2 foi conferida em main (manifest.json com version=0.1.2); o relato de 0.1.0 na tela indica que é preciso conferir a pasta local carregada e eventuais instâncias antigas.

Procedimento: clonar o repositório privado uma única vez pelo GitHub Desktop ou Git CLI autenticado, carregar a pasta extension desse clone no Chrome, remover/desativar a instalação antiga, e, nas versões seguintes, executar Pull origin (ou git pull --ff-only no clone), recarregar a extensão em chrome://extensions e recarregar a aba SPX. Não solicitar credenciais ao usuário. Não há atualizador automático implementado nesta versão. Preservar o painel interno sem abrir novas páginas/janelas. Não alterar outros projetos.
