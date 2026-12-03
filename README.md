# SPX-CIDADES — Loader 1.0.0 / módulo 0.1.7

O CID usa um carregador fixo, catálogo e módulo remotos, como o SPX-DV. Não exige GitHub Desktop, git pull ou ZIP recorrente. Se o Loader 1.0.0 já estiver instalado, basta recarregar a página SPX e clicar no CID para obter a nova versão. Não abre outras abas ou janelas.

## Pesquisa
- Cole até 2.000 BRs únicos. Duplicados válidos são eliminados no próprio campo ao colar, concluir edição ou pesquisar, preservando a ordem da primeira ocorrência; itens inválidos ficam visíveis para correção. A contagem mostra os BRs únicos e os duplicados removidos.
- Clique **Pesquisar cidades** uma vez. Sem diálogos de confirmação na pesquisa ou ao substituir resultados anteriores. O aviso permanente informa que uma nova consulta substitui os resultados e que o volume/uso deve ser autorizado pelo SPX.
- Fila de até 199 BRs por requisição, intervalo de 300 ms **após a resposta** entre lotes, sem paralelismo. 2.000 = 10 × 199 + 10, total de 11 lotes e 10 intervalos de 300 ms. O tempo do SPX é adicional.
- Contadores separados de consultados, retornados, com cidade, não retornados, sem cidade e lotes concluídos. Ausência de BR individual numa resposta válida não impede os lotes seguintes. Erro, recusa, timeout ou limite do servidor interrompe sem retry automático; Parar pesquisa não inicia outro lote após o atual. Não contornar restrições globais.
- CEP Forward, GEO comprador Return com malha oficial importada e autorização. A lógica e a confirmação específica de GEO foram preservadas. Não imprime, não navega, não transmite dados SPX ao GitHub. O endpoint POST AWB ainda não foi validado independentemente quanto aos efeitos; utilizar apenas se a operação e o volume forem autorizados e exclusivamente consultivos. Teste real de 2.000 pendente.

## Migração única (somente se o Loader 1.0.0 ainda não estiver instalado)
1. Instale a pasta extension/ do repositório em chrome://extensions. Remova a instalação CID anterior, não SPX-DV. Chrome 138+.
2. Ative Permitir scripts de usuário nos detalhes.
3. O repositório foi tornado público pelo usuário; leitura anônima funciona enquanto público. Se voltar a ser privado, configure credencial fine-grained restrita ao próprio repo, Contents: Read-only, nas opções do CID. Nunca envie credenciais em conversa, imagem, Git ou SPX.

## Atualizações
O loader verifica main e lê catálogo e módulo no mesmo SHA. Se houver painel anterior, copie os resultados antes de F5 e clique CID novamente. Se o acesso falhar, não executa código em cache. Não alterar loader sem necessidade. Leia PROJECT_CONTEXT.md, HANDOFF.md, CHANGELOG.md e TEST_RESULTS.txt. Não publicar dados operacionais reais.

## Cópia para planilha — 0.1.6
O botão Copiar BR + CEP + cidade copia exatamente três colunas, nessa ordem, separadas por tabulação, sem cabeçalho ou campos de diagnóstico. CEP em oito dígitos na cópia; na tela, permanece formatado com hífen. O botão opcional Copiar BR + cidade também não inclui cabeçalho. Campos ausentes ficam em branco, preservando a linha e a posição das colunas. A cópia mantém todos os BRs únicos pesquisados em ordem de entrada, inclusive pendentes, como nas versões anteriores. A tela preserva Sentido e Fonte/situação à direita, para conferência. Usuário confirmou em conversa que a pesquisa da 0.1.5 funcionou e foi rápida; não informou quantidade ou duração exata. A 0.1.6 só muda apresentação e exportação.

## CEP retornado pelo SPX — 0.1.7
Todo CEP em formato válido de oito dígitos retornado na consulta aparece na tabela e na cópia, independentemente de sentido ou cidade identificada. A coluna se chama CEP (SPX), pois em Return o CEP pode ser do vendedor. A cidade do comprador não é deduzida pelo CEP do vendedor. A validação é de formato, não confirmação de existência postal. Não há consulta externa. Filtro aceita CEP com ou sem hífen. A ordem BR, CEP, cidade e a cópia sem cabeçalho são mantidas. Evidência de 0.1.6: 1536/1536 retornados, 35 sem cidade. Teste real da correção ainda pendente.
