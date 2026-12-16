<a name="introduction"></a>
## Como lembrar uma visita

O navegador pede uma página e depois outra. O protocolo HTTP trata cada pedido separadamente. Uma sessão permite reconhecer o mesmo visitante entre esses pedidos. O middleware `StartSession` carrega a sessão no começo e a salva no fim. Isso faz parte do grupo web. A API começa sem sessão.

<a name="configuration"></a>
### Onde os dados ficam

O arquivo `.env.example` do projeto inicial seleciona `database`. Quando `SESSION_DRIVER` não está definido, o framework usa `cookie`. Esse detalhe explica por que dois projetos com o mesmo código podem guardar as sessões em lugares diferentes.

O driver `cookie` guarda os dados criptografados no navegador. O limite de cerca de 4 KB inclui os valores recuperados de formulários. `file` usa `storage/framework/sessions`. `database` e `redis` permitem compartilhar o estado entre servidores. `memory` mantém os dados só durante a vida do processo e é útil em testes.

`SESSION_LIFETIME` começa em 120 minutos de inatividade. `SESSION_ENCRYPT` controla a criptografia em armazenamento, enquanto o driver de cookie sempre criptografa. Ajuste `SESSION_DOMAIN` para o domínio desejado, `SESSION_CONNECTION` para a conexão e `SESSION_TABLE` para a tabela.

<a name="the-database-session-table"></a>
### Tabela de sessões

O driver `database` usa a tabela `sessions`. Prepare a estrutura com as migrations, confira se a aplicação tem acesso a ela e planeje a limpeza de sessões expiradas. Em servidores diferentes, todos precisam enxergar a mesma base.

```shell
go run . make:migration create_sessions_table
```

```go
// database/migrations/2026_11_10_000000_create_sessions_table.go
package migrations

import (
	"context"

	"github.com/laravel/go-framework/schema"
)

func createSessionsTable(ctx context.Context) error {
	return schema.Create(ctx, "sessions", func(table *schema.Blueprint) {
		table.String("id").Primary()
		table.BigInteger("user_id").Nullable().Index()
		table.String("ip_address").Length(45).Nullable()
		table.Text("user_agent").Nullable()
		table.LongText("payload")
		table.Integer("last_activity").Index()
	})
}
```

```ini
SESSION_DRIVER=database
```

<a name="redis-sessions"></a>
### Sessões em Redis

O Redis permite consultar a mesma sessão em várias instâncias e remover chaves vencidas conforme seu tempo de vida. Configure a conexão usada pelo driver. Por padrão, ele usa a conexão `default`.

```ini
SESSION_DRIVER=redis
```

<a name="interacting-with-the-session"></a>
## Como acessar

O handler recupera a sessão com `r.Session()`. Se o mesmo código atende uma página e uma API, `r.HasSession()` permite verificar se a sessão está disponível antes de usá-la. Um exemplo simples é lembrar o idioma escolhido numa visita.

```go
package locale

import (
	"github.com/laravel/go-framework/session"
	"github.com/laravel/go-framework/web"
)

func Update(r *web.Request) *web.Response {
	r.Session().Put("locale", r.String("locale"))

	return web.Back()
}

func Show(r *web.Request) *web.Response {
	locale, ok := session.Value[string](r.Session(), "locale")
	if !ok {
		locale = "en"
	}

	return web.JSON(map[string]string{"locale": locale})
}
```

<a name="retrieving-data"></a>
### Como ler e retirar valores

Os dados são armazenados em JSON. Para recuperar um tipo conhecido, prefira `session.Value`. `Get` entrega um valor genérico e números podem voltar como `float64`. `Pull` lê e remove no mesmo passo. Isso é útil quando um valor deve ser consumido uma única vez.

```go
visits, ok := session.Value[int](r.Session(), "visits")

cart, ok := session.Value[store.Cart](r.Session(), "cart")
```

```go
s := r.Session()

s.Get("status")    // any
s.Has("status")    // true when the key holds a value other than nil
s.Exists("status") // true when the key is present, even when its value is nil
s.All()            // a copy of everything in the session
```

```go
intended, _ := r.Session().Pull("url.intended").(string)
```

<a name="storing-data"></a>
### Como gravar

Use `Put` com uma chave e um valor que possa ser representado em JSON. Escolha nomes claros. Uma chave como `cart.items` ajuda a evitar colisões, mas não confunda o texto da chave com uma consulta automática a campos de um objeto.

```go
r.Session().Put("locale", "fr")
r.Session().Put("cart.items", []string{"keyboard", "mouse"})
```

<a name="flash-data"></a>
### Mensagens temporárias com flash

`Flash` guarda um dado para a próxima requisição, como a mensagem de uma operação concluída. `With` facilita esse uso no redirecionamento. `Reflash` estende todos os dados temporários e `Keep` prolonga apenas os escolhidos. `Now` vale para o pedido atual.

```go
package posts

import "github.com/laravel/go-framework/web"

func Store(r *web.Request) *web.Response {
	// Create the post...

	r.Session().Flash("status", "Post published!")

	return web.Redirect("/posts")
}
```

```go
return web.Redirect("/posts").With("status", "Post published!")
```

```go
s := r.Session()

s.Reflash()
s.Keep("status", "error")

s.Now("status", "Post published!")
```

<a name="deleting-data"></a>
### Como limpar

Use `Forget` para apagar uma ou mais chaves. `Flush` limpa todos os valores. Antes de limpar a sessão inteira, pense nas outras páginas que dependem dela. Remover um filtro da busca não deveria apagar preferências sem relação com a busca.

```go
r.Session().Forget("coupon", "cart.items")

r.Session().Flush()
```

<a name="regenerating-the-session-id"></a>
### Renovação do identificador

Ao entrar numa conta, é importante trocar o identificador da sessão. `Regenerate` renova o ID. `Invalidate` também descarta dados. No fluxo de saída, consulte `auth.Logout`. Se precisar revogar sessões pelo servidor, escolha um armazenamento que o servidor consiga invalidar.

```go
r.Session().Regenerate()
```

```go
r.Session().Invalidate()
```

<a name="concurrent-requests"></a>
## Duas abas alterando a mesma sessão

Cada pedido lê um retrato inicial e grava a sessão inteira ao terminar. Se duas requisições ocorrerem juntas, a última gravação pode cobrir a anterior. Para um carrinho alterado por duas abas, prefira um banco com atualização transacional.

<a name="session-stores-of-your-own"></a>
## Um armazenamento próprio

Implemente `session.Store` quando precisar guardar os dados em outro serviço. O driver recebe o ID e os bytes e cuida da leitura, gravação, expiração e remoção. Confira `write.Existing` para não recriar uma sessão que acabou de ser invalidada. Registre o driver no início da aplicação e reutilize o contexto para acessar os serviços.

```go
package sessions

import (
	"context"
	"time"

	"github.com/laravel/go-framework/session"

	"app/store"
)

// A DynamoStore keeps sessions in a DynamoDB table.
type DynamoStore struct {
	Lifetime time.Duration
}

func (s DynamoStore) Read(ctx context.Context, id string) ([]byte, error) {
	return store.DynamoGet(ctx, "session:"+id)
}

func (s DynamoStore) Write(ctx context.Context, id string, payload []byte, write session.Write) error {
	if write.Existing {
		// A conditional write that fails when the item is gone...
		return store.DynamoPutIfExists(ctx, "session:"+id, payload, s.Lifetime)
	}

	return store.DynamoPut(ctx, "session:"+id, payload, s.Lifetime)
}

func (s DynamoStore) Destroy(ctx context.Context, id string) error {
	return store.DynamoDelete(ctx, "session:"+id)
}
```

```go
Middleware: func(m *laravel.Middleware, cfg *config.Config) {
	m.Replace(middleware.StartSession{
		Store: sessions.DynamoStore{Lifetime: cfg.Session.Lifetime},
	})
},
```

<a name="testing"></a>
## Como testar a continuidade

O cliente de teste reutiliza os cookies recebidos. Faça dois pedidos seguidos e confira se o segundo consegue ler a escolha feita no primeiro. `WithSession` monta o estado inicial. `AssertSessionHas` e `AssertSessionMissing` confirmam presença e ausência depois da operação.

```go
package feature_test

import (
	"net/url"
	"testing"

	"app/tests"
)

func TestPublishingAPostFlashesAStatus(t *testing.T) {
	client := tests.New(t)

	client.Post("/posts", url.Values{"title": {"Hello"}}).
		AssertRedirect("/posts").
		AssertSessionHas("status", "Post published!")

	client.Get("/posts").AssertSee("Post published!")
	client.Get("/posts").AssertDontSee("Post published!")
}
```

```go
func TestPlacingAnOrderUsesTheCoupon(t *testing.T) {
	client := tests.New(t)

	client.WithSession(map[string]any{"coupon": "WELCOME10"}).
		Post("/orders", url.Values{"product": {"42"}}).
		AssertSessionHas("status", "Order placed!").
		AssertSessionMissing("coupon")
}
```
