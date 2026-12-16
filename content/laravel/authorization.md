<a name="introduction"></a>
## Quem pode realizar esta ação

Uma conta conectada pode ler um artigo público sem ter permissão para alterá-lo. A autorização decide se aquela pessoa pode executar uma ação naquele recurso. Coloque a decisão perto da regra de negócio e consulte-a antes de fazer a alteração.

```go
if err := auth.Authorize(r, policies.UpdatePost(&post)); err != nil {
	return web.Fail(err)
}
```

[Autenticação](authentication.md)

<a name="writing-abilities"></a>
## Policies e abilities

Uma `policy` reúne as regras de um tipo de recurso. Cada `ability` representa uma ação, como editar um post. O exemplo recebe o artigo e testa se o usuário é seu autor. `auth.Allow` devolve `nil` para permitir a operação e uma recusa quando a condição falha.

```go
package policies

import (
	"github.com/laravel/go-framework/auth"

	"app/models"
)

func UpdatePost(post *models.Post) auth.Ability[models.User] {
	return func(user *models.User) error {
		return auth.Allow(user.ID == post.UserID)
	}
}

func DeletePost(post *models.Post) auth.Ability[models.User] {
	return func(user *models.User) error {
		return auth.Allow(user.ID == post.UserID)
	}
}
```

<a name="denying-with-a-message"></a>
### Como comunicar uma recusa

`auth.Deny` permite explicar ao usuário o que faltou. Em alguns casos, a existência do próprio registro é privada. Uma resposta de recurso não encontrado pode ser mais apropriada. Escolha de acordo com o que a pessoa pode descobrir.

| Função | Resposta |
| --- | --- |
| `auth.Allow(false)` | HTTP 403 com a mensagem padrão |
| `auth.Deny("...")` | HTTP 403 com a mensagem escolhida |
| `auth.DenyAsNotFound()` | HTTP 404 sem confirmar a existência do registro |
| `auth.DenyWithStatus(401)` | Status escolhido com a mensagem correspondente |

```go
func UpdatePost(post *models.Post) auth.Ability[models.User] {
	return func(user *models.User) error {
		if user.ID != post.UserID {
			return auth.Deny("You do not own this post.")
		}

		return nil
	}
}
```

<a name="abilities-without-a-record"></a>
### Ações sem um registro

Antes de criar uma publicação, ainda não existe um post a verificar. A regra pode examinar apenas a pessoa e exigir, por exemplo, um endereço de e-mail confirmado. A mesma estratégia vale para uma página de administração.

```go
func CreatePost() auth.Ability[models.User] {
	return func(user *models.User) error {
		return auth.Allow(user.EmailVerifiedAt != nil)
	}
}
```

```go
func ViewAdminDashboard() auth.Ability[models.User] {
	return func(user *models.User) error {
		return auth.Allow(user.IsAdmin)
	}
}
```

<a name="guests"></a>
### Permissões de visitantes

`auth.Ability` recusa visitantes antes de chamar a regra. Para uma página de leitura pública, escolha `auth.GuestAbility` e trate um usuário nulo. Um artigo publicado pode ficar disponível, enquanto um rascunho exige uma decisão sobre a pessoa conectada.

```go
func ViewPost(post *models.Post) auth.GuestAbility[models.User] {
	return func(user *models.User) error {
		return auth.Allow(post.Published || user != nil && user.ID == post.UserID)
	}
}
```

<a name="allowing-administrators-everything"></a>
### Uma regra comum para administradores

Um `wrapper` recebe outra função e verifica uma condição antes de passar o controle a ela. Ele pode aceitar um administrador, recusar uma conta suspensa ou delegar a escolha à regra do artigo. A ordem importa quando a mesma pessoa atende a mais de uma condição.

```go
func orAdmin(ability auth.Ability[models.User]) auth.Ability[models.User] {
	return func(user *models.User) error {
		if user.IsAdmin {
			return nil
		}

		return ability(user)
	}
}

func DeletePost(post *models.Post) auth.Ability[models.User] {
	return orAdmin(func(user *models.User) error {
		return auth.Allow(user.ID == post.UserID)
	})
}
```

<a name="abilities-that-query-the-database"></a>
### Decisões que consultam o banco

Para decidir se um post pode ser excluído, talvez seja preciso descobrir se já recebeu respostas. A função pode receber o contexto da requisição e consultar a base. Propague os erros de leitura para evitar interpretar uma falha como permissão.

```go
import (
	"context"

	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/model"

	"app/models"
)

func DeletePost(ctx context.Context, post *models.Post) auth.Ability[models.User] {
	return func(user *models.User) error {
		if user.ID != post.UserID {
			return auth.Deny("You do not own this post.")
		}

		commented, err := model.Query[models.Comment]().Where("post_id", "=", post.ID).Exists(ctx)
		if err != nil {
			return err
		}
		if commented {
			return auth.Deny("You can't delete a post with comments.")
		}

		return nil
	}
}
```

<a name="checking-abilities"></a>
## Verificar uma ability

`auth.Authorize` entrega um erro quando a ação é recusada. Em um handler, encaminhe esse erro com `web.Fail` antes de alterar o registro. `auth.Can` devolve um booleano e ajuda a decidir se um botão deve aparecer. Uma ability comum recusa visitantes com HTTP 403.

```go
package posts

import (
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
	"app/policies"
)

func Edit(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, policies.UpdatePost(&post)); err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Posts/Edit", inertia.Props{"post": post})
}

func Show(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	canDelete, err := auth.Can(r, policies.DeletePost(&post))
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Posts/Show", inertia.Props{"post": post, "canDelete": canDelete})
}
```

[Como comunicar uma recusa](#denying-with-a-message) · [Autenticação](authentication.md#retrieving-the-logged-in-user) · [Permissões de visitantes](#guests)

<a name="authorizing-a-form"></a>
### Autorizar um formulário

Em uma estrutura de formulário, o método `Authorize` centraliza a regra de quem pode enviar os dados. Assim os handlers que usam `r.Validate` passam pelo mesmo teste de permissão ao processar a entrada.

```go
type UpdatePost struct {
	Title string `json:"title"`
}

func (UpdatePost) Authorize(r *web.Request) error {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return err
	}

	return auth.Authorize(r, policies.UpdatePost(&post))
}

func (UpdatePost) Rules() validation.Rules {
	return validation.Rules{"title": {rule.Required, rule.Max(255)}}
}
```

[Validação](validation.md#authorizing-the-request)

<a name="checking-types-other-than-users"></a>
### Verificar outras entidades

Um plano da equipe pode limitar quantos projetos ela cria. Modele uma ability para a própria equipe e use `auth.Allows` com essa entidade. A regra também pode receber explicitamente outra pessoa quando um job ou comando precisa avaliar permissões fora de uma sessão.

```go
func CreateProject() auth.Ability[models.Team] {
	return func(team *models.Team) error {
		return auth.Allow(team.ProjectsCount < team.ProjectLimit)
	}
}
```

```go
allowed, err := auth.Allows(&team, policies.CreateProject())
```

```go
func Publish(ctx context.Context, author *models.User, post *models.Post) error {
	if err := policies.UpdatePost(post)(author); err != nil {
		return err
	}

	return model.Update(ctx, post, db.Values{"published_at": date.Now(ctx)})
}
```

[Estrutura de diretórios](structure.md#business-logic)

<a name="sharing-abilities-with-the-frontend"></a>
## Informar o front-end

Envie ao componente uma indicação calculada no servidor, como a possibilidade de editar o post. Templates podem receber funções auxiliares e o Inertia pode receber propriedades compartilhadas. Ao submeter a ação, verifique a regra novamente no servidor. Controles ocultos podem ser contornados por uma requisição direta.

```html
{{if can (updatePost .Post)}}<a href="{{route "posts.edit" "post" .Post.ID}}">Edit</a>{{end}}
```

```go
func share(r *web.Request) (inertia.Props, error) {
	user := r.User[models.User]()
	canCreate, err := auth.Can(r, policies.CreatePost())
	if err != nil {
		return nil, err
	}

	return inertia.Props{
		"auth": map[string]any{
			"user":        user,
			"permissions": map[string]any{"post": map[string]bool{"create": canCreate}},
		},
	}, nil
}
```

[Inertia com React, Vue ou Svelte](inertia.md) · [Verificar uma ability](#checking-abilities) · [Templates](templates.md)

<a name="testing"></a>
## Testar permissões

Crie um autor e outro leitor. Com `ActingAs`, envie a mesma alteração em nome de cada um. Confira a resposta e o estado final no banco. Também é possível chamar a função da policy diretamente para testar condições sem inicializar o servidor.

```go
package feature_test

import (
	"strconv"
	"testing"

	"github.com/laravel/go-framework/model"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestOnlyTheAuthorMayUpdateAPost(t *testing.T) {
	client := tests.New(t)
	author := client.Create(factories.User)
	other := client.Create(factories.User)
	post := models.Post{UserID: author.ID, Title: "Hello"}
	if err := model.Create(client.Context(), &post); err != nil {
		t.Fatal(err)
	}
	path := "/posts/" + strconv.FormatInt(post.ID, 10)

	client.ActingAs(&other).PutJSON(path, map[string]string{"title": "Goodbye"}).
		AssertForbidden().
		AssertJSONPath("message", "You do not own this post.")

	client.ActingAs(&author).PutJSON(path, map[string]string{"title": "Goodbye"}).AssertRedirect(path)
}
```

[Autenticação](authentication.md#testing) · [Como comunicar uma recusa](#denying-with-a-message)
