<a name="introduction"></a>
## Como organizar uma sessão de desenvolvimento

Ao editar um formulário que agenda um relatório, você pode tocar a tela, o handler e o job que produz o arquivo. São três ambientes de execução. O Vite entrega o frontend, o servidor Go responde à requisição e o worker processa a fila. A rotina local do Laravel Go v0.4.0 reúne esses processos e oferece comandos para verificar cada parte.

<a name="running-your-application-locally"></a>
## Executar a aplicação na máquina local

No projeto inicial, abra um terminal e inicie os três processos juntos.

```shell
laravel dev
```

Quando você salva um arquivo Go, `go.mod`, `go.sum` ou `.env`, o servidor e o worker são recompilados e reiniciados. O navegador recebe a atualização quando o servidor fica pronto. O Vite atualiza alterações em `resources/` e a edição em `resources/views/` recarrega a página.

Para investigar um problema isolado, execute cada script de `package.json` no próprio terminal. Pare o processo correspondente que já estiver rodando para evitar disputar a mesma porta.

```shell
npm run dev:server
npm run dev:queue
npm run dev:vite
```

A CLI `laravel` permite chamar [comandos da aplicação](https://laravel.com/go/docs/console) a partir de diretórios do projeto. Exemplos úteis são `laravel migrate` e `laravel route:list`. Sem a CLI, entre na raiz do módulo e use a ferramenta do Go.

```shell
go run . route:list
```

Compare a lista com o caminho solicitado pelo navegador. Uma rota ausente e um handler que retorna 404 pedem investigações diferentes.

<a name="websockets"></a>
### WebSockets em outro terminal

Para publicar eventos em tempo real, inicie também o Reverb em um terminal independente.

```shell
laravel reverb:start
```

Abra duas sessões do navegador e faça uma alteração em uma delas. Confirme a chegada do evento na outra. Se a requisição foi concluída mas nada mudou no segundo cliente, examine a fila, o processo de Reverb e a inscrição no canal. A [configuração de WebSockets](https://laravel.com/go/docs/websockets) detalha as portas e origens permitidas.

<a name="verification-commands"></a>
### Comandos para verificar uma mudança

Antes de entregar a alteração, verifique o backend e o frontend. O formatador `gofmt -w` reescreve os arquivos. Confira o diff para separar mudanças intencionais das de formatação.

```shell
go test ./...
gofmt -w .
go vet ./...
npm run types:check
npm run check
```

Ao investigar uma regressão, rode um pacote e filtre o teste com `go test ./tests/feature -run TestPosts`. O Go pode reutilizar resultados anteriores. Se você mudou configuração externa, ambiente ou dados do banco, force uma execução nova.

```shell
go test -count=1 ./...
```

O script `npm run check:fix` aplica correções automáticas de lint e formatação. Revise o resultado e execute as verificações outra vez. Consulte o [guia de testes](https://laravel.com/go/docs/testing) para separar o banco de testes dos dados que você usa diariamente.

<a name="developing-with-ai-agents"></a>
## Trabalhar com agentes de programação

Descreva o comportamento observável, os pacotes que já resolvem problemas parecidos e como provar que a mudança funciona. Por exemplo, peça um teste de criação de reserva que confira a resposta HTTP e o registro no banco. O esqueleto fornece instruções e materiais específicos para orientar essa tarefa.

<a name="project-instructions-and-skills"></a>
### Instruções do projeto e skills

`AGENTS.md` explica a estrutura dos pacotes, os comandos de verificação e as convenções do projeto. `CLAUDE.md` importa `@AGENTS.md` para concentrar as orientações no mesmo lugar. A pasta `.agents/skills/` reúne oito conjuntos de instruções, cada um para uma área.

1. `writing-laravel-go-apps` orienta a localizar a documentação, organizar pacotes por domínio, manter handlers de recursos pequenos e extrair operações para `actions/`.

2. `database-and-models` cobre structs, relacionamentos, eager loading, migrações em `migrations.All` e factories em `database/factories/`.

3. `validation-and-input` distingue `r.Validate`, `r.Bind`, `r.Query` e `r.QueryInto`. Também cobre regras de campo, unicidade e existência.

4. `auth-and-authorization` acompanha sessões, usuário atual, rotas de autenticação e políticas com `auth.Ability` e `auth.Authorize`.

5. `queues-and-workflows` explica a escolha entre tarefas, jobs, workflows e eventos. Indica onde registrar cada tipo e por que as etapas duráveis devem ser determinísticas.

6. `testing-laravel-go-apps` orienta testes de HTTP com `laraveltest.RefreshDatabase`, factories, simulações e chamadas diretas com `client.Context()`.

7. `inertia-frontend` trata da interface original com Inertia 3, React, TypeScript, Tailwind CSS 4 e Vite Plus. Em projetos adaptados para Vue, documente essa mudança.

8. `upgrading-laravel-go` orienta a atualização de `go.laravel.com` com o guia de mudanças da versão instalada.

Ao acrescentar um serviço em `services/services.go` ou adotar um termo de domínio, registre a decisão nas instruções para que as próximas tarefas partam da mesma convenção.

<a name="version-matched-framework-documentation"></a>
### Ler a documentação da versão instalada

O módulo `go.laravel.com` traz guias em Markdown correspondentes à versão selecionada em `go.mod`. Isso evita desenvolver contra uma assinatura de outra versão. No projeto que contém a skill, consulte o diretório com o script abaixo.

```shell
.agents/skills/writing-laravel-go-apps/scripts/docs-path.sh
```

Comece pelo índice `documentation.md` nesse diretório e abra o guia da funcionalidade antes de alterar o código. Confira os exemplos locais mesmo que uma página da internet mostre uma API mais recente.

<a name="developing-with-cloud-agents"></a>
### Distribuir tarefas para agentes remotos

Se a equipe usar agentes remotos, separe trabalhos independentes. Uma pessoa ou agente pode preparar o endpoint, outra o job e outra a tela, desde que todos concordem sobre os campos e os resultados esperados. Para cada entrega, peça a revisão das alterações e os resultados dos testes relevantes.

Mantenha testes isolados com `RefreshDatabase` e simulações para serviços externos. Em uma aplicação hospedada no Laravel Cloud com previews habilitados, abra a prévia do pull request e confira a interação em um navegador antes de integrar. Mudanças no mesmo contrato pedem uma última verificação conjunta.
