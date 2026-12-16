<a name="introduction"></a>
## Como a aplicação encontra os dados

Imagine uma biblioteca. Um livro tem título, autor e ano. Você pode escrever a consulta em SQL, montar a mesma pergunta com métodos do `query builder` ou trabalhar com um `model`, uma estrutura Go que representa cada registro. Os três caminhos recebem um contexto. É ele que indica ao framework a conexão e a transação em uso.

[Construtor de consultas](queries.md) · [Introdução aos modelos](models.md) · [Migrações](migrations.md)

<a name="configuration"></a>
## Qual banco será usado

O arquivo `.env` informa o endereço da base em `DATABASE_URL`. A parte inicial, como `postgres://` ou `mysql://`, identifica o sistema que vai interpretar o SQL.

```ini
DATABASE_URL=postgres://postgres@127.0.0.1/laravel
```

Se a aplicação tiver várias conexões cadastradas, `DB_CONNECTION` escolhe uma delas e suas configurações passam a valer. Um nome inexistente impede a inicialização.

```ini
DB_CONNECTION=sqlite
```

Para testes com `RefreshDatabase`, indique a base de referência por `DATABASE_URL`. Nesse caso o nome de `DB_CONNECTION` é ignorado.

```shell
DATABASE_URL=mysql://root@127.0.0.1/laravel go test ./...
```

[Múltiplas bases](#using-more-than-one-database) · [Teste isolado do banco](#testing)

<a name="drivers"></a>
### Drivers de banco de dados

Um `driver` é o pacote que fala o protocolo do banco. Registre em `bootstrap/app.go` os que a aplicação usa. Se nenhum deles aceitar o endereço configurado, o framework avisa ao iniciar.

```go
// bootstrap/app.go
package bootstrap

import (
	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/db/postgres"

	"app/database/migrations"
	"app/database/seeders"
)

func Options() laravel.Options {
	return laravel.Options{
		// ...
		Drivers:    []db.Driver{postgres.Driver},
		Migrations: migrations.All,
		Seeders:    seeders.All,
	}
}
```

| Pacote | Driver | Bancos compatíveis | Prefixos |
| --- | --- | --- | --- |
| `db/postgres` | `postgres.Driver` | PostgreSQL | `postgres://`, `postgresql://` |
| `db/mysql` | `mysql.Driver` | MySQL e MariaDB | `mysql://`, `mariadb://` |
| `db/sqlite` | `sqlite.Driver` | SQLite | `sqlite:` |

MySQL e MariaDB compartilham o pacote. Use o prefixo do servidor real para que o SQL gerado respeite as diferenças entre os dois.

<a name="sqlite"></a>
### SQLite em um arquivo

Para experimentar sem instalar um servidor de banco, registre `sqlite.Driver` e indique o arquivo. O caminho do exemplo parte da pasta base da aplicação. Um endereço como `sqlite:///var/data/app.sqlite` aponta para uma localização absoluta.

```ini
DATABASE_URL=sqlite:storage/database.sqlite
```

[Configuração](configuration.md#the-base-path)

<a name="the-connection-pool"></a>
### Pool de conexões

Abrir uma conexão nova a cada consulta tem custo. O `pool` mantém conexões disponíveis para reaproveitar. O limite inicial é dez e pode ser ajustado pela variável abaixo. Considere quantas instâncias da aplicação vão dividir o limite do banco. A primeira conexão só é aberta quando uma consulta precisa dela. Um servidor que iniciou com sucesso ainda pode falhar nessa etapa.

```ini
DB_MAX_CONNECTIONS=25
```

<a name="time-precision"></a>
### Precisão dos horários

Ao salvar `time.Time`, o framework corta a fração além dos microssegundos. Arredondar poderia empurrar um registro para o futuro e removê-lo do resultado de uma busca até o instante atual. Defina de zero a seis casas decimais. Zero guarda segundos inteiros.

```ini
DB_TIME_PRECISION=0
```

Em conexões nomeadas, ajuste `TimePrecision`. Para colunas existentes, faça uma migration com `.Precision(n).Change()` para alinhar os dois lados.

[Construtor de esquemas](schema.md#column-types) · [Múltiplas bases](#using-more-than-one-database)

<a name="driver-options"></a>
### Opções da conexão

O trecho depois de `?` na URL controla parâmetros do driver. PostgreSQL entende `sslmode` e `connect_timeout`. MySQL e MariaDB usam `tls` e `timeout`. Na senha, codifique caracteres reservados. Por exemplo, o símbolo `@` vira `%40` para não ser confundido com o separador de endereço.

```ini
# PostgreSQL
DATABASE_URL=postgres://app:secret@db.internal/app?sslmode=require

# MySQL and MariaDB
DATABASE_URL=mysql://app:secret@db.internal/app?tls=true
```

[github.com](https://github.com/go-sql-driver/mysql#parameters)

<a name="running-queries"></a>
## Da requisição até o SQL

Um `handler` é a função que responde à requisição. Neste caso ele lê o identificador da rota, consulta o usuário e devolve uma resposta. O sinal `?` guarda o lugar do valor informado separadamente. Em PostgreSQL o framework gera os marcadores numerados.

```go
// handlers/users/users.go
package users

import (
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	id, err := r.PathInt("user")
	if err != nil {
		return web.Fail(err)
	}

	var user models.User
	if err := db.SelectOne(r, &user, "select * from users where id = ?", id); err != nil {
		return web.Fail(err)
	}

	return web.JSON(user)
}
```

A própria requisição implementa `context.Context`. Uma função de negócio pode receber esse contexto sem depender de HTTP.

```go
// orders/orders.go
package orders

import (
	"context"

	"github.com/laravel/go-framework/db"
)

func Ship(ctx context.Context, id int64) error {
	_, err := db.Exec(ctx, "update orders set status = 'shipped' where id = ?", id)

	return err
}
```

Com o query builder, você pode expressar a mesma atualização por chamadas encadeadas.

```go
_, err := db.Table("orders").Where("id", "=", id).Update(ctx, db.Values{"status": "shipped"})
```

[O contexto](context.md#when-a-request-ends) · [Transações e consistência](#transactions) · [Construtor de consultas](queries.md) · [Introdução aos modelos](models.md)

<a name="running-a-select-query"></a>
### Ler uma ou várias linhas

Passe o endereço de um slice, uma lista de tamanho variável, para `Select` preenchê-lo. A ausência de resultados produz uma coleção vazia. Já `SelectOne` exige um registro e sinaliza `*db.NotFoundError` quando falta. Em um handler, `web.Fail` transforma esse caso em HTTP 404.

```go
import (
	"context"

	"github.com/laravel/go-framework/db"

	"app/models"
)

func Verified(ctx context.Context) ([]models.User, error) {
	var users []models.User
	err := db.Select(ctx, &users, "select * from users where email_verified_at is not null order by name")

	return users, err
}
```

Para uma coluna, o destino pode ser uma lista de valores simples ou um número que recebe a contagem.

```go
var emails []string
err := db.Select(ctx, &emails, "select email from users where name like ?", "T%")

var count int64
err = db.SelectOne(ctx, &count, "select count(*) from users")
```

Com muitas linhas, `Cursor` permite processar uma por vez. Verifique o erro dentro do laço. Se precisar alterar linhas enquanto lê, considere lotes com `LazyByID`.

```go
for user, err := range db.Cursor[models.User](ctx, "select * from users order by id") {
	if err != nil {
		return err
	}

	// Send the newsletter...
}
```

Use `SelectSets` quando a operação devolve vários conjuntos de resultados.

```go
var users []models.User
var orders []models.Order
err := db.SelectSets(ctx, []any{&users, &orders}, "call customer_summary(?)", 42)
```

[Como uma linha vira uma struct](#mapping-rows-to-structs) · [Identificar falhas de consulta](#handling-errors) · [Construtor de consultas](queries.md#chunking-and-streaming)

<a name="running-insert-update-and-delete-statements"></a>
### Inserir, alterar e apagar

Uma instrução de escrita passa por `Exec` e retorna um `sql.Result` além do erro. Verifique primeiro se o comando funcionou. Depois, `RowsAffected` informa quantas linhas foram afetadas. Uma atualização que encontra zero livros pode ser SQL válido, mas ainda exigir uma mensagem ao usuário.

```go
_, err := db.Exec(ctx, "insert into posts (user_id, title) values (?, ?)", 42, "Hello")

result, err := db.Exec(ctx, "update posts set votes = votes + 1 where user_id = ?", 42)
if err != nil {
	return err
}

updated, err := result.RowsAffected()
```

[Recuperar o ID gerado](#returning-inserted-ids)

<a name="binding-values"></a>
### Associar os valores aos parâmetros

Cada marcador recebe um valor na ordem fornecida. Um ponteiro nulo pode virar `NULL` e os horários são gravados e lidos em UTC.

```go
var nickname *string // nil, so the column becomes NULL

_, err := db.Exec(ctx, "update users set nickname = ?, updated_at = ? where id = ?", nickname, date.Now(ctx), 42)
```

Para pesquisar várias funções de usuário, `db.In` expande um slice em vários parâmetros. Trate a lista vazia antes de chamar a consulta, pois ela geraria uma cláusula inválida.

```go
roles := []string{"admin", "editor"}

var users []models.User
err := db.Select(ctx, &users, "select * from users where role in (?)", db.In(roles))
```

Ao inserir em lote, `db.Rows` organiza os campos na ordem das colunas. Multiplique o número de linhas pelo número de campos para estimar quantos parâmetros a operação precisa. Divida lotes grandes.

```go
type NewUser struct {
	Name  string
	Email string
}

users := []NewUser{
	{Name: "Taylor", Email: "taylor@laravel.com"},
	{Name: "Jess", Email: "jess@laravel.com"},
}

result, err := db.Exec(ctx, "insert into users (name, email) values ?", db.Rows(users, "name", "email"))
```

[Como uma linha vira uma struct](#mapping-rows-to-structs)

<a name="mapping-rows-to-structs"></a>
### Como uma linha vira uma struct

O framework associa `CreatedAt` à coluna `created_at`. Uma tag `db` resolve exceções como `GitHubLogin`, e `db:"-"` exclui um campo calculado. A tag `json` define o nome enviado pela API. Uma coluna que aceita `NULL` precisa de um destino compatível, como um ponteiro.

```go
type Subscriber struct {
	ID          int64      `json:"id"`
	Email       string     `json:"email" db:"email_address"`
	Nickname    *string    `json:"nickname"`
	GitHubLogin string     `json:"github_login" db:"github_login"`
	ConfirmedAt *time.Time `json:"confirmed_at"`
	Unread      int        `json:"unread" db:"-"`
}

var subscribers []Subscriber
err := db.Select(ctx, &subscribers, "select * from subscribers order by id")
```

Uma coluna extra pode ser ignorada. Em consultas de todas as colunas com model ou query builder, um campo mapeado para coluna inexistente indica erro. Campos de datas em comum podem ficar numa struct incorporada.

```go
type Timestamps struct {
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type Post struct {
	ID    int64  `json:"id"`
	Title string `json:"title"`
	Timestamps
}
```

[Introdução aos modelos](models.md) · [Construtor de consultas](queries.md)

<a name="returning-inserted-ids"></a>
### Recuperar o ID gerado

Quando o banco oferece `returning`, o próprio comando de inserção pode devolver o identificador. Leia-o com `SelectOne`. No query builder existe também `InsertGetID`.

```go
var id int64
err := db.SelectOne(ctx, &id, "insert into posts (title) values (?) returning id", "Hello")
```

Em MySQL, consulte `LastInsertId` no resultado de `Exec`. Verifique o erro das duas operações.

```go
result, err := db.Exec(ctx, "insert into posts (title) values (?)", "Hello")
if err != nil {
	return err
}

id, err := result.LastInsertId()
```

[Construtor de consultas](queries.md#inserts)

<a name="json-columns-and-types-of-your-own"></a>
### JSON e tipos personalizados

Imagine preferências de leitura com tema e avisos. Mapeie o conjunto com `db.JSON[Preferences]`. O campo `V` contém os dados em Go. Ao enviar a resposta JSON, o cliente vê as preferências diretamente.

```go
import "github.com/laravel/go-framework/db"

type Preferences struct {
	Theme         string `json:"theme"`
	Notifications bool   `json:"notifications"`
}

type User struct {
	ID          int64                 `json:"id"`
	Name        string                `json:"name"`
	Roles       db.JSON[[]string]     `json:"roles"`
	Preferences *db.JSON[Preferences] `json:"preferences"`
}
```

Na escrita, preencha `V`. Para distinguir uma coluna nula, use um ponteiro para o tipo JSON.

```go
preferences := db.JSON[Preferences]{V: Preferences{Theme: "dark", Notifications: true}}

_, err := db.Exec(ctx, "update users set preferences = ? where id = ?", preferences, 42)

var user User
err = db.SelectOne(ctx, &user, "select * from users where id = ?", 42)

theme := user.Preferences.V.Theme
```

Um tipo próprio pode implementar `driver.Valuer` para produzir o valor gravado e `sql.Scanner` para ler o conteúdo. A cor abaixo transforma componentes numéricos em uma representação textual.

```go
import (
	"database/sql/driver"
	"fmt"
)

type Color struct {
	R, G, B uint8
}

func (c Color) Value() (driver.Value, error) {
	return fmt.Sprintf("#%02x%02x%02x", c.R, c.G, c.B), nil
}

func (c *Color) Scan(src any) error {
	var text string
	switch src := src.(type) {
	case string:
		text = src
	case []byte:
		text = string(src)
	default:
		return fmt.Errorf("color: can't scan a %T", src)
	}

	_, err := fmt.Sscanf(text, "#%02x%02x%02x", &c.R, &c.G, &c.B)

	return err
}
```

[Construtor de consultas](queries.md#json-columns)

<a name="dates-times-and-decimals"></a>
### Datas e quantias decimais

Trate horários em UTC e preserve a precisão de valores decimais com `numeric.Decimal`. Um preço como 149,99 pode ter representação aproximada em ponto flutuante. Converta a partir de texto com `numeric.Parse` e use `Add`, `Sub` e `Mul` para operações exatas.

```go
import (
	"context"

	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/numeric"
)

type Order struct {
	ID    int64            `json:"id"`
	Total numeric.Decimal  `json:"total"`
	Tip   *numeric.Decimal `json:"tip"`
}

func AddShipping(ctx context.Context, id int64) error {
	var order Order
	if err := db.Table("orders").Find(ctx, &order, id); err != nil {
		return err
	}

	total := order.Total.Add(numeric.MustParse("4.99"))
	_, err := db.Table("orders").Where("id", "=", id).Update(ctx, db.Values{"total": total})

	return err
}
```

`Div` e `Round` recebem a quantidade de casas. Para comparar valores com escalas diferentes, use `Equal` ou `Cmp`. O JSON representa o decimal como texto. A validação pode limitar o intervalo e as casas. No SQLite, frações podem ficar em ponto flutuante. Para muitos dígitos exatos, considere armazenar texto.

```go
import (
	"github.com/laravel/go-framework/numeric"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
)

type StoreProduct struct {
	Price numeric.Decimal `json:"price"`
}

func (StoreProduct) Rules() validation.Rules {
	return validation.Rules{"price": {rule.Required, rule.DecimalBetween(0, 2), rule.Min(0)}}
}
```

[Validação](validation.md#sizes-and-numbers)

<a name="handling-errors"></a>
### Identificar falhas de consulta

`db.QueryError` inclui o SQL com marcadores para ajudar no diagnóstico. Um registro ausente pode ser reconhecido com `errors.Is(err, sql.ErrNoRows)`. Já um endereço de e-mail repetido pode pedir uma mensagem de validação. Detecte a restrição com `db.IsUniqueViolation`, inclusive quando duas requisições chegaram juntas.

```go
// handlers/subscribers/subscribers.go
package subscribers

import (
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"
)

type Subscribe struct {
	Email string `json:"email"`
}

func (Subscribe) Rules() validation.Rules {
	return validation.Rules{"email": {rule.Required, rule.Email}}
}

func Store(r *web.Request) *web.Response {
	var form Subscribe
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	_, err := db.Exec(r, "insert into subscribers (email_address) values (?)", form.Email)
	if db.IsUniqueViolation(err) {
		return web.Invalid("email", "That email address is already subscribed.")
	}
	if err != nil {
		return web.Fail(err)
	}

	return web.Back().With("status", "You're subscribed!")
}
```

`db.FailureOf` permite separar causas sem interpretar o texto específico do driver.

| Categoria | Como interpretar |
| --- | --- |
| `db.UniqueViolation` | Valor repetido em chave primária ou índice único |
| `db.ForeignKeyViolation` | Referência inexistente ou remoção de um registro ainda referenciado |
| `db.CheckViolation` | Uma regra de integridade recusou a linha |
| `db.Deadlock`, `db.LockTimeout` | Conflito entre transações ou tempo de espera esgotado |
| `db.ConnectionFailure`, `db.MissingDatabase` | Falha ao abrir a conexão ou base inexistente |
| `db.LostConnection` | Conexão interrompida ou servidor que deixou de aceitar escritas |
| `db.InvalidValue` | Valor incompatível com a coluna |

<a name="transactions"></a>
## Transações e consistência

Uma transferência tem um débito e um crédito. Os dois precisam ser confirmados juntos. `db.Transaction` fornece um novo contexto à função. Use esse contexto em todas as consultas participantes. O retorno `nil` confirma as mudanças, o `commit`. Um erro ou panic leva ao desfazimento, o `rollback`.

```go
// accounts/accounts.go
package accounts

import (
	"context"

	"github.com/laravel/go-framework/db"
)

func Transfer(ctx context.Context, from, to, amount int64) error {
	return db.Transaction(ctx, func(ctx context.Context) error {
		_, err := db.Exec(ctx, "update accounts set balance = balance - ? where id = ?", amount, from)
		if err != nil {
			return err
		}

		_, err = db.Exec(ctx, "update accounts set balance = balance + ? where id = ?", amount, to)

		return err
	})
}
```

Uma transação interna cria um `savepoint`, um ponto ao qual é possível voltar preservando os passos anteriores da transação externa. Alguns comandos de criação de tabelas podem causar confirmação implícita conforme o banco.

[Construtor de consultas](queries.md) · [Introdução aos modelos](models.md) · [Fábricas de modelos](factories.md)

<a name="handling-deadlocks"></a>
### Deadlock e novas tentativas

Se duas transações aguardam recursos uma da outra, ocorre um `deadlock`. O banco pode interromper uma delas. `TransactionWithAttempts` repete a operação em conflitos desse tipo e em estouros de espera por bloqueio. O limite inclui a primeira tentativa. Reserve ações como enviar um recibo para depois da confirmação, para evitar duplicação.

```go
err := db.TransactionWithAttempts(ctx, 3, func(ctx context.Context) error {
	_, err := db.Exec(ctx, "update accounts set balance = balance + ? where id = ?", 25, 42)

	return err
})
```

[Depois do commit](#after-commit-work)

<a name="managing-a-transaction-yourself"></a>
### Controle manual da transação

Quando a decisão de confirmar precisa acontecer em outra parte do fluxo, abra com `Begin`. Execute as consultas pela transação ou pelo contexto gerado por `tx.Context(ctx)`. Garanta um `Rollback` de segurança e confira o erro de `Commit`. Um novo `Begin` dentro da transação abre um savepoint.

```go
tx, err := db.From(ctx).Begin(ctx)
if err != nil {
	return err
}
defer tx.Rollback(ctx)

if _, err := tx.Exec(ctx, "update accounts set balance = balance - ? where id = ?", 25, 42); err != nil {
	return err
}
if _, err := tx.Exec(ctx, "update accounts set balance = balance + ? where id = ?", 25, 7); err != nil {
	return err
}

return tx.Commit(ctx)
```

<a name="after-commit-work"></a>
### Depois do commit

Um recibo só faz sentido se o pedido realmente foi salvo. `AfterCommit` segura a função até a confirmação. Fora de uma transação ela roda imediatamente.

```go
import (
	"context"

	"github.com/laravel/go-framework/db"

	"app/store"
)

func PlaceOrder(ctx context.Context, email string, total int64) error {
	return db.Transaction(ctx, func(ctx context.Context) error {
		if _, err := db.Exec(ctx, "insert into orders (email, total) values (?, ?)", email, total); err != nil {
			return err
		}

		return db.AfterCommit(ctx, func(ctx context.Context) error {
			return store.SendReceipt(ctx, email, total)
		})
	})
}
```

Se essa função falhar depois do commit, os dados já foram salvos. O framework relata `*db.AfterCommitError`, interrompe as demais funções e mantém a transação concluída. Verifique o relato com `AssertReported`. Eventos e jobs disparados no contexto transacional já aguardam a confirmação.

[Tratamento de erros](errors.md#reporting-and-carrying-on) · [Eventos](events.md#database-transactions) · [Filas](queues.md#jobs-and-database-transactions)

<a name="work-outside-the-transaction"></a>
### Fora da transação

Uma tentativa de pagamento pode precisar de um registro mesmo que o pedido seja desfeito. O contexto produzido por `db.Outside` usa a conexão sem participar daquela transação.

```go
import (
	"context"

	"github.com/laravel/go-framework/date"
	"github.com/laravel/go-framework/db"

	"app/store"
)

func Pay(ctx context.Context, orderID int64) error {
	return db.Transaction(ctx, func(ctx context.Context) error {
		attempt := db.Values{"order_id": orderID, "attempted_at": date.Now(ctx)}
		if err := db.Table("payment_attempts").Insert(db.Outside(ctx), attempt); err != nil {
			return err
		}

		return store.Charge(ctx, orderID)
	})
}
```

No SQLite há um único escritor por vez. Faça essa gravação independente antes ou depois da transação. Uma goroutine criada por você pode continuar depois do encerramento. Usar nela o contexto transacional expirado gera `db.ErrTransactionEnded`.

[O contexto](context.md#background-work)

<a name="using-more-than-one-database"></a>
## Múltiplas bases

Uma aplicação pode usar uma base para empréstimos e outra para relatórios. Registre cada conexão com um nome, URL e driver compatível.

```go
// bootstrap/app.go
package bootstrap

import "github.com/laravel/go-framework/config"

func configure(cfg *config.Config, env *config.Env) {
	cfg.Database.Connections = map[string]config.Connection{
		"reporting": {URL: env.String("REPORTING_DATABASE_URL", ""), MaxConnections: 20},
	}
}
```

`db.Connection` escolhe a conexão nomeada. Para migrations use `--database`. Nos testes, `RefreshDatabase` protege a base padrão. Direcione também as conexões secundárias a bases específicas de teste.

```go
func Totals(r *web.Request) *web.Response {
	var totals []struct {
		Region string `json:"region"`
		Total  int64  `json:"total"`
	}
	reporting := db.Connection(r, "reporting")
	err := db.Select(reporting, &totals, "select region, sum(total) as total from sales group by region")
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(totals)
}
```

[Configuração](configuration.md#changing-laravels-configuration) · [Construtor de consultas](queries.md) · [Introdução aos modelos](models.md) · [Migrações](migrations.md#choosing-a-connection) · [Teste isolado do banco](#testing)

<a name="opening-databases-at-runtime"></a>
### Abrir uma conexão em tempo de execução

Quando cada cliente tem uma base própria, a URL pode surgir depois da inicialização. `db.Open` cria o pool e `Context` produz um contexto que leva a conexão escolhida a consultas, models e transações. Reaproveite o pool por cliente, limite quantos permanecem abertos e feche os que deixaram de ser necessários.

```go
conn, err := db.Open(db.Config{URL: databaseURL, MaxConnections: 5}, postgres.Driver)
if err != nil {
	return err
}

ctx = conn.Context(ctx)
invoices, err := db.Table("invoices").Where("paid", "=", false).Count(ctx)
```

[Estrutura de diretórios](structure.md#the-services-directory)

<a name="read-and-write-connections"></a>
## Leitura e escrita em servidores diferentes

Uma réplica recebe cópias dos dados do servidor principal e pode aliviar as consultas. `DB_READ_HOSTS` lista os destinos de leitura. Cada um aproveita a configuração da URL principal. Gravações, transações e leituras com bloqueio usam o principal.

```ini
DATABASE_URL=postgres://app:secret@primary.internal/app
DB_READ_HOSTS=replica-1.internal,replica-2.internal:5433
DB_STICKY=true
```

Uma cópia pode demorar a refletir um cadastro recém-salvo. Com `DB_STICKY`, as leituras seguintes à escrita na mesma requisição podem usar o principal. Para uma consulta específica, escolha `Writer`.

```go
var post models.Post
err := db.Table("posts").On(db.From(r).Writer()).Find(r, &post, id)
```

Para as leituras seguintes do contexto, use `db.ReadFromWriter`.

```go
db.ReadFromWriter(r)
```

<a name="queries-outside-a-request"></a>
## Consultas fora de uma requisição

Comandos, jobs e listeners já recebem o contexto da aplicação. Em um programa independente, crie a aplicação com `laravel.New`, obtenha `app.Context` e feche os recursos com `app.Close`. Considere um comando do próprio projeto para uma rotina frequente.

```go
// cmd/shipping/main.go
package main

import (
	"context"
	"fmt"
	"log"

	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/db"

	"app/bootstrap"
)

func main() {
	app, err := laravel.New(bootstrap.Options())
	if err != nil {
		log.Fatal(err)
	}
	defer app.Close()

	ctx := app.Context(context.Background())

	var pending int64
	err = db.SelectOne(ctx, &pending, "select count(*) from orders where status = ?", "pending")
	if err != nil {
		log.Fatal(err)
	}

	fmt.Printf("%d orders are waiting to ship.\n", pending)
}
```

[Console](console.md)

<a name="logging-queries"></a>
## Ver o SQL no log

Ative o nível de diagnóstico enquanto investiga uma consulta.

```ini
LOG_LEVEL=debug
```

O registro mostra a instrução com marcadores e o tempo gasto. Compare consultas repetidas para descobrir se uma tela faz uma busca adicional por item.

```text
time=2026-11-10T14:03:27.512Z level=DEBUG msg=query sql="select * from users where id = $1" duration_ms=0.42 dialect=postgres request_id=6f1c0a9d2b3e4f5a8c7d9e0f1a2b3c4d
```

[Registro de logs](logging.md)

<a name="listening-for-queries"></a>
## Acompanhar consultas com um listener

Um `listener` é uma função chamada quando algo acontece. Em `QueryListener`, examine a duração, a conexão e a instrução de cada `db.ExecutedQuery`. Os parâmetros ficam fora do SQL relatado. Uma conexão aberta à parte com `db.Open` pode receber seu próprio `Listener`.

```go
// bootstrap/app.go
package bootstrap

import (
	"context"
	"log/slog"
	"time"

	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/db"
)

func Options() laravel.Options {
	return laravel.Options{
		// ...
		QueryListener: func(ctx context.Context, q db.ExecutedQuery) {
			if q.Duration > 500*time.Millisecond {
				slog.WarnContext(ctx, "slow query", "sql", q.SQL, "duration", q.Duration)
			}
		},
	}
}
```

[Transações e consistência](#transactions)

<a name="using-databasesql-directly"></a>
## Usar a biblioteca database/sql

Uma biblioteca que entende `QueryContext` ou `ExecContext` pode receber `db.From(ctx)` e acompanhar a transação atual. Escreva os marcadores nativos do driver. Para uma linha inexistente, trate `sql.ErrNoRows` diretamente.

```go
// sqlc generated the queries package from your SQL.
post, err := queries.New(db.From(r)).FindPost(r, id)
```

Quando uma integração exige `*sql.DB`, obtenha o pool com `Pool`. Consultas feitas nele ficam fora da transação atual.

[sqlc.dev](https://sqlc.dev)

<a name="testing"></a>
## Teste isolado do banco

`tests.New` usa `RefreshDatabase` para preparar uma base de testes a partir das migrations. A requisição e o contexto do cliente compartilham uma transação, que será desfeita ao fim do teste. No exemplo, procure onde o registro é criado e onde a resposta comprova que a tela o encontrou.

```go
// tests/feature/posts_test.go
package feature_test

import (
	"testing"

	"github.com/laravel/go-framework/db"

	"app/tests"
)

func TestPostsAreListed(t *testing.T) {
	client := tests.New(t)

	if err := db.Table("posts").Insert(client.Context(), db.Values{"title": "Hello"}); err != nil {
		t.Fatal(err)
	}

	client.Get("/api/posts").AssertOK().AssertJSONPath("0.title", "Hello")
}
```

[Testes](testing.md#refreshing-the-database) · [Migrações](migrations.md)
