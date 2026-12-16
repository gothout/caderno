<a name="introduction"></a>
## O que volta para o navegador?

Depois de processar um pedido, o handler precisa informar o resultado. O valor `*web.Response` reúne um status, os headers e um possível corpo. Não confunda o status com o conteúdo. Uma operação pode terminar com sucesso sem precisar mostrar nada.

<a name="creating-responses"></a>
## Como escolher a resposta

Pense no próximo passo do cliente. Outra aplicação provavelmente quer dados em JSON. Uma pessoa que acabou de enviar um formulário pode precisar de uma nova página. Um relatório pode chegar como arquivo.

<a name="text-and-json"></a>
### Texto e JSON

`web.Text` devolve texto simples. `web.JSON` serializa o valor e indica `application/json` no Content-Type. Os campos exportados de uma struct entram no resultado conforme as tags `json`. Antes de enviar um model inteiro, confira se todos os dados podem ser públicos.

```go
return web.Text("Hello World")
```

```go
package posts

import (
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(post)
}
```

```go
return web.JSON(map[string]any{"status": "ok", "version": "1.0.0"})
```

<a name="html"></a>
### HTML pronto

`web.View` combina dados com um template. `web.HTML` envia diretamente uma string em HTML. Reserve essa opção a conteúdo confiável e escape valores que vieram de pessoas usando o sistema. A view faz o tratamento dos valores conforme o contexto.

```go
return web.View("posts.show", post)
```

```go
return web.HTML(terms)
```

<a name="inertia"></a>
### Renderização com Inertia

Com `inertia.Render`, o handler escolhe um componente e envia as props. A página pode ser implementada com Vue, React ou Svelte. Leia [Inertia](inertia.md) para ver como a primeira visita difere da navegação interna.

```go
package posts

import (
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Posts/Show", inertia.Props{"post": post})
}
```

<a name="created-and-no-content"></a>
### 201 e 204

Ao criar um registro, `web.Created` permite devolver status 201 e o conteúdo criado. Quando uma exclusão termina e não há nada para enviar de volta, use `web.NoContent`. O status 204 indica ao cliente que ele não deve tentar ler um corpo JSON.

```go
return web.Created(post)

return web.NoContent()
```

<a name="status-codes-and-headers"></a>
### Status e headers

O padrão em muitas respostas é 200. Use `WithStatus` para indicar um resultado diferente, como 202 para um processamento aceito. `WithHeader` define um header. Quando precisar de vários valores com o mesmo nome, use `Header.Add`. Para encerrar com um erro HTTP, veja `web.Abort`.

```go
import "net/http"

return web.JSON(post).
	WithStatus(http.StatusAccepted).
	WithHeader("X-Post-Version", "2")
```

```go
return web.Abort(http.StatusServiceUnavailable).WithHeader("Retry-After", "60")
```

<a name="cookies"></a>
### Como enviar cookies

`WithCookie` inclui a preferência que o navegador deve guardar. `WithoutCookie` orienta o navegador a remover o cookie. Pense no momento em que a pessoa muda ou limpa sua escolha de tema.

```go
import "github.com/laravel/go-framework/cookie"

return web.Back().WithCookie(cookie.Forever("theme", "dark"))

return web.Back().WithoutCookie("theme")
```

<a name="redirects"></a>
## Redirecionamentos

Depois de salvar um formulário, `web.Redirect` pode indicar a página de destino. A próxima visita usa o endereço novo. `web.Back` ajuda a retornar à página de origem. Continue usando `web.Fail` para tratar falhas de validação.

```go
return web.Redirect("/dashboard")

return web.Back()
```

<a name="redirecting-to-routes"></a>
### Rotas com nome

Com `web.RedirectRoute` você escolhe um destino pelo nome registrado. `WithFragment` acrescenta a seção relevante. Um comentário publicado no post 42 pode levar a pessoa diretamente a `/posts/42#comments`.

```go
return web.RedirectRoute("posts.show", "post", post.ID)
```

```go
return web.RedirectRoute("posts.show", "post", post.ID).WithFragment("comments")
```

<a name="redirecting-with-flashed-session-data"></a>
### Uma mensagem na próxima página

`With` grava uma informação temporária na sessão. Esse recurso, conhecido como flash, serve para mensagens como “Cadastro concluído”. `WithInput` preserva valores para a próxima visita. A rota precisa ter o middleware de sessão.

```go
return web.RedirectRoute("profile.edit").With("status", "Profile saved.")
```

```go
import "github.com/laravel/go-framework/session"

status, _ := session.Value[string](r.Session(), "status")
```

```go
return web.Back().WithInput(r.All()).With("error", "That email is taken.")
```

<a name="redirecting-to-the-intended-page"></a>
### Como voltar ao destino original

Uma pessoa abre um relatório privado e é enviada ao login. Depois da autenticação, `auth.RedirectIntended` tenta levá-la ao endereço que ela queria visitar. Informe um destino padrão para quem abriu o login por conta própria.

```go
import "github.com/laravel/go-framework/auth"

// Log the user in...

return auth.RedirectIntended("/dashboard")
```

<a name="redirect-status-codes"></a>
### Qual status usar no redirecionamento

302 indica mudança temporária. 301 significa que o endereço mudou de forma permanente. 303 orienta o cliente a fazer uma leitura no destino. Isso é útil depois de ações de alteração para evitar repetir a mesma escrita.

```go
return web.Redirect("/pricing").WithStatus(http.StatusMovedPermanently)
```

<a name="files"></a>
## Arquivos controlados pelo servidor

Uma fatura contém dados pessoais. Guarde-a fora de uma pasta pública e verifique a permissão no handler antes de montar a resposta. Assim a decisão sobre quem pode abrir o arquivo fica no servidor.

<a name="file-downloads"></a>
### Download

`web.Download` pede ao navegador que salve o arquivo. O nome sugerido pode ser diferente daquele usado no disco. Um nome vazio permite usar o padrão.

```go
return web.Download("storage/reports/q3.pdf", "Q3 Report.pdf")
```

<a name="file-responses"></a>
### Como abrir no navegador

`web.File` entrega o arquivo para exibição quando o navegador reconhece o tipo. Um arquivo ausente pode resultar em 404. Para remover um temporário, espere `r.OnFinish`. Os helpers `web.DiskFile` e `web.DiskDownload` também trabalham com discos de armazenamento configurados. Evite transformar um valor recebido na URL em caminho sem validação.

```go
return web.File("storage/reports/summary.pdf")
```

```go
return web.File(fmt.Sprintf("storage/avatars/%d", user.ID)).WithHeader("Content-Type", "image/png")
```

```go
r.OnFinish(func() { os.Remove(path) })

return web.Download(path, "export.zip")
```

```go
return web.DiskDownload(storage.From(r), "invoices/2026-11.pdf", "invoice.pdf")
```

<a name="downloads-of-generated-content"></a>
### Downloads gerados na hora

Se os dados já vêm de um `io.Reader`, `web.Attachment` envia o conteúdo com um nome para download. Para gerar um relatório em partes à medida que a pessoa baixa, use `web.StreamDownload`.

```go
return web.Attachment("users.csv", strings.NewReader(csv))
```

```go
package invoices

import (
	"net/http"

	"github.com/laravel/go-framework/web"
)

func Download(r *web.Request) *web.Response {
	request, err := http.NewRequestWithContext(r, http.MethodGet, "https://billing.example.com/invoices/7.pdf", nil)
	if err != nil {
		return web.Fail(err)
	}

	invoice, err := http.DefaultClient.Do(request)
	if err != nil {
		return web.Fail(err)
	}

	return web.Attachment("invoice.pdf", invoice.Body)
}
```

<a name="streamed-responses"></a>
## Streaming

Streaming é começar a entregar uma resposta enquanto o restante ainda está sendo produzido. `web.Stream` recebe o código que escreve os pedaços. Defina o Content-Type antes de começar e observe o cancelamento para parar se o cliente sair. No front-end, os pacotes de streaming para Vue e React têm `useStream` para consumir esse fluxo.

```go
package posts

import (
	"encoding/csv"
	"io"
	"strconv"

	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Export(r *web.Request) *web.Response {
	posts := model.Query[models.Post]().LazyByID(r, 1000)

	return web.Stream(func(w io.Writer) error {
		rows := csv.NewWriter(w)
		for post, err := range posts {
			if err != nil {
				return err
			}
			if err := rows.Write([]string{strconv.FormatInt(post.ID, 10), post.Title}); err != nil {
				return err
			}
		}

		rows.Flush()

		return rows.Error()
	}).WithHeader("Content-Type", "text/csv")
}
```

```go
return web.StreamDownload("posts.csv", func(w io.Writer) error {
	// Write the rows...

	return nil
})
```

```shell
npm install @laravel/stream-react
```

```tsx
import { useStream } from "@laravel/stream-react";

export default function Deploy() {
    const { data, isFetching, isStreaming, send } = useStream("/deploy");

    return (
        <div>
            <pre>{data}</pre>
            {isFetching && <p>Connecting...</p>}
            <button onClick={() => send({})} disabled={isStreaming}>
                Deploy
            </button>
        </div>
    );
}
```

<a name="streamed-json-responses"></a>
### JSON em partes

Para exportar uma lista grande, `web.StreamJSON` pode percorrer um iterador, como `LazyByID`, e enviar um item por vez. O consumidor recebe um array JSON. Para uma resposta com várias chaves, veja `web.JSONStream`. No front-end, procure `useJsonStream`.

```go
package users

import (
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	return web.StreamJSON(model.Query[models.User]().LazyByID(r, 500)) // [{"id":1,...},...]
}
```

```go
return web.JSONStream[models.User]{
	Items: model.Query[models.User]().LazyByID(r, 500),
	Key:   "users",
}.Response() // {"users":[{"id":1,...},...]}
```

```tsx
import { useJsonStream } from "@laravel/stream-react";

type User = {
    id: number;
    name: string;
};

export default function Users() {
    const { data, send } = useJsonStream<{ users: User[] }>("/users");

    return (
        <div>
            <ul>
                {data?.users.map((user) => (
                    <li key={user.id}>{user.name}</li>
                ))}
            </ul>
            <button onClick={() => send({})}>Load Users</button>
        </div>
    );
}
```

<a name="event-streams"></a>
### Eventos do servidor

Um event stream mantém a conexão aberta e envia atualizações do servidor para o navegador. Use `web.Events` com valores `web.Event`. O campo `Name` identifica o tipo de atualização e `Data` leva os dados. Observe `r.Done()` para encerrar quando a pessoa sair. Em Vue ou React, `useEventStream` ajuda a receber os eventos.

```go
package posts

import (
	"time"

	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Count(r *web.Request) *web.Response {
	return web.Events(func(yield func(web.Event) bool) {
		ticker := time.NewTicker(5 * time.Second)
		defer ticker.Stop()

		for {
			count, err := model.Query[models.Post]().Count(r)
			if err != nil || !yield(web.Event{Name: "count", Data: count}) {
				return
			}

			select {
			case <-r.Done():
				return
			case <-ticker.C:
			}
		}
	})
}
```

```go
yield(web.Event{Name: "post-published", Data: web.Partial{View: "posts.row", Data: post}})
```

```tsx
import { useEventStream } from "@laravel/stream-react";

export default function Progress() {
    const { message } = useEventStream("/progress");

    return <div>{message}</div>;
}
```

<a name="responses-of-your-own"></a>
## Respostas reutilizáveis

Se vários handlers aceitam um pedido para processamento posterior, crie uma função que devolve `*web.Response` com o mesmo formato e status 202. Cada handler ainda pode acrescentar headers ou cookies. Isso evita que cada tela interprete um formato diferente para a mesma situação.

```go
package responses

import (
	"net/http"

	"github.com/laravel/go-framework/web"
)

// Accepted answers a request whose work was queued.
func Accepted(value any) *web.Response {
	return web.JSON(value).WithStatus(http.StatusAccepted)
}
```

<a name="testing"></a>
## Como testar o resultado

Faça a requisição com o cliente de teste da aplicação. Confira o status e a parte relevante do corpo, o destino de um redirecionamento ou o header de um arquivo. `AssertSee` ajuda a conferir se o texto esperado apareceu na página.

```go
package feature_test

import (
	"net/url"
	"testing"

	"app/tests"
)

func TestSavingTheProfileRedirectsBack(t *testing.T) {
	client := tests.New(t)

	client.Post("/profile", url.Values{"name": {"Taylor"}}).
		AssertRedirect("/profile").
		AssertSessionHas("status", "Profile saved.")

	client.Get("/api/users/1").
		AssertOK().
		AssertHeader("Content-Type", "application/json").
		AssertJSONPath("name", "Taylor")
}
```
