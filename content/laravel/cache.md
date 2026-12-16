<a name="introduction"></a>
## Evitar trabalho repetido

Um painel pode exibir o total de usuários calculado há poucos minutos. Faça a consulta na primeira visita, armazene o resultado sob uma chave e reutilize o valor enquanto estiver válido. Antes de escolher dez minutos ou outra duração, pense em quanto atraso seria aceitável para quem consulta o painel.

```go
package dashboard

import (
	"context"
	"fmt"
	"time"

	"github.com/laravel/go-framework/cache"
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/web"
)

func Show(r *web.Request) *web.Response {
	users, err := cache.Remember(r, "users:count", 10*time.Minute, func(ctx context.Context) (int, error) {
		return db.Table("users").Count(ctx)
	})
	if err != nil {
		return web.Fail(err)
	}

	return web.Text(fmt.Sprintf("%d users", users))
}
```

<a name="configuration"></a>
## Onde guardar as informações

`CACHE_STORE` escolhe o armazenamento padrão. `memory` atende a um único processo e perde os dados quando ele termina. `database` e `redis` permitem compartilhar valores entre servidores. `failover` tenta alternativas e `discard` descarta os dados. Para separar aplicações, defina `CACHE_PREFIX`. O valor inicial deriva do nome do projeto.

```ini
CACHE_STORE=database
```

<a name="the-database-store"></a>
### Usar o banco de dados

O armazenamento no banco exige uma tabela de valores e outra de travas. Crie a migração, registre-a em `All` no arquivo `database/migrations/migrations.go` e aplique-a antes da troca. Os nomes das tabelas podem mudar com `DB_CACHE_TABLE` e `DB_CACHE_LOCK_TABLE`. Para selecionar outra conexão registrada, use `DB_CACHE_CONNECTION`.

Programe uma execução de `cache:prune` para retirar entradas vencidas. Se o banco for um armazenamento secundário, indique qual armazenamento limpar.

```shell
go run . make:migration create_cache_table
```

```go
// database/migrations/2026_11_10_000001_create_cache_table.go
package migrations

import (
	"context"

	"github.com/laravel/go-framework/schema"
)

func createCacheTable(ctx context.Context) error {
	err := schema.Create(ctx, "cache", func(table *schema.Blueprint) {
		table.String("key").Primary()
		table.MediumText("value")
		table.BigInteger("expiration").Index()
	})
	if err != nil {
		return err
	}

	return schema.Create(ctx, "cache_locks", func(table *schema.Blueprint) {
		table.String("key").Primary()
		table.String("owner")
		table.BigInteger("expiration").Index()
	})
}
```

```shell
go run . cache:prune
go run . cache:prune database
```

<a name="the-redis-store"></a>
### Guardar no Redis

O Redis remove valores expirados automaticamente. O Laravel usa a conexão `cache` para os dados, normalmente no banco 1, e a conexão `default` para as travas. Assim, limpar os valores não libera uma operação que ainda está em andamento. Ajuste `REDIS_CACHE_DB`, `REDIS_CACHE_CONNECTION` e `REDIS_CACHE_LOCK_CONNECTION` quando a sua infraestrutura exigir.

```ini
CACHE_STORE=redis
```

<a name="the-failover-store"></a>
### Alternativas durante uma indisponibilidade

Com `failover`, a ordem definida em `CACHE_FAILOVER_STORES` começa, por padrão, no banco e segue para a memória. Uma falha gera aviso antes da próxima tentativa. Se todas falharem, a aplicação recebe o último erro.

As travas permanecem no primeiro armazenamento. Aceitar uma segunda trava em outro lugar permitiria que dois processos executassem o mesmo trabalho após a recuperação.

```ini
CACHE_STORE=failover
CACHE_FAILOVER_STORES=redis,database
```

<a name="using-several-stores"></a>
### Escolher um armazenamento por operação

Você pode manter consultas frequentes no Redis e relatórios no banco. Use `cache.Named` para obter uma instância do armazenamento escolhido. Confira os nomes e as conexões ao iniciar o serviço. Pedir um recurso sem a configuração necessária pode provocar um panic.

```go
reports := cache.Named(r, "database")

total, err := reports.Remember[int](r, "reports:total", time.Hour, func(ctx context.Context) (int, error) {
	return db.Table("orders").Count(ctx)
})
```

<a name="using-the-cache"></a>
## O contexto da operação

`Get`, `Remember` e as demais funções recebem primeiro o contexto da aplicação. Em um handler, passe a requisição. Em um comando, listener ou job, passe o contexto recebido. Assim, a mesma função funciona na tela e no processamento em segundo plano.

<a name="retrieving-items"></a>
### Ler uma ou várias chaves

Informe entre colchetes o tipo que `Get` deve devolver. Uma indicação falsa sinaliza ausência ou expiração. Um erro de decodificação merece tratamento separado. O armazenamento usa JSON, portanto o tipo de leitura precisa ser compatível com o valor gravado.

`Has` verifica a existência. `Many` devolve um mapa apenas com as chaves encontradas. `Pull` lê e remove na mesma chamada, o que pode servir para um valor de uso único.

```go
name, ok, err := cache.Get[string](r, "user:42:name")

has, err := cache.Has(r, "user:42:name")
```

```go
names, err := cache.Many[string](r, "user:1:name", "user:2:name")
```

```go
code, ok, err := cache.Pull[string](r, "invitation:42:code")
```

<a name="retrieve-and-store"></a>
### Calcular só quando faltar

Entregue a `Remember` uma chave, uma duração e uma função de cálculo. Se a chave estiver válida, a aplicação recebe o valor existente. Caso contrário, o cálculo produz a nova entrada. Duas requisições simultâneas podem encontrar a mesma ausência. Use uma trava quando for indispensável executar só um cálculo por vez.

```go
titles, err := cache.Remember(r, "posts:titles", time.Hour, func(ctx context.Context) ([]string, error) {
	var titles []string
	err := db.Table("posts").WhereNotNull("published_at").Pluck(ctx, "title", &titles)

	return titles, err
})
```

<a name="stale-while-revalidate"></a>
### Manter a tela rápida durante a atualização

`Flexible` recebe o tempo em que o dado é considerado novo e o tempo total em que ainda pode ser mostrado. No exemplo, os primeiros cinco minutos usam a cópia em cache. Entre cinco e dez minutos, a aplicação entrega a cópia e recalcula em segundo plano. Após dez minutos, a próxima leitura precisa aguardar.

Use o contexto entregue ao cálculo para que o fim da requisição não interrompa o trabalho. Uma falha gera um registro e preserva a cópia ainda utilizável.

```go
posts, err := cache.Flexible(r, "posts:count", 5*time.Minute, 10*time.Minute, func(ctx context.Context) (int, error) {
	return db.Table("posts").Count(ctx)
})
```

<a name="storing-items"></a>
### Gravar valores e ajustar a validade

`Put` grava uma chave com duração definida. `PutMany` aplica a mesma validade a várias entradas. `Add` grava somente se a chave estiver livre. Para renovar o prazo sem alterar o conteúdo, use `Touch` e confira se encontrou uma entrada válida.

```go
err := cache.Put(r, "user:42:name", "Taylor", 10*time.Minute)

err = cache.Put(r, "settings", map[string]string{"theme": "dark"}, 24*time.Hour)
```

```go
err = cache.PutMany(r, map[string]any{"user:1:name": "Taylor", "user:2:name": "Abigail"}, 10*time.Minute)
```

```go
started, err := cache.Add(r, "report:monthly:started", true, 10*time.Minute)
if err != nil {
	return web.Fail(err)
}
if started {
	// This request generates the report...
}
```

```go
touched, err := cache.Touch(r, "report:monthly", 30*time.Minute)
```

<a name="counters"></a>
### Contadores compartilhados

`IncrementOrAdd` cria o contador com a duração informada na primeira chamada e soma o incremento nas demais. `Increment` atua sobre uma chave já existente e sinaliza quando ela falta. As operações são atômicas, então duas requisições concorrentes contribuem para o resultado.

```go
hits, err := cache.IncrementOrAdd(r, "hits:"+r.IP(), 1, time.Minute)
```

```go
visits, ok, err := cache.Increment(r, "visits", 1)

credits, ok, err := cache.Increment(r, "credits", -1)
```

<a name="removing-items"></a>
### Remover com cuidado

`Forget` apaga uma chave. `Flush` e o comando `cache:clear` limpam o armazenamento inteiro, ignorando `CACHE_PREFIX`. Em uma tabela compartilhada, isso pode apagar valores de outros sistemas. Para limpar a memória de um servidor já em execução, reinicie aquele processo. O comando de terminal usa uma memória própria.

```go
err := cache.Forget(r, "user:42:name")

err = cache.Flush(r)
```

```shell
go run . cache:clear
go run . cache:clear database
```

<a name="memoizing-reads"></a>
### Evitar a mesma consulta dentro de uma requisição

`cache.Memo(r)` lembra os valores consultados, inclusive a ausência de uma chave. O middleware e o handler compartilham essa memória durante uma requisição. Alterações pelo cache invalidam as leituras correspondentes. A próxima visita começa com uma memória nova. Cada execução de comando e tentativa de job também tem seu próprio conjunto de leituras.

```go
settings := cache.Memo(r)

theme, ok, err := settings.Get[string](r, "settings:theme") // Reads the store...
theme, ok, err = settings.Get[string](r, "settings:theme")  // Returns the remembered value...
```

<a name="atomic-locks"></a>
## Uma única execução por vez

Se várias pessoas pedirem o mesmo relatório, uma trava pode reservar a geração para o primeiro processo. Travas no banco ou Redis atendem a vários servidores. Uma trava em memória vale apenas no processo local. O armazenamento `discard` não oferece exclusão entre processos.

<a name="managing-locks"></a>
### Obter e liberar uma trava

Crie a trava com `Lock`, indicando nome e duração. Só comece o trabalho se `Acquire` confirmar que você conseguiu a reserva. Agende a liberação com `defer` depois dessa confirmação. Defina um prazo superior ao tempo esperado de execução ou prepare uma renovação.

```go
package reports

import (
	"time"

	"github.com/laravel/go-framework/cache"
	"github.com/laravel/go-framework/web"
)

func Generate(r *web.Request) *web.Response {
	lock := cache.Lock(r, "reports", 10*time.Second)

	acquired, err := lock.Acquire(r)
	if err != nil {
		return web.Fail(err)
	}
	if !acquired {
		return web.Text("The report is already being generated.")
	}
	defer lock.Release(r)

	// Generate the report...

	return web.Text("Report generated.")
}
```

<a name="waiting-for-a-lock"></a>
### Esperar por uma reserva

`Block` aceita um limite de espera. Se a trava continuar ocupada, o erro `cache.LockTimeoutError` pode resultar em uma resposta 423 via `web.Fail`. Para oferecer outra mensagem, identifique o tipo do erro. Se houver uma transação, obtenha a trava antes de abri-la e solte depois da confirmação.

```go
lock := cache.Lock(r, "reports", 10*time.Second)
if err := lock.Block(r, 5*time.Second); err != nil {
	return web.Fail(err)
}
defer lock.Release(r)
```

```go
if _, ok := errors.AsType[*cache.LockTimeoutError](err); ok {
	// Unable to acquire the lock...
}
```

<a name="managing-locks-across-processes"></a>
### Passar a responsabilidade a outro processo

Um handler pode iniciar a conversão de um vídeo e deixar a liberação para o processo que recebe a confirmação. Guarde o identificador devolvido por `Owner` e use `RestoreLock` no encerramento. `IsLocked` verifica a ocupação e `IsOwned` confere o titular. Evite `ForceRelease` no fluxo comum, pois ele pode liberar uma reserva de outra pessoa.

```go
lock := cache.Lock(r, "processing", 2*time.Minute)

acquired, err := lock.Acquire(r)
if err != nil {
	return web.Fail(err)
}
if acquired {
	owner := lock.Owner()

	// Send owner to the encoding service, which passes it back to your webhook...
}
```

```go
released, err := cache.RestoreLock(r, "processing", r.String("lock_owner")).Release(r)
```

```go
err := cache.RestoreLock(r, "processing", "").ForceRelease(r)
```

```go
processing, err := cache.Lock(r, "processing", 2*time.Minute).IsLocked(r)

stillOurs, err := cache.RestoreLock(r, "processing", r.String("lock_owner")).IsOwned(r)
```

<a name="refreshing-locks"></a>
### Renovar durante trabalhos longos

Chame `Refresh` enquanto o processamento avança. O prazo começa de novo a partir da renovação. Se a resposta indicar perda da reserva, interrompa o trabalho protegido. Uma trava restaurada não conhece o prazo original, então use `RefreshFor` com uma duração explícita.

```go
lock := cache.Lock(r, "yearly-reports", time.Minute)

acquired, err := lock.Acquire(r)
if err != nil {
	return web.Fail(err)
}
if !acquired {
	return web.Text("The reports are already being generated.")
}
defer lock.Release(r)

for month := 1; month <= 12; month++ {
	refreshed, err := lock.Refresh(r)
	if err != nil {
		return web.Fail(err)
	}
	if !refreshed {
		return web.Text("Another process took over the reports.")
	}

	// Generate the month's report...
}
```

```go
refreshed, err := cache.RestoreLock(r, "processing", r.String("lock_owner")).RefreshFor(r, 2*time.Minute)
```

<a name="cache-stores-of-your-own"></a>
## Integrar outro serviço de cache

Implemente `cache.Store` para armazenar bytes por chave. O Laravel já prepara o prefixo e o JSON. Garanta que `CompareAndSwap` confira e altere o dado em uma única operação, pois outras funções dependem dessa garantia.

Se o serviço aceitar várias chaves de uma vez, implemente `cache.ManyStore`. Se exigir limpeza de registros vencidos, implemente `cache.PruningStore`. Forneça a implementação em `Cache` nas opções de inicialização.

```go
type Store interface {
	Get(ctx context.Context, key string) ([]byte, error)
	Put(ctx context.Context, key string, value []byte, ttl time.Duration) error
	CompareAndSwap(ctx context.Context, key string, old, value []byte, ttl time.Duration) (bool, error)
	Increment(ctx context.Context, key string, by int64) (int64, bool, error)
	Forget(ctx context.Context, key string) error
	Flush(ctx context.Context) error
	AcquireLock(ctx context.Context, name, owner string, ttl time.Duration) (bool, error)
	ReleaseLock(ctx context.Context, name, owner string) (bool, error)
	LockOwner(ctx context.Context, name string) (string, error)
}
```

```go
return laravel.Options{
	// ...

	Cache: stores.NewMemcachedStore("127.0.0.1:11211"),
}
```

<a name="testing"></a>
## Testar validade e isolamento

Cada aplicação de teste inicia com um cache vazio em memória. Use `client.Context()` para ler as mesmas entradas que o handler gravou. Confira o resultado imediatamente e depois avance o relógio de teste além da validade. Assim, você verifica a expiração sem esperar uma hora real.

```go
package feature_test

import (
	"testing"

	"github.com/laravel/go-framework/cache"

	"app/tests"
)

func TestTheUserCountIsCached(t *testing.T) {
	client := tests.New(t)

	client.Get("/dashboard").AssertOK()

	cached, err := cache.Has(client.Context(), "users:count")
	if err != nil || !cached {
		t.Errorf("the user count isn't cached (%v)", err)
	}
}
```

```go
client.Travel(2 * time.Hour)

if cached, err := cache.Has(client.Context(), "users:count"); err != nil || cached {
	t.Errorf("the user count is still cached (%v)", err)
}
```
