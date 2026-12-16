<a name="introduction"></a>
## Trabalhar pelo terminal

Uma importação noturna de planilhas pode usar o mesmo banco e os mesmos serviços do seu site. O executável da aplicação também é a ferramenta de terminal do Laravel Go. Durante o desenvolvimento, use `go run .` seguido do nome do comando. Em produção, passe os mesmos argumentos ao binário compilado. Comece por `list` e abra a ajuda do comando que pretende testar.

```shell
go run .                       # serve the application
go run . route:list            # run a command
go run . list                  # list every command
go run . help route:list       # show a command's help
```

<a name="serving-your-application"></a>
## Iniciar e parar o servidor

Sem um comando explícito, o programa executa `serve` e atende em `127.0.0.1:8000`. Ajuste `--host`, `--port` ou as variáveis `SERVER_HOST` e `SERVER_PORT`. Em um contêiner, configure a interface adequada à rede do serviço. O log mostra o status e o tempo das requisições.

Com Ctrl+C ou SIGTERM, o servidor para de aceitar conexões e espera até 20 segundos pelos trabalhos em andamento. Ajuste `SERVER_SHUTDOWN_TIMEOUT` para um intervalo menor que o prazo concedido pelo gerenciador de processos.

```shell
go run .
go run . serve --host=0.0.0.0 --port=8080
```

```text
● Stopping. Waiting up to 20s for the work in progress.
```

<a name="serving-the-application-yourself"></a>
### Integrar com um servidor próprio

Se o programa precisa iniciar outros componentes junto com o servidor, construa a aplicação com `laravel.New` e execute `Serve`. A aplicação implementa `http.Handler`. Ao usar seu próprio `http.Server`, cuide também do encerramento. Aguarde os trabalhos com `app.WaitBackground` antes de chamar `app.Close`.

```go
package main

import (
	"context"
	"log"

	laravel "github.com/laravel/go-framework"

	"app/bootstrap"
)

func main() {
	app, err := laravel.New(bootstrap.Options())
	if err != nil {
		log.Fatal(err)
	}
	defer app.Close()

	if err := app.Serve(context.Background(), ":8080"); err != nil {
		log.Fatal(err)
	}
}
```

<a name="clearing-the-cache"></a>
## Limpar o cache

`cache:clear` remove todos os valores do armazenamento escolhido. Confira o destino antes de executar, especialmente em instalações compartilhadas. Um comando separado tem sua própria memória. Para renovar o cache em memória de um servidor já em execução, reinicie aquele servidor.

```shell
go run . cache:clear
```

<a name="writing-commands"></a>
## Escrever o primeiro comando

Use `make:command` com o nome que você quer digitar no terminal. O gerador cria o arquivo em `commands` e acrescenta o tipo à lista de comandos. Descreva a função do comando em `Description` para facilitar a descoberta em `list` e `--help`.

A lógica fica em `Run`. O contexto permite consultar `config.From` e `services.From`. O valor `*console.Console` oferece as operações de entrada e saída. Comece imprimindo quantos registros seriam afetados e só depois implemente a alteração.

```shell
go run . make:command posts:prune
```

```go
package commands

import (
	"context"
	"flag"

	"github.com/laravel/go-framework/console"
	"github.com/laravel/go-framework/date"
	"github.com/laravel/go-framework/db"
)

// PrunePosts deletes stale drafts.
type PrunePosts struct {
	days int
}

func (*PrunePosts) Name() string        { return "posts:prune" }
func (*PrunePosts) Description() string { return "Delete drafts that nobody has edited in a while" }

func (p *PrunePosts) Flags(flags *flag.FlagSet) {
	flags.IntVar(&p.days, "days", 30, "Delete drafts last edited more than this many `days` ago")
}

func (p *PrunePosts) Run(ctx context.Context, c *console.Console) error {
	cutoff := date.Now(ctx).AddDate(0, 0, -p.days)

	deleted, err := db.Table("posts").WhereNull("published_at").Where("updated_at", "<", cutoff).Delete(ctx)
	if err != nil {
		return err
	}

	c.Successf("Deleted %d drafts.", deleted)

	return nil
}
```

```shell
go run . posts:prune --days=90
go run . posts:prune --help
```

<a name="arguments-and-options"></a>
### Argumentos e opções

Uma opção nomeada como `--days` é declarada em `Flags` usando `flag.FlagSet`. Os argumentos posicionais vão depois das opções e chegam em `c.Args`. Declare os argumentos aceitos em `Arguments`. Se o comando não definir esse método, argumentos posicionais serão recusados.

O framework analisa a linha antes de iniciar `Run`. Opções comuns de ajuda, silêncio, interação e detalhes já são reservadas.

```go
package commands

import (
	"context"

	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/console"
	"github.com/laravel/go-framework/date"
	"github.com/laravel/go-framework/db"
)

// PublishPosts publishes drafts.
type PublishPosts struct{}

func (*PublishPosts) Name() string        { return "posts:publish" }
func (*PublishPosts) Description() string { return "Publish draft posts" }

func (*PublishPosts) Arguments() []laravel.Argument {
	return []laravel.Argument{{Name: "ID", Description: "The IDs of the posts to publish", Required: true, Many: true}}
}

func (*PublishPosts) Run(ctx context.Context, c *console.Console) error {
	_, err := db.Table("posts").WhereIn("id", c.Args).Update(ctx, db.Values{"published_at": date.Now(ctx)})

	return err
}
```

```shell
go run . posts:publish 3 7 12
```

<a name="exit-status"></a>
### O que significa o código de saída?

Um retorno `nil` indica sucesso com código zero. Erro ou panic costuma produzir 1 e um diagnóstico. Uma opção desconhecida ou um argumento obrigatório ausente produz 2. Em interrupções com Ctrl+C, o código usual é 130.

Use `console.Exit` para devolver um código próprio sem mensagens adicionais. Deixe os resultados utilizáveis em `stdout` e os diagnósticos em `stderr`, para que outro programa possa consumir o resultado sem precisar limpar o texto.

```go
if len(problems) > 0 {
	c.Errorf("%d posts have broken links.", len(problems))

	return console.Exit(3)
}
```

<a name="registering-commands"></a>
## Registrar o comando e seus apelidos

Um tipo Go novo não entra sozinho na lista. Se criou o comando à mão, inclua-o em `commands.All` e confira o registro de `Commands` em `bootstrap/app.go`. Use `Aliases` para permitir nomes alternativos. Nomes e apelidos precisam ser únicos. Execute `list` para verificar como o comando ficou agrupado.

```go
var All = []laravel.Command{
	&PrunePosts{},
	&PublishPosts{},
}
```

```go
func Options() laravel.Options {
	return laravel.Options{
		Routes:   laravel.Routes{Web: routes.Web, API: routes.API, Health: "/up"},
		Commands: commands.All,
	}
}
```

```go
func (*PublishPosts) Aliases() []string { return []string{"publish"} }
```

```shell
go run . publish 3 7 12
```

<a name="writing-output"></a>
## Resultados legíveis e exportáveis

Use `Line` para texto simples, `NewLine` para separar blocos e `Table` para linhas e colunas. As formas com sufixo `f` aceitam formatação. Diferencie mensagens informativas, alertas e erros. Para exportar CSV, entregue `c.Stdout()` ao escritor da biblioteca padrão e evite misturar avisos com os dados.

```go
c.Info("Importing users...")
c.Step("Reading users.csv...")
c.Success("Imported.")

c.Warn("Skipping a duplicate.")
c.Error("Could not read users.csv.")
```

```go
c.Line("Import complete.")
c.NewLine()

c.Table([]string{"Name", "Email"}, [][]string{
	{"Taylor", "taylor@laravel.com"},
	{"Abigail", "abigail@laravel.com"},
})
```

```go
c.Successf("Imported %d users.", imported)
c.Linef("%d rows skipped", skipped)
```

```go
c.Note("Next steps", "Review your configuration, then run the import.")
```

<a name="styled-text"></a>
### Destaques no terminal

`Markup` permite escolher a cor do texto com `fg`, a do fundo com `bg` e o estilo com `options`. Use `console.Escape` para inserir um texto externo que contenha marcação. Use `Line` quando quiser escrever literalmente. Em uma saída sem suporte de terminal, os estilos são removidos.

```go
c.Markup("<fg=black;bg=cyan> Notice </> <fg=emerald-400;options=bold>Ready</>")

name, err := c.Ask(ctx, "What is your name?")
if err != nil {
	return err
}

c.Markup("<fg=sky-400>Hello, " + console.Escape(name) + ".</>")
```

<a name="quiet-and-verbose-output"></a>
### Controlar a quantidade de detalhes

`-q` oculta as mensagens comuns e preserva os erros. Use `-v`, `-vv` e `-vvv` para aumentar o nível de detalhe. Os métodos `Verbose`, `VeryVerbose` e `Debug` acompanham esses níveis. Se for caro montar uma mensagem, consulte `c.Verbosity` antes de executar a consulta que fornece os detalhes.

```shell
go run . users:import -v
go run . users:import -vvv
go run . users:import --quiet
```

```go
c.Info("Importing users...")
c.Verbose("Reading users.csv")
c.VeryVerbose("Checking each user record")
c.Debug("Using the CSV importer")
```

```go
if c.Verbosity >= console.Verbose {
	count, err := db.Table("users").Count(ctx)
	if err != nil {
		return err
	}

	c.Verbosef("%d users before the import", count)
}
```

<a name="prompting-for-input"></a>
## Fazer perguntas

`Ask` lê texto, `Secret` oculta o que a pessoa digita e `Confirm` solicita uma decisão. Defina um padrão seguro para a tecla Enter. Use `console.Validate` para explicar entradas inválidas e repetir a pergunta. `Placeholder` e `Hint` ajudam a mostrar o formato esperado.

```go
func (*CreateUser) Run(ctx context.Context, c *console.Console) error {
	name, err := c.Ask(ctx, "What is the user's name?", console.Required())
	if err != nil {
		return err
	}
	password, err := c.Secret(ctx, "Choose a password", console.Required())
	if err != nil {
		return err
	}

	create, err := c.Confirm(ctx, "Create the user?", true)
	if err != nil || !create {
		return err
	}

	// Create the user...

	c.Success("User created.")

	return nil
}
```

```go
email, err := c.Ask(ctx, "What is their email address?", console.Required(), console.Validate(func(email string) error {
	if !strings.Contains(email, "@") {
		return errors.New("Enter an email address.")
	}

	return nil
}))
```

```go
email, err := c.Ask(ctx, "What is their email address?",
	console.Placeholder("you@example.com"),
	console.Hint("We'll send the welcome email here."),
)
```

<a name="menus"></a>
### Menus de escolha

`Choice` permite escolher uma alternativa. `MultiChoice` devolve várias opções na ordem em que foram apresentadas. Configure as seleções iniciais com `Defaults` e indique se pelo menos uma resposta é obrigatória. Para listas extensas, `Searchable` permite filtrar enquanto se digita.

```go
env, err := c.Choice(ctx, "Which environment?", []string{"production", "staging"}, console.Default("staging"))
if err != nil {
	return err
}

roles, err := c.MultiChoice(ctx, "Which roles?", []string{"admin", "editor", "viewer"}, console.Defaults("editor"))
```

<a name="suggestions-and-multiline-answers"></a>
### Sugestões e texto longo

`console.Suggest` oferece alternativas sem bloquear uma resposta diferente. A tecla Tab aceita a sugestão em destaque. Para sugestões calculadas conforme a entrada, use `SuggestFunc`. Com `Multiline`, a pessoa pode digitar um texto em várias linhas, revisar com Escape e confirmar com Enter.

```go
language, err := c.Ask(ctx, "Which language?", console.Suggest("Go", "Python", "TypeScript"))
if err != nil {
	return err
}

var emails []string
if err := db.Table("users").Pluck(ctx, "email", &emails); err != nil {
	return err
}

email, err := c.Ask(ctx, "Which user?", console.SuggestFunc(func(input string) []string {
	var matches []string
	for _, email := range emails {
		if strings.HasPrefix(email, input) {
			matches = append(matches, email)
		}
	}

	return matches
}))
```

```go
description, err := c.Ask(ctx, "Describe your project", console.Multiline())
```

<a name="running-unattended"></a>
### Execução sem interação

Uma tarefa agendada não tem alguém para responder às perguntas. Com `-n` ou `--no-interaction`, os prompts usam os valores padrão. Isso também acontece quando a entrada não é um terminal. Garanta valores adequados e forneça por opção qualquer informação obrigatória. Verifique separadamente as confirmações exigidas por comandos de produção.

<a name="showing-progress"></a>
## Mostrar o andamento

Uma barra funciona bem quando se conhece o total de linhas. Um indicador de atividade combina melhor com uma chamada externa de duração imprevisível. Use `Advance` após concluir uma etapa e ajuste `Message` ou `Hint` para indicar o que está acontecendo. Finalize com `Finish`, `Cancel` ou `Fail` conforme o resultado real.

```go
func (p *PrunePosts) Run(ctx context.Context, c *console.Console) error {
	drafts, err := model.Query[models.Post]().WhereNull("published_at").Get(ctx)
	if err != nil {
		return err
	}

	bar := c.Progress(len(drafts), "Deleting drafts...")
	for _, draft := range drafts {
		if err := model.Delete(ctx, &draft); err != nil {
			bar.Fail("Couldn't delete the drafts.")
			return err
		}
		bar.Advance(1)
	}
	bar.Finish("Drafts deleted.")

	return nil
}
```

```go
bar.Message("Deleting " + draft.Title + "...")
bar.Hint("Last edited by " + draft.Author)
```

```go
users, err := console.Spin(c, "Loading users...", func() ([]models.User, error) {
	return model.Query[models.User]().Get(ctx)
})
```

<a name="processing-collections"></a>
### Percorrer uma coleção

`console.ProgressEach` associa uma etapa a cada item da lista. Escreva a função que processa um registro e informe o erro se uma etapa falhar. A barra avança conforme os itens terminam. Quando o contexto termina por interrupção, a operação aparece como cancelada.

```go
err = console.ProgressEach(c, "Deleting drafts...", drafts, func(draft models.Post, bar *console.Progress) error {
	bar.Message("Deleting " + draft.Title + "...")

	return model.Delete(ctx, &draft)
})
```

<a name="several-bars-at-once"></a>
### Várias operações simultâneas

Agrupe as barras em `c.ProgressGroup`. Dê a cada goroutine sua própria indicação de andamento e coordene os resultados. Espere a conclusão do grupo de tarefas antes de chamar `Finish` no título geral. Assim, a interface não anuncia sucesso enquanto uma etapa ainda pode falhar.

```go
group := c.ProgressGroup("Preparing the application...")
assets := group.Spinner("Building assets...")
records := group.Progress(len(rows), "Importing records...")

var work errgroup.Group
work.Go(func() error {
	if err := buildAssets(ctx); err != nil {
		assets.Fail("Couldn't build the assets.")
		return err
	}
	assets.Finish("Assets built.")

	return nil
})
work.Go(func() error {
	for _, row := range rows {
		if err := db.Table("records").Insert(ctx, row); err != nil {
			records.Fail("Couldn't import the records.")
			return err
		}
		records.Advance(1)
	}
	records.Finish("Records imported.")

	return nil
})

err := work.Wait()
group.Finish("Application ready.")
```

<a name="stopping-a-command"></a>
## Responder ao cancelamento

Ctrl+C e SIGTERM encerram o contexto passado a `Run`. Encaminhe o contexto às consultas e verifique seu estado entre lotes de uma importação. Devolver um erro que preserve `ctx.Err()` sinaliza interrupção com código 130. Retornar `nil` comunica sucesso ao script que iniciou o trabalho.

```go
func (i *ImportUsers) Run(ctx context.Context, c *console.Console) error {
	users, err := readUsers(i.file)
	if err != nil {
		return err
	}

	for n, user := range users {
		if ctx.Err() != nil {
			c.Warnf("Stopped after %d users. Run the command again to import the rest.", n)

			return nil
		}

		if err := db.Table("users").Insert(ctx, user); err != nil {
			return err
		}
	}

	return nil
}
```

<a name="handling-signals"></a>
### Controlar sinais do sistema

Uma exclusão em lotes pode precisar concluir a página atual antes de parar. Declare os sinais em `Signals` e leia `c.Signals` entre lotes. Ao assumir essa responsabilidade, o comando precisa decidir quando terminar e qual código devolver. Um segundo Ctrl+C também passa pelo tratamento escolhido. Perguntas interativas ainda são interrompidas pelo cancelamento.

```go
func (*PrunePosts) Signals() []os.Signal { return []os.Signal{os.Interrupt, syscall.SIGTERM} }

func (p *PrunePosts) Run(ctx context.Context, c *console.Console) error {
	for {
		var ids []int64
		err := db.Table("posts").WhereNull("published_at").OrderBy("id").Limit(100).Pluck(ctx, "id", &ids)
		if err != nil || len(ids) == 0 {
			return err
		}
		if _, err := db.Table("posts").WhereIn("id", ids).Delete(ctx); err != nil {
			return err
		}

		select {
		case <-c.Signals:
			c.Warn("Stopped. Run the command again to delete the rest.")

			return console.Exit(130)
		default:
		}
	}
}
```

<a name="long-running-commands"></a>
### Comandos que permanecem ativos

Um processo que acompanha novidades indefinidamente deve observar o contexto com `select`. Implemente `LongRunning` para evitar que o rastreamento mantenha uma operação aberta por toda a vida do processo. Se o trabalho é apenas periódico, avalie um comando curto iniciado pelo agendador.

```go
func (*WatchFeeds) Run(ctx context.Context, c *console.Console) error {
	ticker := time.NewTicker(5 * time.Minute)
	defer ticker.Stop()

	for {
		if err := refreshFeeds(ctx); err != nil {
			return err
		}

		select {
		case <-ctx.Done():
			return nil
		case <-ticker.C:
		}
	}
}
```

```go
func (*WatchFeeds) LongRunning() bool { return true }
```

<a name="background-work"></a>
## Trabalho em segundo plano

`laravel.Background` pode iniciar uma chamada externa enquanto o comando termina outras etapas. Ao encerrar, o programa espera até `SERVER_SHUTDOWN_TIMEOUT`, cujo padrão é 20 segundos. Falhas dessas tarefas aparecem nos registros, sem alterar o código de saída. Se o sucesso do comando depender da chamada, aguarde seu resultado explicitamente.

```go
func (*AnnouncePost) Run(ctx context.Context, c *console.Console) error {
	post, err := model.Find[models.Post](ctx, c.Args[0])
	if err != nil {
		return err
	}

	laravel.Background(ctx, func(ctx context.Context) error {
		return webhooks.PostPublished(ctx, post)
	})

	c.Info("Announcing the post.")

	return nil
}
```

<a name="testing-commands"></a>
## Testar a experiência no terminal

Crie um cliente com `laraveltest.New` e execute `Command` com os argumentos que viriam depois de `go run .`. Para argumentos separados, use `CommandArgs`. Confira mensagens normais, erros e código de saída com as asserções correspondentes.

Simule respostas com `laraveltest.Answer` e sinais com `laraveltest.Signal`. Inclua casos de argumentos inválidos e execução sem interação. Ao testar a geração de chave, prefira `--show` para preservar o arquivo de ambiente. Teste as rotas com o cliente HTTP em vez de deixar um servidor permanente no teste.

```go
package feature_test

import (
	"testing"

	"github.com/laravel/go-framework/date"
	"github.com/laravel/go-framework/db"

	"app/tests"
)

func TestPruningDeletesOnlyStaleDrafts(t *testing.T) {
	client := tests.New(t)
	now := date.Now(client.Context())

	err := db.Table("posts").Insert(client.Context(),
		db.Values{"title": "Old draft", "updated_at": now.AddDate(0, -2, 0)},
		db.Values{"title": "Older draft", "updated_at": now.AddDate(0, -3, 0)},
		db.Values{"title": "New draft", "updated_at": now},
	)
	if err != nil {
		t.Fatal(err)
	}

	client.Command("posts:prune --days=30").
		AssertSuccessful().
		AssertOutputContains("Deleted 2 drafts.")

	client.AssertDatabaseMissing("posts", db.Values{"title": "Old draft"})
	client.AssertDatabaseHas("posts", db.Values{"title": "New draft"})
}
```

```go
client.Command("posts:prune --days=0").
	AssertFailed().
	AssertErrorOutputContains("Pass at least one day.")
```

```go
client.CommandArgs([]string{"posts:publish", "42"}).AssertSuccessful()
```

```go
client.Command("user:create",
	laraveltest.Answer("What is the user's name?", "Taylor"),
	laraveltest.Answer("Choose a password", "secret-password"),
	laraveltest.Answer("Create the user?", "yes"),
).AssertSuccessful()
```

```go
client.Command("posts:prune", laraveltest.Signal(os.Interrupt)).
	AssertExitCode(130).
	AssertErrorOutputContains("Stopped.")
```
