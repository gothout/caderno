<a name="introduction"></a>
## Quando a aplicação precisa de outro programa

Um site de vídeos pode chamar o FFmpeg para gerar miniaturas. O pacote `process` coordena o programa externo com o contexto da aplicação. Em um handler, passe a requisição. Em comandos e jobs, use o contexto recebido. Essa integração também permite substituir a execução por resultados simulados em testes.

<a name="running-processes"></a>
## Executar e esperar

`process.Run` recebe o contexto, o nome do executável e cada argumento separado. O programa recebe os argumentos sem interpretação por um shell. Examine `ExitCode`, `Output` e `ErrorOutput` no resultado. Um código zero indica sucesso. Se a saída representar dados binários, como uma imagem, preserve os bytes ao salvar.

```go
package deploys

import (
	"github.com/laravel/go-framework/process"
	"github.com/laravel/go-framework/web"
)

func Show(r *web.Request) *web.Response {
	res, err := process.Run(r, "git", "log", "-1", "--format=%h %s")
	if err != nil {
		return web.Fail(err)
	}

	return web.Text(res.Output)
}
```

<a name="failed-processes"></a>
### Tratar saídas inesperadas

Um código diferente de zero pode ter significado próprio. Por exemplo, um programa de busca pode indicar que não encontrou nenhuma linha. Quando a operação exige código zero, use `EnsureSuccessful`. A falha então produz `process.ExitError` com o resultado.

Diferencie um programa ausente, um limite de tempo atingido e um cancelamento do contexto. `errors.Is` e `errors.As` permitem dar uma orientação apropriada a cada situação.

```go
package commands

import (
	"context"

	"github.com/laravel/go-framework/console"
	"github.com/laravel/go-framework/process"
)

// Deploy pulls the latest code.
type Deploy struct{}

func (*Deploy) Name() string        { return "deploy" }
func (*Deploy) Description() string { return "Pull the latest code" }

func (*Deploy) Run(ctx context.Context, c *console.Console) error {
	_, err := process.EnsureSuccessful().Run(ctx, "git", "pull")

	return err
}
```

```text
process: `git pull` failed with exit code 1

Error output:
fatal: not a git repository (or any of the parent directories): .git
```

```go
res, err := process.EnsureSuccessful().Run(r, "convert", path, "thumbnail.png")

var failed *process.ExitError
switch {
case errors.Is(err, exec.ErrNotFound):
	return web.Text("ImageMagick isn't installed.").WithStatus(http.StatusServiceUnavailable)
case errors.As(err, &failed) && failed.Result.ExitCode == 1:
	return web.Text("That image can't be converted.").WithStatus(http.StatusUnprocessableEntity)
case err != nil:
	return web.Fail(err)
}
```

<a name="shell-commands"></a>
### Quando usar um shell

`Shell` oferece recursos como encadear programas, redirecionar saída e expandir padrões. O interpretador varia entre sistemas. Use esse modo apenas para linhas conhecidas e controladas pela aplicação. Para passar um nome de arquivo escolhido pela pessoa, use `Run` com argumentos individuais e valide o destino.

```go
res, err := process.Shell(r, "cat storage/logs/*.log | grep -c ERROR")
```

<a name="process-options"></a>
## Reutilizar opções

As opções que precedem `Run` produzem uma nova configuração. Monte uma base comum para os importadores e, em cada execução, passe o conjunto de dados correspondente. Uma mudança feita para um importador não altera o comportamento do outro.

```go
importer := process.Dir("scripts").
	Timeout(2*time.Minute).
	Env("IMPORT_PATH", "storage/imports")

users, err := importer.Run(ctx, "bash", "import.sh", "users")
posts, err := importer.Run(ctx, "bash", "import.sh", "posts")
```

<a name="working-directory"></a>
### Diretório de trabalho

Por padrão, o processo começa na pasta base da aplicação. Para executar o build de uma interface em um subdiretório, use `Dir` com o caminho relativo. Também é possível escolher um caminho absoluto. Se um arquivo parecer ausente, confira o diretório a partir do qual o programa o procura.

```go
res, err := process.Dir("frontend").Run(ctx, "npm", "run", "build")

res, err = process.Dir("/tmp/builds").Run(ctx, "git", "status")
```

<a name="timeouts"></a>
### Prazo total e tempo ocioso

O prazo inicial de execução é 60 segundos. Ajuste-o com `Timeout`. O valor zero remove esse limite. `IdleTimeout` permite encerrar um processo que passou tempo demais sem emitir saída. Ao receber `process.TimeoutError`, examine o resultado parcial e o campo `Idle` para entender qual prazo foi atingido.

```go
res, err := process.Timeout(10*time.Minute).
	IdleTimeout(30*time.Second).
	Run(ctx, "bash", "import.sh")
```

<a name="environment-variables"></a>
### Controlar as variáveis recebidas

Um processo herda o ambiente da aplicação, inclusive valores vindos de `.env`. Use `Env` para definir opções e `UnsetEnv` para retirar um valor. Quando a ferramenta precisa apenas de poucas configurações, comece com `WithoutInheritingEnv` e informe explicitamente as variáveis necessárias, inclusive `PATH` se ela precisar localizar outros programas.

```go
res, err := process.Env("IMPORT_PATH", "storage/imports").
	Env("BATCH_SIZE", "500").
	UnsetEnv("AWS_SECRET_ACCESS_KEY").
	Run(ctx, "bash", "import.sh")
```

```go
res, err := process.WithoutInheritingEnv().
	Env("NODE_ENV", "production").
	Env("PATH", "/usr/local/bin:/usr/bin:/bin").
	Run(ctx, "node", "render.js")
```

<a name="input"></a>
### Oferecer a entrada padrão

`Input` envia texto à entrada padrão e a fecha ao terminar. Isso serve, por exemplo, para contar linhas sem criar um arquivo temporário. Quando não há entrada configurada, o programa recebe uma entrada vazia.

```go
res, err := process.Input("Taylor\nAbigail\n").Run(r, "wc", "-l")
```

<a name="process-output"></a>
## Acompanhar o que o processo escreve

Passe um `io.Writer` a `Stdout` e outro a `Stderr` para acompanhar progresso e diagnósticos durante a execução. Uma importação longa pode produzir muita saída. `Quietly` evita acumular essa saída no resultado em memória, mantendo a entrega aos escritores configurados.

```go
func (*Build) Run(ctx context.Context, c *console.Console) error {
	_, err := process.Stdout(c.Stdout()).
		Stderr(c.Stderr()).
		Timeout(10*time.Minute).
		EnsureSuccessful().
		Run(ctx, "npm", "run", "build")

	return err
}
```

```go
dump, err := os.Create(config.From(ctx).App.StoragePath("backups", "database.sql"))
if err != nil {
	return err
}
defer dump.Close()

_, err = process.Stdout(dump).Quietly().Timeout(0).EnsureSuccessful().Run(ctx, "pg_dump", "forge")
```

<a name="starting-processes"></a>
## Iniciar e aguardar depois

`Start` devolve um processo em execução. Faça o restante do trabalho que independe dele e obtenha o resultado com `Wait`. O identificador fica disponível em `PID`. Use `Done` em um `select` quando precisar coordená-lo com outros acontecimentos. O contexto continua determinando a duração do processo.

```go
importing, err := process.Timeout(0).Start(ctx, "bash", "import.sh")
if err != nil {
	return err
}

// Do other work while the import runs...

res, err := importing.Wait()
```

<a name="reading-output-as-it-arrives"></a>
### Consumir trechos de saída

Percorra `Chunks` para reagir às mensagens conforme chegam. Uma linha pode atravessar dois trechos e um mesmo trecho pode conter várias linhas. Se o programa escrever uma atualização por linha, mantenha o texto incompleto até receber a próxima quebra.

```go
importing, err := process.Timeout(0).Start(ctx, "bash", "import.sh")
if err != nil {
	return err
}

for chunk := range importing.Chunks(ctx) {
	// Record the progress in chunk...
}

res, err := importing.Wait()
```

<a name="waiting-for-output"></a>
### Esperar um sinal de prontidão

Um servidor de teste pode continuar em execução depois de anunciar que está pronto. `WaitUntil` entrega a saída a uma função que decide quando prosseguir. Um texto dividido em dois trechos pode escapar de uma comparação simples. Para mensagens extensas, junte os trechos antes de comparar.

```go
server, err := process.Timeout(0).Start(ctx, "node", "bootstrap/ssr/app.js")
if err != nil {
	return err
}

ready, cancel := context.WithTimeout(ctx, 10*time.Second)
defer cancel()

if !server.WaitUntil(ready, func(chunk string) bool { return strings.Contains(chunk, "Listening") }) {
	_, err := server.Stop(time.Second)

	return errors.Join(errors.New("the SSR server didn't start"), err)
}
```

<a name="signals-and-stopping"></a>
### Solicitar o encerramento

`Stop` recebe um intervalo de tolerância para a limpeza do programa. Em Unix, envia SIGTERM e encerra o processo à força caso o prazo termine. Confira o resultado com `Wait`. Use `Signal` para outros sinais suportados e considere como a ferramenta administra os processos que ela própria iniciou.

```go
res, err := server.Stop(10 * time.Second)
```

```go
err := server.Signal(syscall.SIGUSR2)
```

<a name="concurrent-processes"></a>
## Executar várias ferramentas

Quando duas importações são independentes, inicie cada uma em sua goroutine e espere os resultados. Se uma falha tornar o restante inútil, compartilhe um contexto cancelável. Registre qual processo falhou para preservar o diagnóstico da operação original.

```go
var users, posts *process.Result
var usersErr, postsErr error
var imports sync.WaitGroup
imports.Go(func() {
	users, usersErr = process.EnsureSuccessful().Run(ctx, "bash", "import-users.sh")
})
imports.Go(func() {
	posts, postsErr = process.EnsureSuccessful().Run(ctx, "bash", "import-posts.sh")
})
imports.Wait()

if err := errors.Join(usersErr, postsErr); err != nil {
	return err
}
```

<a name="logging"></a>
## Identificar execuções lentas

Com `LOG_LEVEL=debug`, o registro de conclusão mostra programa, código de saída e duração em milissegundos. Os argumentos ficam de fora porque podem carregar informações privadas. Evite imprimir a linha de comando completa por conta própria.

<a name="testing"></a>
## Isolar o sistema operacional nos testes

`processtest.New` registra as chamadas sem executar os programas. Assim, o teste de uma miniatura pode rodar em uma máquina sem FFmpeg. Faça a aplicação usar o contexto do cliente. Quem chama `os/exec` diretamente contorna a simulação fornecida pelo framework.

```go
package feature_test

import (
	"testing"

	"github.com/laravel/go-framework/processtest"

	"app/tests"
)

func TestImportingRunsTheScript(t *testing.T) {
	client := tests.New(t)
	processes := processtest.New(client)

	client.Post("/imports", nil).AssertOK()

	processes.AssertRan("bash import.sh")
}
```

<a name="faking-results"></a>
### Preparar resultados conhecidos

Use `Respond` com o padrão da linha de comando e o resultado esperado. A primeira regra compatível vence. Com `NewSequence`, simule falhas temporárias antes do sucesso. `AnswerFunc` permite escolher a resposta pelos argumentos. Verifique também se a aplicação interpreta corretamente a saída comum e os diagnósticos.

```go
processes := processtest.New(client).
	Respond("git rev-parse *", processtest.Result{Output: "a1b2c3\n"}).
	Respond("bash import.sh", processtest.Result{Output: "Importing...\n", ErrorOutput: "No such file\n", ExitCode: 1}).
	Respond("ls *", processtest.NewSequence(processtest.Result{Output: "first\n"}, processtest.Result{Output: "second\n"})).
	Respond("wc -l", processtest.AnswerFunc(func(cmd *process.Command) processtest.Answer {
		return processtest.Result{Output: fmt.Sprintf("%d\n", strings.Count(cmd.Input, "\n"))}
	}))
```

<a name="faking-failures"></a>
### Simular falta do programa e demora

`TimedOut` reproduz uma execução que ultrapassou o prazo e pode carregar os dados parciais. `FailedToStart` modela uma falha antes mesmo de começar, como um executável ausente. Verifique a orientação exibida em cada caso e se o restante da operação foi preservado.

```go
processes := processtest.New(client).
	Respond("ffmpeg *", processtest.TimedOut(processtest.Result{Output: "frame=120\n"})).
	Respond("convert *", processtest.FailedToStart(exec.ErrNotFound)).
	Respond("rsync *", processtest.NewSequence(processtest.TimedOut(processtest.Result{}), processtest.Result{}))
```

<a name="preventing-stray-processes"></a>
### Detectar execuções imprevistas

Por padrão, uma chamada sem regra recebe um sucesso vazio. Ative `PreventStrayProcesses` para transformá-la em `process.ErrNotFaked`. Isso faz o teste perceber quando o código passa a chamar outra ferramenta ou muda um argumento importante.

```go
processes := processtest.New(client).
	Respond("git *", processtest.Result{}).
	PreventStrayProcesses()
```

<a name="available-assertions"></a>
### Conferir os comandos executados

Verifique a linha exata quando a chamada for simples. Para argumentos com espaços, compare a lista original de argumentos usando `AssertRanWhere`. A condição também pode examinar diretório, prazo, entrada e ambiente do processo. Use `Ran` para conferir todas as chamadas na ordem em que ocorreram.

```go
processes.AssertRan("git pull")
processes.AssertRanTimes("git pull", 1)
processes.AssertNotRan("git push")
processes.AssertRanInOrder("git pull", "bash import.sh")
processes.AssertNothingRan()
```

```go
processes.AssertRanWhere(func(cmd *process.Command) bool {
	return cmd.String() == "bash import.sh" && cmd.Timeout == 5*time.Minute
})
```

```go
processes.AssertRanWhere(func(cmd *process.Command) bool {
	return cmd.Program == "convert" && slices.Equal(cmd.Args, []string{"my photo.png", "thumbnail.png"})
})
```
