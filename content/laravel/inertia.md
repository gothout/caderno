<a name="introduction"></a>
## Como a página recebe os dados do Go?

Imagine abrir o perfil de uma pessoa, editar a foto e voltar à lista sem recarregar todo o site. O Inertia permite essa navegação usando as próprias rotas do Laravel. Cada handler escolhe um componente e entrega os dados que ele precisa, chamados de `props`. Assim, você pode criar a interface sem manter outra API só para alimentar essas telas.

O projeto inicial usa React, TypeScript, Tailwind e Vite. Os exemplos abaixo seguem essa estrutura. O Inertia também trabalha com Vue e Svelte, desde que você configure o adaptador do framework escolhido.

<a name="the-inertia-middleware"></a>
## Onde o Inertia entra na requisição

Em `bootstrap/app.go`, registre `inertia.Middleware` no grupo web depois da autenticação. Essa ordem permite compartilhar o usuário que fez login. Uma rota comum de `routes/api.go` fica fora desse grupo e não pode renderizar uma página Inertia.

`RootView` indica o documento HTML que envolve a página. `RootID` deve coincidir com o elemento escolhido ao chamar `createInertiaApp`. O valor inicial de ambos é `app`. Os demais campos são opcionais e controlam os dados compartilhados, a página de erro, as versões dos arquivos e o tratamento de históricos, números grandes e erros de validação.

```go
package bootstrap

import (
	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/web"

	"app/models"
	"app/resources"
)

func Options() laravel.Options {
	return laravel.Options{
		// ...
		Views: resources.Views,
		Middleware: func(m *laravel.Middleware, cfg *config.Config) {
			m.Web.Append(auth.Session[models.User]{})
			m.Web.Append(inertia.Middleware{
				Share:     share,
				ErrorPage: "Error",
			})
		},
	}
}

func share(r *web.Request) (inertia.Props, error) {
	return inertia.Props{
		"name":      config.From(r).App.Name,
		"auth.user": models.CurrentUser(r),
	}, nil
}
```

<a name="the-root-view"></a>
## O documento HTML da primeira visita

Ao abrir um endereço diretamente, o navegador recebe a página inteira. Nos cliques seguintes, o Inertia pode pedir só os dados da próxima página em JSON. Confira a diferença na aba Rede do navegador.

O arquivo `resources/views/app.html` recebe um `inertia.Root`. Use `.Body` para o conteúdo e `.Head` para título e metadados. O Laravel já preparou o HTML desses dois campos. `.Component` identifica a tela, `.Props` expõe os dados do componente, `.URL` e `.Version` indicam o endereço e a versão dos arquivos. `.SSR` informa se o servidor gerou o conteúdo da página.

Para aplicar uma classe de tema ao documento todo, passe o valor com `inertia.ViewData` antes de renderizar e leia `.Data`. Como uma visita parcial dispensa esse documento, use `inertia.Location` ao mudar o tema para forçar uma carga completa. Fora do modo de depuração, reinicie a aplicação após refazer o build do Vite.

```html
<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        {{viteReactRefresh}}
        {{vite "resources/js/app.tsx" (print "resources/js/pages/" .Component ".tsx")}}
        {{.Head}}
    </head>
    <body>
        {{.Body}}
    </body>
</html>
```

```go
func Dashboard(r *web.Request) *web.Response {
	inertia.ViewData(r, "theme", "dark")

	return inertia.Render("Dashboard", inertia.Props{})
}
```

```html
<html lang="en" class="{{.Data.theme}}">
```

```go
func ToggleTheme(r *web.Request) *web.Response {
	theme := "dark"
	if c, err := r.Cookie("theme"); err == nil && c.Value == "dark" {
		theme = "light"
	}

	return inertia.Location(cmp.Or(r.Header.Get("Referer"), "/")).WithCookie(cookie.Forever("theme", theme))
}
```

<a name="rendering-pages"></a>
## Como exibir uma tela

O primeiro exemplo executa `inertia.Render` no handler. Leia `Users/Show` como um caminho a partir de `resources/js/pages`. Na estrutura inicial, ele identifica o componente `Users/Show.tsx`, que recebe as propriedades pelo nome. Se uma tela usa apenas os dados compartilhados, registre `route.Inertia` em `routes/web.go` com o endereço e o componente.

```go
package users

import (
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Users/Show", inertia.Props{"user": user})
}
```

```tsx
export default function Show({ user }: { user: { name: string; email: string } }) {
    return (
        <div>
            <h1>{user.name}</h1>
            <p>{user.email}</p>
        </div>
    );
}
```

```go
route.Inertia("/about", "About")
```

<a name="props"></a>
### Escolha os dados que podem sair do servidor

`inertia.Props` associa nomes a valores que podem virar JSON. A chave `auth.permissions` cria um campo dentro de `auth`. O componente precisa usar exatamente os mesmos nomes. Compare a resposta quando você omite uma chave e quando envia um ponteiro `nil`. Nesse segundo caso a chave existe com o valor `null`.

Inspecione o JSON se tiver dúvidas sobre privacidade. Qualquer pessoa com acesso à tela consegue ler todas as propriedades, até as que o componente ignora. Exclua senhas e campos internos com `json:"-"` ou monte uma estrutura específica para a resposta.

```go
return inertia.Render("Users/Show", inertia.Props{
	"user":             user,
	"auth.permissions": []string{"users.edit"},
})
```

```go
props := inertia.Props{"user": user}
if user.EmailVerifiedAt == nil {
	props["verificationNotice"] = "Please verify your email address."
}

return inertia.Render("Users/Show", props)
```

<a name="lazy-deferred-and-other-props"></a>
### Quando calcular e como combinar uma propriedade

Um perfil pode aparecer imediatamente e buscar os artigos depois. Passe a consulta como função que recebe o contexto e devolve um valor e um erro. Ela roda após o retorno do handler, quando a resposta precisa daquele valor. Uma recarga parcial que não solicita os artigos evita a consulta.

`Lazy` calcula o dado apenas quando ele participa da resposta. `Optional` exige uma solicitação explícita da página. `Defer` inicia uma busca logo após a primeira exibição. Agrupe buscas independentes pelo nome e mostre um conteúdo provisório com `Deferred`. `Always` inclui o valor até em recargas parciais.

Para carregar mais resultados, `Merge` acrescenta itens. `Prepend` coloca os novos no início e `MatchOn("id")` substitui itens repetidos. `AppendAt` e `PrependAt` atuam em uma lista interna, deixando os links de paginação serem substituídos. `DeepMerge` combina níveis aninhados. `Scroll` prepara a paginação para `InfiniteScroll`. Ajuste `Wrapper` quando a lista estiver fora de `data`.

`Once` conserva um valor entre visitas. Defina a validade com `Until` e uma chave compartilhada com `As`. Você pode combinar estratégias, como `Defer(fn).Merge()`. Um erro da consulta normalmente interrompe a resposta. Em dados adiáveis e independentes, `Rescue` registra a falha e permite que os outros valores cheguem.

```go
package users

import (
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Users/Show", inertia.Props{
		"user": user,
		"posts": inertia.Defer(model.Query[models.Post]().Where("user_id", "=", user.ID).Latest("created_at").Get),
	})
}
```

```tsx
import { Deferred } from '@inertiajs/react';

type Post = { id: number; title: string };

export default function Show({ user, posts }: { user: { name: string }; posts?: Post[] }) {
    return (
        <div>
            <h1>{user.name}</h1>

            <Deferred data="posts" fallback={<p>Loading posts...</p>}>
                <ul>
                    {posts?.map((post) => (
                        <li key={post.id}>{post.title}</li>
                    ))}
                </ul>
            </Deferred>
        </div>
    );
}
```

```go
func Index(r *web.Request) *web.Response {
	users, err := model.Query[models.User]().OrderBy("id").Paginate(r, r.Page(15))
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Users/Index", inertia.Props{
		"users": inertia.Merge(users).AppendAt("data").MatchOn("data.id"),
	})
}
```

```go
"posts": inertia.Defer(model.Query[models.Post]().Latest("created_at").Get).Rescue(),
```

<a name="load-when-visible"></a>
### Carregar ao entrar na área visível

Comentários no fim de uma matéria podem custar uma consulta que muitos leitores nunca verão. Declare a propriedade com `Optional` e envolva a seção em `WhenVisible`. O componente solicita os dados quando se aproxima da tela. Ajuste `buffer` em pixels para antecipar a busca e reserve espaço para a mensagem de carregamento.

```go
func Show(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Posts/Show", inertia.Props{
		"post":     post,
		"comments": inertia.Optional(model.Query[models.Comment]().Where("post_id", "=", post.ID).Get),
	})
}
```

```tsx
import { WhenVisible } from '@inertiajs/react';

type Comment = { id: number; body: string };

export default function Show({ post, comments }: { post: { title: string }; comments?: Comment[] }) {
    return (
        <article>
            <h1>{post.title}</h1>

            <WhenVisible data="comments" fallback={<p>Loading comments...</p>}>
                <ul>
                    {comments?.map((comment) => (
                        <li key={comment.id}>{comment.body}</li>
                    ))}
                </ul>
            </WhenVisible>
        </article>
    );
}
```

<a name="large-integers"></a>
### Como preservar identificadores grandes

O tipo `Number` do JavaScript só garante inteiros exatos até 9.007.199.254.740.991 em valor absoluto. Arredondar um identificador maior pode criar links para outro registro. Habilite `PreserveBigIntegers` no middleware ou use `inertia.PreserveBigIntegers(r)` só na tela afetada. O cliente reconstrói esses valores como `BigInt`, inclusive nos dados temporários. Declare `bigint` no TypeScript e teste o endereço final do link.

```go
m.Web.Append(inertia.Middleware{
	Share:               share,
	ErrorPage:           "Error",
	PreserveBigIntegers: true,
})
```

<a name="shared-data"></a>
## Informações usadas em várias páginas

O nome da aplicação e o usuário da barra de navegação podem vir de `Share`. Para um visitante sem login, o usuário vale `null`. Se o handler fornecer uma propriedade de mesmo nome, ela prevalece. Um erro em `Share` interrompe a requisição.

Essa função roda antes do handler. Para que o contador do carrinho mostre o item recém-adicionado, adie o cálculo com uma função. Depois de entrar ou sair da conta, faça um redirecionamento. Evite compartilhar listas grandes que quase nenhuma tela usa.

```go
package bootstrap

import (
	"context"

	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/session"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func share(r *web.Request) (inertia.Props, error) {
	return inertia.Props{
		"name":      config.From(r).App.Name,
		"auth.user": models.CurrentUser(r),
		"cartCount": inertia.Lazy(func(context.Context) (int, error) {
			cart, _ := session.Value[[]string](r.Session(), "cart")

			return len(cart), nil
		}),
	}, nil
}
```

<a name="prefetching"></a>
## Antecipar uma visita

Com `prefetch`, o componente `Link` pode carregar a próxima página assim que o ponteiro passa sobre o link. Parte dessas visitas nunca resulta em clique. Antes de contar uma visualização ou registrar uma atividade, verifique `r.IsPrefetch()`. Faça o teste passando o mouse sobre o link e observando o registro de acessos.

```tsx
import { Link } from '@inertiajs/react';

<Link href="/dashboard" prefetch>
    Dashboard
</Link>
```

```go
func Show(r *web.Request) *web.Response {
	// Load the post...

	if !r.IsPrefetch() {
		// Count the view...
	}

	return inertia.Render("Posts/Show", inertia.Props{"post": post})
}
```

<a name="forms"></a>
## Envio de formulários

`Form` e `useForm` enviam uma requisição HTTP ao handler. No servidor, valide os campos, grave o registro e redirecione para a tela seguinte. Na interface, mostre o erro junto ao campo correspondente. Experimente enviar o exemplo de publicação primeiro com o título em branco e depois preenchido.

```tsx
import { Form } from '@inertiajs/react';

export default function Create() {
    return (
        <Form action="/posts" method="post">
            {({ errors, processing }) => (
                <>
                    <input name="title" />
                    {errors.title && <p>{errors.title}</p>}

                    <button type="submit" disabled={processing}>Publish</button>
                </>
            )}
        </Form>
    );
}
```

<a name="validation-errors"></a>
### Mensagens de validação

Se `r.Validate` falhar, o Laravel volta à página anterior e inclui as mensagens em `errors`. Normalmente cada campo recebe a primeira mensagem. Com `AllErrors`, cada valor vira uma lista de mensagens. Ajuste a interface para exibir essa lista.

Uma regra de negócio descoberta após a validação, como um nome indisponível, pode devolver `web.Invalid`. Para distinguir dois formulários na mesma página, use `r.ValidateIn` ou a opção `errorBag`. Por exemplo, `errors.login.email` identifica o campo do formulário de entrada.

```go
return web.Invalid("name", "This name is already in use.")
```

<a name="flash-data"></a>
### Uma confirmação que aparece uma vez

Depois de salvar, envie uma mensagem com `inertia.Flash` e redirecione. A página seguinte lê `usePage().flash`. Quando alguém volta pelo histórico, o aviso de sucesso antigo não reaparece. Qualquer valor que possa virar JSON serve. Para mostrar o aviso na própria resposta, chame `Flash` antes de `Render`.

```go
func Store(r *web.Request) *web.Response {
	// Create the user...

	inertia.Flash(r, "toast", "User created!")

	return web.Back()
}
```

```tsx
import { usePage } from '@inertiajs/react';

export default function Layout({ children }: { children: React.ReactNode }) {
    const { flash } = usePage();

    return (
        <main>
            {flash.toast && <div className="toast">{flash.toast}</div>}
            {children}
        </main>
    );
}
```

<a name="redirects"></a>
### Redirecionamento e posição na página

Use `web.Redirect` para navegar dentro da aplicação. Após uma alteração com PUT, PATCH ou DELETE, o middleware transforma um redirecionamento 302 em 303, fazendo a próxima requisição usar GET. Para abrir um site externo ou recarregar o documento inteiro, use `inertia.Location`.

O navegador guarda localmente o trecho do endereço que começa com cerquilha. Antes de redirecionar um artigo antigo, chame `inertia.PreserveFragment` para manter a posição de leitura no artigo novo. Esse recurso e `Flash` precisam de sessão.

```go
func Billing(r *web.Request) *web.Response {
	return inertia.Location("https://billing.stripe.com/p/session/test_123")
}
```

```go
func OldArticle(r *web.Request) *web.Response {
	inertia.PreserveFragment(r)

	return web.Redirect("/articles/new-slug")
}
```

<a name="error-pages"></a>
## Páginas de erro com o mesmo layout

Configure `ErrorPage` para apontar ao componente que recebe `status`, `message` e os dados compartilhados. Os pedidos de JSON ainda recebem JSON e os erros de servidor em modo de depuração mostram o diagnóstico.

Quando nenhuma rota combina, os middlewares da rota não rodam. Por isso o projeto termina `routes/web.go` com uma rota de último recurso que responde 404. Assim, quem abrir um endereço inexistente ainda verá a navegação habitual.

```go
route.Fallback(func(*web.Request) *web.Response {
	return web.Abort(http.StatusNotFound)
})
```

<a name="rendering-an-error-as-a-page"></a>
### Uma página para um erro específico

Uma cobrança recusada pode oferecer um botão para trocar o cartão. Dê ao tipo de erro um método `Respond` que renderize essa página com as ações disponíveis. A resposta desse método tem prioridade sobre o componente genérico de erro.

```go
type CardDeclined struct {
	Code string
}

func (e *CardDeclined) Error() string {
	return "Your card was declined."
}

func (e *CardDeclined) Respond(r *web.Request) *web.Response {
	return inertia.Render("Billing/CardDeclined", inertia.Props{"code": e.Code}).
		WithStatus(http.StatusPaymentRequired)
}
```

<a name="expired-pages"></a>
### Formulário aberto com sessão expirada

Se a proteção CSRF recusar o envio, o Laravel pode responder com 419 antes que o middleware do Inertia comece. Para evitar que a página de erro apareça em uma janela sobre o formulário, configure `Errors.Respond` em `bootstrap/app.go`. O exemplo verifica o cabeçalho `X-Inertia` e redireciona com 303. Preserve as duas condições para limitar esse comportamento às visitas do Inertia e evitar a repetição de uma operação de escrita.

Guarde o aviso temporário na sessão e compartilhe a mensagem na próxima página. O recurso `inertia.Flash` depende de um middleware que ainda não rodou. Escolha um nome diferente de `status` e `message` para evitar conflitos com a página de erro.

```go
func finishError(r *web.Request, res *web.Response, err error) *web.Response {
	if res.Status == 419 && r.Header.Get("X-Inertia") != "" {
		return web.Back().
			WithStatus(http.StatusSeeOther).
			With("notice", "The page expired. Please try again.")
	}

	return res
}
```

```go
func share(r *web.Request) (inertia.Props, error) {
	return inertia.Props{
		// The application's name and user...
		"notice": r.Session().Get("notice"),
	}, nil
}
```

<a name="history-encryption"></a>
## Privacidade ao voltar pelo histórico

O botão Voltar pode restaurar dados antigos sem consultar o servidor. Ative `EncryptHistory` e chame `inertia.ClearHistory(r)` durante a saída da conta. A página seguinte orienta o navegador a descartar a chave, impedindo a restauração das páginas cifradas. Para proteger apenas uma tela, chame `inertia.EncryptHistory(r)` no handler dela. A API Web Crypto exige HTTPS ou localhost.

```go
m.Web.Append(inertia.Middleware{
	Share:          share,
	ErrorPage:      "Error",
	EncryptHistory: true,
})
```

```go
inertia.EncryptHistory(r)

return inertia.Render("Billing/Invoices", inertia.Props{"invoices": invoices})
```

<a name="live-props"></a>
## Atualizar dados quando um evento chega

Ao mudar o estado de um pedido, faça a propriedade correspondente escutar o evento com `Live`. O cliente pede apenas aquela parte da página e recebe o valor atual do handler. O método identifica o nome do evento e os canais de `BroadcastOn`. A emissão do evento continua a cargo da aplicação.

É possível escutar vários eventos ou aplicar `Live` a uma propriedade adiada. Para um valor simples existe `inertia.Live`. Propriedades que acumulam dados com merge não aceitam esse recurso.

```go
package orders

import (
	"context"
	"fmt"

	"github.com/laravel/go-framework/broadcast"
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

type OrderUpdated struct {
	OrderID int64 `json:"order_id"`
}

func (e OrderUpdated) BroadcastOn() []broadcast.Channel {
	return []broadcast.Channel{broadcast.Private(fmt.Sprintf("orders.%d", e.OrderID))}
}

func Show(r *web.Request) *web.Response {
	id, err := r.PathInt("order")
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Orders/Show", inertia.Props{
		"order": inertia.Lazy(func(ctx context.Context) (models.Order, error) {
			return model.Find[models.Order](ctx, id)
		}).Live(OrderUpdated{OrderID: int64(id)}),
	})
}
```

<a name="set-up-the-client"></a>
### Conectar o navegador aos eventos

Use o cliente Inertia 3.11 ou posterior. Configure uma opção `live` em `createInertiaApp`. Para receber eventos do Reverb, instale o Echo e registre o transporte `echo()`. O cliente acompanha a navegação para entrar e sair dos canais. Canais privados e de presença também precisam de autorização no servidor.

```shell
npm install @inertiajs/react@^3.11.0 @inertiajs/vite@^3.11.0
```

```js
import { createInertiaApp } from '@inertiajs/react';
import { echo } from '@inertiajs/react/echo';
import { configureEcho } from '@laravel/echo-react';

configureEcho({
    broadcaster: 'reverb',
    namespace: false,
});

createInertiaApp({
    live: echo(),
    // ...
});
```

<a name="listen-on-one-channel"></a>
### Escutar apenas o pedido aberto

Se o evento chegar tanto ao canal geral de pedidos quanto ao canal de um pedido específico, ouvir ambos causa atualizações desnecessárias. Em `LiveOn`, informe o canal do pedido aberto e o tipo do evento. O valor zero do tipo já basta para obter o nome do evento.

```go
"orders": inertia.Defer(model.Query[models.Order]().Latest("id").Get).
	LiveOn(broadcast.Private("orders"), events.OrderUpdated{}),
```

<a name="throttle-reloads"></a>
### Limitar a frequência de atualização

Por padrão, cada propriedade em tempo real recarrega no máximo uma vez por segundo. Use `Throttle` para reunir vários eventos em uma única atualização durante o intervalo escolhido. Em um painel movimentado, compare a quantidade de requisições antes e depois desse ajuste.

```go
"orders": inertia.Defer(model.Query[models.Order]().Latest("id").Get).
	LiveOn(broadcast.Private("orders"), events.OrderUpdated{}).
	Throttle(5 * time.Second),
```

<a name="broadcast-new-values"></a>
### Entregar o valor junto com o evento

Um painel aberto em mil abas pode fazer mil consultas ao receber uma notificação. Com `BroadcastProps`, envie o novo valor pelo canal. A chave precisa corresponder ao caminho da propriedade e o cliente substitui o valor inteiro. Se o evento não trouxer o valor, a página faz a consulta habitual.

Todos os participantes do canal recebem a mesma mensagem. Restrinja o conteúdo a dados visíveis para todos e deixe os dados individuais para a consulta autenticada. Com `broadcast.ToOthers`, o identificador do socket evita que a aba que iniciou a mudança recarregue de novo.

```go
type OrderUpdated struct {
	OrderID int64  `json:"order_id"`
	Status  string `json:"status"`
}

func (e OrderUpdated) BroadcastOn() []broadcast.Channel {
	return []broadcast.Channel{broadcast.Private(fmt.Sprintf("orders.%d", e.OrderID))}
}

func (e OrderUpdated) BroadcastProps() any {
	return map[string]any{"order": map[string]any{"id": e.OrderID, "status": e.Status}}
}
```

<a name="asset-versioning"></a>
## Detectar uma nova versão dos arquivos

Depois de publicar o site, uma aba antiga ainda executa o JavaScript anterior. Na próxima visita, o Inertia confere a versão e pode recarregar o documento. O padrão usa um hash do manifesto do Vite. Para identificar cada versão pelo commit do Git, forneça uma função em `Version`.

```go
m.Web.Append(inertia.Middleware{
	Share:     share,
	ErrorPage: "Error",
	Version:   func(r *web.Request) string { return os.Getenv("RELEASE") },
})
```

<a name="server-side-rendering"></a>
## Gerar o primeiro HTML no servidor

Com SSR, o visitante recebe a primeira tela pronta antes da execução do JavaScript. Essa opção começa desligada. Ative `INERTIA_SSR` para testar com o Vite durante o desenvolvimento. Em produção, execute `npm run build:ssr` e mantenha `node bootstrap/ssr/app.js` rodando junto da aplicação.

O endereço padrão é `http://127.0.0.1:13714`. Ajuste `INERTIA_SSR_URL` se o processo estiver em outro lugar. Quando ele falha, a aplicação registra o erro e o navegador assume a renderização. Uma página que depende de `window`, como um mapa, pode usar `inertia.WithoutSSR(r)`. O Laravel Cloud também pode gerenciar esse processo.

```ini
INERTIA_SSR=true
```

```go
func Map(r *web.Request) *web.Response {
	inertia.WithoutSSR(r)

	return inertia.Render("Stores/Map", inertia.Props{})
}
```

<a name="testing-pages"></a>
## Testar os dados que chegam à tela

Use `AssertInertia` para conferir o componente e a existência do arquivo em `resources/js/pages`. Com `AssertProp`, compare valores pelo caminho, como `users.0.name`. O teste compara o JSON, então o valor esperado pode ser uma estrutura, um mapa ou uma lista.

Use `AssertPropMissing` para garantir que um dado privado ficou de fora, `AssertDeferred` para dados adiados e `AssertFlash` para avisos. Confira metadados com `AssertTitle` e `AssertMeta`. Para aproveitar um valor na próxima etapa, passe um ponteiro a `Prop` ou `Flash`.

Com `AssertInertiaMatches`, confira os campos dentro de `Scope`, `First` e `Each`. Cada campo desse nível precisa ser verificado, salvo quando você chama `Etc` para aceitar os demais.

```go
package feature_test

import (
	"fmt"
	"testing"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestTheUserPageShowsTheUser(t *testing.T) {
	client := tests.New(t)

	user := client.Create(factories.User, func(u *models.User) { u.Name = "Taylor" })

	client.Get(fmt.Sprintf("/users/%d", user.ID)).
		AssertOK().
		AssertInertia("Users/Show").
		AssertProp("user.name", "Taylor").
		AssertPropMissing("user.password")
}
```

```go
var link string
client.Get("/events/7").AssertOK().Prop("inviteLink", &link)

client.Get(link).AssertOK()
```

```go
var token string
client.Post("/profile/token", nil).Flash("token", &token)

client.WithHeader("Authorization", "Bearer "+token).GetJSON("/api/me").AssertOK()
```

```go
client.Get("/users").AssertInertia("Users/Index").AssertInertiaMatches(func(props *webtest.JSON) {
	props.Count("users", 3).
		First("users", func(user *webtest.JSON) { user.Equals("name", "Taylor").Missing("password").Etc() })
})
```

<a name="testing-partial-reloads"></a>
### Simular uma recarga parcial

Após verificar a página inicial, experimente `ReloadOnly` para pedir apenas um campo, `ReloadExcept` para excluir campos e `Reload` para recarregar tudo. O cliente de teste conserva os cookies e a identidade autenticada. `LoadDeferredProps` solicita todos os dados adiados. Use `LoadDeferredGroups` para verificar um grupo de cada vez.

```go
page := client.Get("/dashboard").AssertPropMissing("stats")

page.ReloadOnly("stats").AssertProp("stats.visits", 120)

page.ReloadExcept("stats").AssertProp("user.name", "Taylor").AssertPropMissing("stats")
```

```go
page := client.Get("/dashboard").AssertDeferred("stats").AssertPropMissing("stats")

page.LoadDeferredProps().AssertProp("stats.visits", 120)

page.LoadDeferredGroups("sidebar").AssertProp("teams.0.name", "Laravel")
```
