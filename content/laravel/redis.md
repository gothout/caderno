<a name="introduction"></a>
## Para que usar Redis

Dois processos atendem ao mesmo site. Se cada um contar as visitas só em memória, cada processo terá um total diferente. Redis oferece um endereço compartilhado para chaves e valores. `INCR` aumenta um contador no próprio servidor. O cliente Laravel Go também pode trabalhar com Valkey.

[redis.io](https://redis.io) · [redis.uptrace.dev](https://redis.uptrace.dev) · [Cache](cache.md#the-redis-store) · [Sessão](session.md#redis-sessions) · [Filas](queues.md#redis)

<a name="connections"></a>
## Onde conectar

`cfg.Redis.Connections` associa nomes a configurações. As conexões padrão e de cache podem usar bancos lógicos diferentes. Uma URL com o número no caminho já define a base. Use `rediss://` para TLS ou `unix://` para um socket local. Codifique caracteres especiais da senha na URL.

| Conexão | Servidor | Banco lógico padrão |
| --- | --- | --- |
| `default` | `REDIS_URL` ou `redis://127.0.0.1:6379` | `REDIS_DB` ou 0 |
| `cache` | `REDIS_URL` ou `redis://127.0.0.1:6379` | `REDIS_CACHE_DB` ou 1 |

```ini
REDIS_URL=rediss://app:p%40ss@redis.internal:6380
```

```go
// bootstrap/app.go
func configure(cfg *config.Config, env *config.Env) {
	cfg.Redis.Connections["reports"] = config.RedisConnection{
		URL: env.String("REDIS_REPORTS_URL", "redis://reports.internal:6379"),
		DB:  2,
	}
}
```

[laravel.com](https://laravel.com/cloud) · [Configuração](configuration.md#changing-laravels-configuration) · [Introdução ao banco de dados](database.md#using-more-than-one-database)

<a name="clusters"></a>
### Redis Cluster

Um `cluster` distribui chaves entre servidores. Configure os nós na lista `Cluster`. Um comando que trabalha com várias chaves pode precisar que elas estejam no mesmo grupo de distribuição. O trecho entre chaves em `{user:42}:name` e `{user:42}:email` faz as duas viajarem juntas.

```go
// bootstrap/app.go
func configure(cfg *config.Config, env *config.Env) {
	cfg.Redis.Connections["cache"] = config.RedisConnection{
		Cluster: []string{"redis://10.0.0.1:6379", "redis://10.0.0.2:6379"},
	}
}
```

[redis.io](https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/) · [Filas](queues.md#redis)

<a name="running-commands"></a>
## Enviar comandos

Escolha a conexão pelo nome com `redis.Connection`. O comando retorna um objeto cujo método `Result` fornece o valor e o erro.

```go
package posts

import (
	"fmt"

	"github.com/laravel/go-framework/redis"
	"github.com/laravel/go-framework/web"
)

func View(r *web.Request) *web.Response {
	id, err := r.PathInt("post")
	if err != nil {
		return web.Fail(err)
	}

	views, err := redis.Connection(r, "default").Incr(r, fmt.Sprintf("post:%d:views", id)).Result()
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(views)
}
```

O tipo depende do comando. `Get` lê texto, `Incr` retorna um inteiro e `LRange` produz uma lista. Diferencie `redis.Nil`, que pode indicar uma chave ausente, de uma falha de rede.

```go
name, err := redis.Connection(r, "default").Get(r, "user:42:name").Result()
if errors.Is(err, redis.Nil) {
	name = "Guest"
} else if err != nil {
	return web.Fail(err)
}
```

Ao gravar com `Set`, escolha o prazo de validade conforme o uso. Um cache de busca e uma configuração permanente têm necessidades diferentes.

```go
info, err := redis.Connection(r, "default").Do(r, "CLIENT", "INFO").Text()
```

[Cache](cache.md)

<a name="commands-and-jobs"></a>
### Comandos de console e jobs

Um `job` é uma tarefa que pode rodar fora da requisição. Sua função `Handle` também recebe contexto. Passe-o à conexão e a cada operação para que respeitem o cancelamento da tarefa.

```go
// commands/trending.go
package commands

import (
	"context"

	"github.com/laravel/go-framework/console"
	"github.com/laravel/go-framework/redis"
)

// ResetTrending clears the trending posts.
type ResetTrending struct{}

func (*ResetTrending) Name() string        { return "posts:reset-trending" }
func (*ResetTrending) Description() string { return "Clear the trending posts" }

func (*ResetTrending) Run(ctx context.Context, c *console.Console) error {
	return redis.Connection(ctx, "default").Del(ctx, "posts:trending").Err()
}
```

```go
func (j RecordView) Handle(ctx context.Context) error {
	return redis.Connection(ctx, "default").ZIncrBy(ctx, "posts:trending", 1, strconv.FormatInt(j.PostID, 10)).Err()
}
```

[Console](console.md) · [Filas](queues.md)

<a name="pipelines-and-transactions"></a>
## Pipelines e transações

Em vez de esperar uma ida e volta de rede por item, `Pipelined` envia um lote de comandos. Guarde os resultados para conferi-los após o envio.

```go
import goredis "github.com/redis/go-redis/v9"

func (*ResetViews) Run(ctx context.Context, c *console.Console) error {
	_, err := redis.Connection(ctx, "default").Pipelined(ctx, func(pipe goredis.Pipeliner) error {
		for id := 1; id <= 1000; id++ {
			pipe.Set(ctx, fmt.Sprintf("post:%d:views", id), 0, 0)
		}

		return nil
	})

	return err
}
```

Para executar o grupo com `MULTI` e `EXEC`, use `TxPipelined`. Essa sequência evita intercalação por outros clientes, mas erros de execução não desfazem automaticamente os demais comandos.

```go
func Visit(r *web.Request) *web.Response {
	var userVisits, totalVisits *goredis.IntCmd
	_, err := redis.Connection(r, "default").TxPipelined(r, func(tx goredis.Pipeliner) error {
		userVisits = tx.Incr(r, fmt.Sprintf("user:%d:visits", r.User[models.User]().ID))
		totalVisits = tx.Incr(r, "visits")

		return nil
	})
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]int64{"yours": userVisits.Val(), "total": totalVisits.Val()})
}
```

<a name="lua-scripts"></a>
### Scripts Lua

Quando a próxima decisão depende do valor acabado de ler, um script Lua pode fazer leitura, comparação e escrita no próprio servidor em uma operação atômica. Separe as chaves em `KEYS` e os parâmetros em `ARGV`. Evite scripts demorados.

```go
var countVisit = goredis.NewScript(`
local counter = redis.call("incr", KEYS[1])

if counter > 5 then
	redis.call("incr", KEYS[2])
end

return counter
`)

counter, err := countVisit.Run(r, redis.Connection(r, "default"), []string{"first-counter", "second-counter"}).Int64()
```

[redis.io](https://redis.io/docs/latest/develop/programmability/eval-intro/)

<a name="pubsub"></a>
## Pub/Sub

Um processo publica uma mensagem no canal de pedidos. Os assinantes conectados recebem o aviso. `Publish` envia e `Subscribe` acompanha canais definidos. Para uma família de canais, `PSubscribe` aceita padrões.

```go
message, err := json.Marshal(OrderShipped{ID: 42})
if err != nil {
	return web.Fail(err)
}

if err := redis.Connection(r, "default").Publish(r, "orders", message).Err(); err != nil {
	return web.Fail(err)
}
```

Uma mensagem enviada durante uma desconexão pode ser perdida. Se o trabalho precisa ser retomado, avalie uma fila persistente.

```go
func (*WatchOrders) Run(ctx context.Context, c *console.Console) error {
	subscription := redis.Connection(ctx, "default").Subscribe(ctx, "orders")
	defer subscription.Close()

	messages := subscription.Channel()
	for {
		select {
		case <-ctx.Done():
			return nil
		case message := <-messages:
			var order OrderShipped
			if err := json.Unmarshal([]byte(message.Payload), &order); err != nil {
				return err
			}

			// Handle the shipped order...
		}
	}
}
```

[Filas](queues.md)

<a name="blocking-commands"></a>
## Comandos que aguardam dados

`BLPOP` espera pela chegada de um item em uma lista. Enquanto espera, ocupa uma conexão. Limite a espera, considere o tamanho do pool e trate `redis.Nil` quando o prazo expirar.

```go
upload, err := redis.Connection(ctx, "default").BLPop(ctx, 5*time.Second, "uploads").Result()
```

<a name="lost-connections"></a>
## Queda da conexão

O cliente abre novas conexões e pode repetir um comando com falha de rede até três vezes. A resposta pode ter se perdido depois da gravação. Repetir um `SET` com o mesmo conteúdo costuma ser aceitável. Repetir `INCR` pode contar duas vezes.

<a name="adding-connections-at-runtime"></a>
## Registrar conexões em execução

Uma equipe pode ter um servidor próprio definido apenas depois do login. Use `redis.From` e `Add` para registrar uma conexão pelo nome. Inclua uma identificação estável da equipe no nome e reaproveite a conexão nas próximas chamadas.

```go
redis.From(ctx).Add("reports", config.RedisConnection{URL: team.RedisURL})

count, err := redis.Connection(ctx, "reports").DBSize(ctx).Result()
```

```go
redis.From(ctx).Add("warehouse:"+warehouse.Code, config.RedisConnection{Cluster: strings.Split(warehouse.RedisNodes, ",")})
```

<a name="testing"></a>
## Testar com Redis

Para conferir comandos reais, reserve uma base Redis exclusiva dos testes. Configure a conexão no cliente de teste, grave um valor conhecido e confira se o resultado da requisição corresponde ao que a aplicação leu.

```go
// tests/feature/views_test.go
package feature_test

import (
	"testing"

	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/laraveltest"
	"github.com/laravel/go-framework/redis"

	"app/bootstrap"
)

func TestAViewIsCounted(t *testing.T) {
	cfg := laraveltest.Config()
	cfg.Redis.Connections["default"] = config.RedisConnection{URL: "redis://127.0.0.1:6379", DB: 15}
	options := bootstrap.Options()
	options.Config = cfg

	client := laraveltest.New(t, options)
	ctx := client.Context()

	if err := redis.Connection(ctx, "default").FlushDB(ctx).Err(); err != nil {
		t.Fatal(err)
	}

	client.Post("/posts/42/views", nil).AssertOK().AssertSee("1")
}
```
