# SPX-CIDADES — Loader 1.0.0 / módulo 0.1.4

O CID passa a seguir o modelo de atualização do SPX-DV: carregador fixo + catálogo e módulo remotos, com scripts de usuário autorizados. **Não exige GitHub Desktop, git pull ou novo ZIP para mudanças do módulo.** O carregador só precisa ser trocado uma vez na migração de 0.1.x. Mudanças futuras de permissões ou do próprio carregador podem exigir reinstalação.

## Migração única
1. Baixe o ZIP deste repositório privado uma única vez; extraia e instale a pasta extension/ em chrome://extensions. Remova a versão antiga CID (não remova SPX-DV). Chrome 138+.
2. Nos detalhes do CID, ative **Permitir scripts de usuário**.
3. Se o repositório estiver privado, crie em https://github.com/settings/personal-access-tokens/new uma credencial fine-grained, selecionando somente RAlDE/SPX-CIDADES, **Contents: Read-only**, expiração definida. Não dê escrita nem acesso a outros repositórios.
4. Se for necessário autenticar, clique com botão direito no ícone CID > Opções (ou Detalhes > Opções da extensão). Cole a credencial somente no campo local, clique Validar e salvar. Não envie a credencial em conversa, imagem, Git ou SPX. O Chrome a armazena localmente sem criptografia adicional, restrita a contextos confiáveis. Você pode removê-la/revogá-la quando quiser. Se expirar, reconfigure.
5. Recarregue a aba SPX e clique no CID. O módulo 0.1.4 abre como painel dentro da página, sem aba/janela externa.

## Atualizações seguintes
A cada clique CID consulta o commit main e lê catálogo e módulo daquele mesmo SHA. Não baixa ZIP nem reinicia a operação SPX. Se houver uma versão nova e um painel anterior ainda estiver aberto, copie resultados, pressione F5 e clique CID novamente. Se o ícone mostrar ERR, passe o mouse e veja Opções. GitHub indisponível ou acesso negado interrompe sem executar código em cache. O usuário deve manter a conta e o repositório protegidos; somente código confiável deve ser publicado.

## Teste
A lógica de consulta permanece a do painel 0.1.2: teste de quatro BRs autorizados, até 200 por lote (limite informado), CEP Forward, GEO comprador Return com malha oficial importada. POST AWB ainda não validado independentemente quanto a efeitos; confirmação explícita obrigatória. Nenhuma operação SPX é disparada durante atualização do módulo. Não transmitir dados SPX ao GitHub. Leia PROJECT_CONTEXT.md e HANDOFF.md. Teste real de loader, Chrome e consulta SPX pendente.

## Pesquisa automática — módulo 0.1.4
Cole até 1.500 BRs únicos e clique em Pesquisar cidades. Após a confirmação de uso e volume autorizados, a fila envia lotes sequenciais de até 200, com intervalo de 1,2 s entre respostas e próximos lotes. Não exige Próximo lote. 1.500 = 7×200 + 100. Resultados acumulados em ordem de entrada; duplicados de entrada identificados e consultados uma vez. Contadores separados de consultados, retornados, com cidade, não retornados, sem cidade e lotes concluídos. Um BR ausente não impede os demais lotes quando a resposta é válida. Em recusa, erro, timeout ou limite do servidor, interrompe sem retry automático; Parar pesquisa não inicia novo lote após o atual. Exportação preserva linhas pendentes. Não contornar um limite global caso o SPX o imponha. O usuário relatou consulta real de 199 no primeiro lote da 0.1.3; causa exata de 199 não verificada. Teste real de 1.500 ainda pendente. O repositório foi tornado público pelo usuário; acesso anônimo pode ser usado, sem dados operacionais publicados.
