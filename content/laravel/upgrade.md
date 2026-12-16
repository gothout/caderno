Ao atualizar `go.laravel.com`, confira a versão que aparece em `go.mod` e a versão de destino. Leia as mudanças das versões intermediárias em ordem crescente. Este guia apresenta primeiro a versão mais recente para facilitar a consulta.

<a name="v0-4-0"></a>
## v0.4.0

Comece pelos relacionamentos dos models e pelas factories. Além de nomes novos, algumas assinaturas permitem omitir o relacionamento. Revise também interfaces de teste, callbacks tipados e chamadas com IDs em string. A compilação sozinha não detecta toda mudança de significado.

### Nomes novos para consultas de relacionamentos

Os métodos que recebem uma função de consulta para restringir relacionamentos agora terminam em `Where`. Preserve os argumentos e mantenha a ordenação e os limites que já estavam no builder de eager loading.

| Nome anterior | Nome novo |
| --- | --- |
| `WithQuery` | `WithWhere` |
| `WithCountQuery` | `WithCountWhere` |
| `model.LoadQuery` | `model.LoadWhere` |
| `model.LoadManyQuery` | `model.LoadManyWhere` |
| `WhereHas` | `HasWhere` |
| `OrWhereHas` | `OrHasWhere` |
| `WhereDoesntHave` | `DoesntHaveWhere` |
| `OrWhereDoesntHave` | `OrDoesntHaveWhere` |
| `WhereHasCount` | `HasCountWhere` |

Uma substituição global de texto atingiria métodos que continuam válidos. Em particular, `WithQuery` em uma resposta de redirecionamento e `WhereDoesntHaveRelation` em uma consulta de model mantêm o nome.

Se você encadeia `Has("posts").With("posts")`, a forma `WithRequired("posts")` reúne as duas intenções. Se o filtro é o mesmo nas duas consultas, `HasWhere("posts", published).WithWhere("posts", published)` pode virar `WithRequiredWhere("posts", published)`. Compare os registros pai retornados e os filhos carregados para conferir a equivalência.

### O nome do relacionamento vai para o final

Nas chamadas da tabela, mova o nome para o último argumento. Quando o tipo do model identifica uma única relação compatível, é possível omitir o nome. Se um post tem autor e editor ligados ao mesmo tipo de usuário, indique qual deseja usar. Em caso de ambiguidade, Laravel dispara um panic com as opções.

| Chamada anterior | Nome explícito | Nome inferido |
| --- | --- | --- |
| `model.CreateRelated(r, &post, "comments", &comment)` | `model.CreateRelated(r, &post, &comment, "comments")` | `model.CreateRelated(r, &post, &comment)` |
| `model.CreateManyRelated(r, &post, "comments", comments)` | `model.CreateManyRelated(r, &post, comments, "comments")` | `model.CreateManyRelated(r, &post, comments)` |
| `model.Relate(&post, "comments", &comment)` | `model.Relate(&post, &comment, "comments")` | `model.Relate(&post, &comment)` |
| `model.Associate(&post, "user", &user)` | `model.Associate(&post, &user, "user")` | `model.Associate(&post, &user)` |
| `WhereBelongsTo("user", &user)` | `WhereBelongsTo(&user, "user")` | `WhereBelongsTo(&user)` |
| `OrWhereBelongsTo("user", &user)` | `OrWhereBelongsTo(&user, "user")` | `OrWhereBelongsTo(&user)` |
| `For("user", user)` | `For(user, "user")` | `For(user)` |
| `Has("posts", 3, posts)` | `Has(3, posts, "posts")` | `Has(3, posts)` |
| `HasOne("profile", profiles)` | `HasOne(profiles, "profile")` | `HasOne(profiles)` |
| `HasWith("tags", 2, tags, pinned)` | `HasWith(2, tags, pinned, "tags")` | `HasWith(2, tags, pinned)` |

Revise as interfaces e os tipos explícitos de função. O último argumento de nome passa de `string` para `...string`. A chamada `Has("posts")` do query builder continua válida. A mudança de `Has` mostrada na tabela diz respeito à factory.

<a name="attaching-and-detaching-models"></a>
### Associar e remover vínculos

Nas tabelas de junção, models ou ponteiros podem identificar a relação quando ela é única. Com ID, UUID ou mais de uma relação compatível, use a forma com nome explícito.

| Antes | Com nome | Apenas com modelos |
| --- | --- | --- |
| `model.Attach(r, &post, "tags", tag)` | `model.AttachTo(r, &post, "tags", tag)` | `model.Attach(r, &post, tag)` |
| `model.Detach(r, &post, "tags", tag)` | `model.DetachFrom(r, &post, "tags", tag)` | `model.Detach(r, &post, tag)` |
| `posts.Attach("tags", tags...)` | `posts.AttachTo("tags", tags...)` | `posts.Attach(tags...)` |

Examine inclusive as linhas que compilam. Em `model.Attach(r, &post, "tags", "abc")`, as duas strings seriam tratadas como valores relacionados e a operação entraria em panic antes de escrever. Para o ID textual, use `model.AttachTo(r, &post, "tags", "abc")`.

Quem já usava `AttachMissing` na linha de desenvolvimento pode escolher `model.AttachMissing(r, &post, tags...)` ou `model.AttachMissingTo(r, &post, "tags", ids...)`. Em `model.AttachMissingWith(r, &post, links, "tags")` o nome passa para o fim.

Aplique a mesma posição em `model.AttachWith(r, &post, links, "tags")`, `posts.AttachWith(links, "tags")` e `model.UpdateJoinRow(r, &post, tag.ID, values, "tags")`. A omissão é possível quando as chaves do mapa ou o argumento de atualização são models que identificam uma única relação. `Sync`, `SyncWith` e `Toggle` ainda recebem o nome primeiro.

### Coluna, relação e parâmetro de rota opcionais

Chamadas comuns de `Latest`, `Oldest` e `FromRoute` continuam funcionando. Ao declarar uma interface ou guardar a referência do método em um tipo explícito, ajuste o último parâmetro para `...string`. A regra também vale para `model.FromRoute` e `model.Related`.

Se `User` tem uma única relação com `Post`, `model.Related[Post](&user, "posts")` pode ser escrito como `model.Related[Post](&user)`. Mantenha o nome se o tipo sozinho não distinguir os relacionamentos.

### Padrões opcionais no ambiente

`env.String`, `env.Int` e `env.Bool` aceitam a omissão do fallback para obter, respectivamente, string vazia, zero e falso. Uma chamada que passa o padrão continua válida. Onde houver uma interface, troque por exemplo `String(string, string) string` por `String(string, ...string) string`. Faça o ajuste correspondente para inteiros e booleanos.

### Validação em um grupo de erros

Troque `r.ValidateInInto(bag, &form, rules...)` por `r.ValidateIntoBag(bag, &form, rules...)`. Os argumentos ficam nas mesmas posições. Verifique se o teste ainda encontra as mensagens no grupo correto quando dois formulários compartilham uma página.

### Trabalho ao terminar uma requisição

Para uma limpeza curta executada depois de enviar a resposta HTTP, substitua `r.OnFinish(fn)` por `r.AfterResponse(fn)`. Se o callback usa o contexto e precisa acontecer antes do envio da resposta ou atender também a comandos, jobs e tarefas agendadas, examine `laravel.OnFinish` e `laravel.OnFinishFor`. Confira em que momento o recurso ainda precisa estar aberto.

<a name="v0-4-0-behavioral-changes"></a>
### Revisar mudanças de comportamento

As próximas alterações afetam a diferença entre uma relação que ainda não foi consultada e uma consulta que não encontrou registro. Teste o caminho de leitura e também o formato entregue ao frontend.

<a name="tracking-loaded-relationships"></a>
#### Incorporar model.Model para registrar relações carregadas

Adicione `model.Model` por valor aos tipos de `models/`, inclusive `models.User`. A adoção pode acontecer um model de cada vez. Structs simples mantêm o comportamento anterior e não há migração de banco para essa mudança. Em `models/post.go`, mantenha as colunas, relações e tags atuais.

```go
package models

import "go.laravel.com/model"

type Post struct {
	model.Model

	ID       int64  `json:"id"`
	EditorID *int64 `json:"editor_id"`
	Editor   *User  `json:"editor,omitzero" model:"belongs_to"`
}
```

Se havia inicializadores posicionais como `Post{1, nil, nil}`, troque-os por campos nomeados como `Post{ID: 1}` antes de incorporar o novo campo.

1. Para decidir se deve buscar o editor, confira `!post.RelationLoaded("editor")`. O valor `post.Editor == nil` também ocorre depois de uma consulta sem correspondência.

2. `LoadMissing` e `LoadManyMissing` pulam relações já consultadas sem resultado, mesmo após alterar a chave estrangeira. Se precisar consultar novamente, use `Load` ou `LoadMany`. `Refresh` repete a consulta dessas relações ao recarregar o model.

3. Com `json:"editor,omitzero"`, a resposta de `web.JSON` e do Inertia omite um editor ainda não carregado e inclui `"editor": null` se a consulta não encontrou ninguém. Prepare a interface para aceitar `null`. `json.Marshal` do Go continua omitindo ambos os casos nulos.

4. `model.Is` também considera a conexão ao comparar chaves primárias. Em um teste com `Post{ID: 1}`, compare os IDs diretamente ou recupere os dois models da mesma conexão.

<a name="v0-3-0"></a>
## v0.3.0

Esta etapa afeta a entrada de formulários, o modelo usado para autenticação e o procedimento de publicação. Revise em conjunto o backend, os listeners do frontend e os scripts de implantação.

### Mudanças que exigem ajustes de API

Procure referências às respostas de sessão expirada, ao modo de manutenção e aos tipos de usuário. Um teste de acesso negado ajuda a distinguir uma falha de autorização de uma falha no formulário.

#### Falha de CSRF passa a responder 403

Quando o token está ausente ou não coincide, `middleware.ValidateCSRFToken` retorna `403 Forbidden`, o erro `middleware.ErrCSRFTokenMismatch` e o cabeçalho `X-CSRF-Error: token-mismatch`. A antiga combinação de 419 e `Page Expired` deixou de ser usada. Revise os usos de ambos em `bootstrap/`, `handlers/` e `tests/`.

No Inertia, use `errors.Is` em `Errors.Render` ou `Errors.Respond` para distinguir esse erro dos demais acessos recusados. Redirecionar toda resposta 403 também afetaria quem realmente não tem autorização.

```go
func renderError(r *web.Request, err error) *web.Response {
	if errors.Is(err, middleware.ErrCSRFTokenMismatch) && r.Header.Get("X-Inertia") != "" {
		return web.Back().
			WithStatus(http.StatusSeeOther).
			With("status", "The page expired. Please try again.")
	}

	return nil
}
```

No cliente, procure `status === 419` nos handlers de `fetch` e no evento `httpException`. Confira o cabeçalho específico, por exemplo `headers["x-csrf-error"] === "token-mismatch"` quando o cliente fornece as chaves em minúsculas.

#### Retirada do modo de manutenção

Os comandos `down` e `up`, a chamada `laravel.IsDownForMaintenance` e `middleware.PreventRequestsDuringMaintenance` foram removidos. A pilha padrão deixa de procurar o arquivo de manutenção em cada requisição.

Remova o middleware se ele aparecia na configuração própria e revise a automação de CI e publicação para retirar os comandos antigos. Se precisar suspender tráfego durante uma mudança, coordene isso pelo balanceador ou pela plataforma de hospedagem.

#### A interface auth.Authenticatable no usuário

O framework passa a consultar métodos em vez de localizar campos pelos nomes `ID`, `Password`, `RememberToken`, `Email` e `EmailVerifiedAt`. Procure o tipo entregue a `auth.Session`, `auth.ModelUsers` e `laravel.Users`, normalmente `models.User`. Adicione os métodos da interface em `models/user.go` com a importação de `strconv`.

```go
func (u User) AuthIdentifier() string {
	return strconv.FormatInt(u.ID, 10)
}

func (u User) AuthPassword() string {
	return u.Password
}

func (u User) AuthRememberToken() string {
	if u.RememberToken == nil {
		return ""
	}

	return *u.RememberToken
}
```

Se houver confirmação de e-mail, implemente também `auth.MustVerifyEmail`.

```go
func (u User) HasVerifiedEmail() bool {
	return u.EmailVerifiedAt != nil
}

func (u User) EmailForVerification() string {
	return u.Email
}
```

Mantenha receptores por valor para o tipo de usuário cumprir o contrato. Se a senha for `*string` e estiver ausente em uma conta social, devolva string vazia.

`AuthIdentifier` precisa conservar o texto que `fmt.Sprint` produzia a partir do ID anterior. Para `int64`, a conversão decimal com `strconv.FormatInt` mantém o vínculo com sessões e cookies existentes. `HasVerifiedEmail` passa a decidir a confirmação independentemente da representação interna da data ou de um booleano.

O compilador identifica contratos de login incompletos. Há uma exceção importante. `auth.RequireVerifiedEmail` confere a interface de verificação quando o usuário autenticado chega ao middleware. Se faltar o método, ocorre um panic. Inclua essa rota nos testes.

### Fallbacks, discos e ULIDs

O fallback recebe apenas GET e HEAD. Um POST para uma página inexistente recebe 404 sem executar o fallback e seu middleware. Sob o prefixo de API, a resposta 404 é JSON. Para encaminhar outros métodos de propósito, registre uma rota explícita como `route.Any("/{path...}", ...)`.

Os discos locais montados aparecem em `route:list` como rotas GET, HEAD e PUT em `/storage/{path...}`. Nomes como `storage.public` são preservados.

`str.ULID`, `factory.Faker.ULID` e chaves automáticas com `db:",ulid"` passam a produzir letras minúsculas. Ajuste testes e expressões regulares. As validações `routing.ULID` e `rule.ULID` ainda aceitam valores maiúsculos. Para `model.Find`, `model.FromRoute` e `WhereEq`, consulte o texto com a capitalização armazenada.

Em PostgreSQL e SQLite, confira a comparação e ordenação de texto sensível a maiúsculas. Se optar por normalizar dados antigos, prepare uma migração para as chaves e todas as referências, como `UPDATE posts SET id = lower(id)` e `UPDATE comments SET post_id = lower(post_id)`. Verifique colisões, teste a migração em uma cópia e planeje a retirada e restauração das restrições de chave estrangeira que impedem essas atualizações.

No fallback web, a exceção antiga de CSRF pode ser retirada.

```go
// Before
route.Fallback(func(*web.Request) *web.Response {
	return web.Abort(http.StatusNotFound)
}).Without(middleware.ValidateCSRFToken{})

// After
route.Fallback(func(*web.Request) *web.Response {
	return web.Abort(http.StatusNotFound)
})
```

<a name="v0-2-0"></a>
## v0.2.0

Esta etapa leva o contexto de execução a mais operações. Localize também wrappers internos e chamadas de teste. Eles podem repetir uma assinatura que já foi atualizada no handler principal.

### Mudanças obrigatórias de assinatura

Revise autorização, canais, cache, armazenamento, banco e Redis em grupos pequenos. A cada mudança, execute os testes daquele pacote e confirme o comportamento do chamador.

#### Contexto em auth.Ability e auth.GuestAbility

Em `go.laravel.com/auth`, as políticas `auth.Ability[U]` e `auth.GuestAbility[U]` passam a receber `ctx context.Context` antes dos demais argumentos. Atualize também `auth.Allows` e `auth.AuthorizeFor` para fornecer o contexto primeiro.

```go
// Before
func UpdatePost(post *models.Post) auth.Ability[models.User] {
	return func(user *models.User) error {
		return auth.Allow(user.ID == post.UserID)
	}
}

func DeletePost(ctx context.Context, post *models.Post) auth.Ability[models.User] {
	return func(user *models.User) error {
		commented, err := model.Query[models.Comment]().WhereEq("post_id", post.ID).Exists(ctx)
		if err != nil {
			return err
		}

		return auth.Allow(user.ID == post.UserID && !commented)
	}
}

// Handlers and callers
auth.Authorize(r, policies.DeletePost(r, &post))
auth.AuthorizeFor(&team, policies.CreateProject())
auth.Allows(&team, policies.CreateProject())
```



```go
// After
func UpdatePost(post *models.Post) auth.Ability[models.User] {
	return func(_ context.Context, user *models.User) error {
		return auth.Allow(user.ID == post.UserID)
	}
}

func DeletePost(post *models.Post) auth.Ability[models.User] {
	return func(ctx context.Context, user *models.User) error {
		commented, err := model.Query[models.Comment]().WhereEq("post_id", post.ID).Exists(ctx)
		if err != nil {
			return err
		}

		return auth.Allow(user.ID == post.UserID && !commented)
	}
}

// Handlers and callers
auth.Authorize(r, policies.DeletePost(&post))
auth.AuthorizeFor(r, &team, policies.CreateProject())
auth.Allows(r, &team, policies.CreateProject())
```

Confira wrappers como `orAdmin` e testes que chamam a política diretamente, por exemplo `policies.UpdatePost(&post)(t.Context(), &user)`. Atualize os exemplos de `.agents/skills/auth-and-authorization/SKILL.md` se existirem no projeto.

#### Usuário tipado em canais privados e de presença

Em `go.laravel.com/routing`, `channel.Private` e `channel.Presence` recebem callbacks com o ponteiro `*U` do usuário autenticado. O visitante anônimo recebe 403 antes de entrar no callback. Procure os registros em `routes/channels.go` e em pacotes que chamam `app.Channels`.

```go
// Before
func Channels(channel *routing.Channels) {
	channel.Private("orders.{order}", func(r *web.Request) (bool, error) {
		user := r.User[models.User]()
		if user == nil {
			return false, nil
		}
		order, err := model.FromRoute[models.Order](r, "order")
		if err != nil {
			return false, err
		}

		return order.UserID == user.ID, nil
	})

	channel.Presence("teams.{team}", func(r *web.Request) (*broadcast.Member, error) {
		user := r.User[models.User]()
		if user == nil || strconv.FormatInt(user.TeamID, 10) != r.PathValue("team") {
			return nil, nil
		}

		return &broadcast.Member{ID: strconv.FormatInt(user.ID, 10)}, nil
	})
}
```



```go
// After
func Channels(channel *routing.Channels) {
	channel.Private("orders.{order}", func(r *web.Request, user *models.User) (bool, error) {
		order, err := model.FromRoute[models.Order](r, "order")
		if err != nil {
			return false, err
		}

		return order.UserID == user.ID, nil
	})

	channel.Presence("teams.{team}", func(r *web.Request, user *models.User) (*broadcast.Member, error) {
		if strconv.FormatInt(user.TeamID, 10) != r.PathValue("team") {
			return nil, nil
		}

		return &broadcast.Member{ID: strconv.FormatInt(user.ID, 10)}, nil
	})
}
```

Para uma integração que autentica por token assinado ou que não conhece o model de usuário da aplicação, use `channel.PrivateRequest` ou `channel.PresenceRequest`. Neste formato, o callback recebe `*web.Request` e deve implementar a verificação de acesso apropriada.

#### Seleção adiada do cache e das travas

O contexto chega à operação efetiva. Ao escolher o armazenamento, troque `cache.Named(ctx, name)` por `cache.Use(name)`. A seleção por requisição vira `cache.Memo()`. Para travas, use `cache.Lock(name, ttl)` ou `cache.RestoreLock(name, owner)`.

Onde havia `cache.RestoreLock(ctx, name, "").ForceRelease(ctx)`, a forma direta é `cache.ForceReleaseLock(ctx, name)`. Revise também `s.UseCache` e o ponto em que cada operação recebe o contexto.

```go
// Before
reports := cache.Named(r, "database")
total, err := reports.Remember[int](r, "reports:total", time.Hour, countOrders)

theme, ok, err := cache.Memo(r).Get[string](r, "settings:theme")
acquired, err := cache.Lock(r, "reports", 10*time.Second).Run(r, generateReport)
_, err = cache.RestoreLock(ctx, "processing", j.Owner).Release(ctx)
err = cache.RestoreLock(r, "processing", "").ForceRelease(r)
s.UseCache(cache.Named(ctx, "database"))
```



```go
// After
reports := cache.Use("database")
total, err := reports.Remember(r, "reports:total", time.Hour, countOrders)

theme, ok, err := cache.Memo().Get[string](r, "settings:theme")
acquired, err := cache.Lock("reports", 10*time.Second).Run(r, generateReport)
_, err = cache.RestoreLock("processing", j.Owner).Release(ctx)
err = cache.ForceReleaseLock(r, "processing")
s.UseCache(cache.Use("database"))
```

#### Metadados e construção de discos

No pacote `go.laravel.com/storage`, `Disk.Stat` substitui `Disk.Metadata`. Agora há também helpers de pacote `storage.Stat` e `storage.Build`. Procure chamadas de `.Metadata` e `storage.From` e confira se a operação usa o disco padrão ou uma configuração específica.

```go
// Before
meta, err := storage.From(r).Metadata(r, "reports/monthly.csv")
diskMeta, err := storage.Use("s3").Metadata(r, "reports/monthly.csv")
imports, err := storage.From(ctx).Build(config.LocalDisk{Root: "/var/imports"})
```



```go
// After
meta, err := storage.Stat(r, "reports/monthly.csv")
diskMeta, err := storage.Use("s3").Stat(r, "reports/monthly.csv")
imports, err := storage.Build(ctx, config.LocalDisk{Root: "/var/imports"})
```

#### db.Writer devolve um contexto

`db.Writer(ctx)` produz um `context.Context` vinculado ao escritor primário, seguindo o padrão de `db.Connection` e `db.Outside`. Repasse esse contexto à consulta que precisa ler no primário.

```go
// Before
post, err := db.Table("posts").On(db.Writer(r)).Find[models.Post](r, id)
```



```go
// After
post, err := db.Table("posts").Find[models.Post](db.Writer(r), id)
// Also works with models and raw queries:
post, err := model.Find[models.Post](db.Writer(r), id)
```

Se realmente precisar do objeto `*db.DB` do escritor, use `db.From(r).Writer()`.

#### Separar o cliente Redis do gerenciador

`redis.From(ctx)` devolve diretamente o cliente padrão e `redis.Default(ctx)` foi removido. O registro dinâmico de conexões com `Add` e `Remove` pertence a `redis.Manager(ctx)`. Examine cada uso de `redis.From` para distinguir chamadas de cliente e operações de gerência.

```go
// Before
views, err := redis.Default(r).Incr(r, "post:42:views").Result()
redis.From(ctx).Add("team:"+team.Slug, config.RedisConnection{URL: team.RedisURL})
err = redis.From(ctx).Remove("team:" + team.Slug)
```



```go
// After
views, err := redis.From(r).Incr(r, "post:42:views").Result()
redis.Manager(ctx).Add("team:"+team.Slug, config.RedisConnection{URL: team.RedisURL})
err = redis.Manager(ctx).Remove("team:" + team.Slug)
```

### Leituras após gravação, proxies e regras de validação

O comportamento sticky passa a ser ativado por padrão. Depois de uma escrita, a mesma requisição, comando ou job consulta o primário pelo restante da unidade de trabalho, mesmo com réplicas de leitura. Se a aplicação depende de leituras independentes, configure `DB_STICKY=false` ou `Sticky: config.NeverSticky` na conexão nomeada.

Em `TRUSTED_PROXIES="*"`, a confiança fica restrita ao par imediato indicado por `RemoteAddr`. Em infraestrutura com vários proxies, informe explicitamente seus IPs ou faixas CIDR para interpretar corretamente os encaminhamentos.

A v0.2.0 passou a aceitar regras `rule.Field(...)` diretamente em `r.ValidateInto`, `r.ValidateInInto` e `r.QueryInto`. Isso permite usar dados carregados no handler sem criar structs auxiliares descartáveis. Ao continuar para v0.4.0, lembre a troca de nome para `r.ValidateIntoBag`.
