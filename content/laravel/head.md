<a name="introduction"></a>
## O que aparece quando você compartilha uma página?

Ao compartilhar um artigo em uma conversa, o serviço que monta a prévia pode ler apenas a primeira resposta HTML. Gere o título, a descrição e a imagem ainda no servidor. O pacote `head` fornece os mesmos recursos para views tradicionais e para páginas com Inertia.

```go
package posts

import (
	"github.com/laravel/go-framework/head"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	head.Merge(r, head.Head{Title: post.Title, Type: "article"})

	return web.View("posts.show", post)
}
```

<a name="rendering-the-head"></a>
## Onde colocar os metadados

O documento inicial do Inertia já inclui os metadados. Ao criar seu próprio layout, reserve um ponto dentro do elemento `head` para as informações específicas de cada página.

<a name="in-views"></a>
### Em uma view

Depois das tags comuns de codificação e largura da tela, chame a função `head`. No handler, aplique `head.Merge` antes de devolver a resposta. Se a view passar um título diretamente à função, ele prevalece sobre o título escolhido no handler e segue o formato da aplicação.

```html
<!-- resources/views/layout.html -->

<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        {{head}}
        {{vite "resources/css/app.css"}}
    </head>
    <body>
        {{block "content" .}}{{end}}
    </body>
</html>
```

<a name="in-inertia-pages"></a>
### Em uma página Inertia

A primeira carga usa `.Head` na view raiz. Ative `serverHead` no cliente para que as visitas seguintes atualizem os metadados usando a propriedade reservada `head`. Não reutilize esse nome para enviar outros dados, pois isso gera erro 500.

Evite duplicar o título em React, em um callback do cliente ou no componente `Head`. Isso pode criar uma diferença entre a prévia e a aba após o JavaScript iniciar. Uma recarga parcial preserva os metadados existentes.

```ts
createInertiaApp({
    serverHead: true,
    // ...
});
```

<a name="setting-defaults"></a>
## Definir padrões para todo o site

Configure `head.Config` em `bootstrap/app.go` com os valores utilizados pela maioria das páginas. `head.CurrentURL()` gera o endereço canônico sem parâmetros de campanha. Para preservar o número da página de uma lista, informe `page`. Use `head.CanonicalURL` quando a referência principal for um endereço diferente.

```go
package bootstrap

import (
	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/head"
)

func Options() laravel.Options {
	return laravel.Options{
		// ...
		Head: head.Config{
			Defaults: head.Head{
				Description: "Build something great.",
				Canonical:   head.CurrentURL(),
				Type:        "website",
				SiteName:    "Laravel",
				TwitterCard: "summary_large_image",
			},
		},
	}
}
```

<a name="titles"></a>
### Formato dos títulos

O marcador `%s` indica onde entra o título da página. O formato inicial acrescenta o nome da aplicação ao final. Quando falta um título específico, a aplicação usa seu próprio nome ou o título fixo dos padrões. Defina `TitleTemplate` como `%s` se quiser exibir o título sem complementos.

```go
Defaults: head.Head{
	TitleTemplate: "%s | Laravel News",
},
```

<a name="error-pages"></a>
### Títulos para páginas de erro

Uma resposta 404 merece uma descrição útil a quem abriu um endereço antigo. A função `Errors` recebe o status HTTP e pode fornecer a descrição, o título e uma orientação para excluir a página da indexação. O Laravel usa esses dados em lugar dos metadados da rota e do handler. O endereço canônico só volta se for definido especificamente para o erro.

```go
Head: head.Config{
	Errors: func(status int) head.Head {
		if status == http.StatusNotFound {
			return head.Head{Robots: "noindex", Description: "The page you're looking for could not be found."}
		}

		return head.Head{Robots: "noindex"}
	},
},
```

<a name="metadata-for-routes"></a>
## Valores fixos em rotas

A página de contato já tem um título conhecido. Use `WithHead` na rota. Para adotar uma regra de indexação em toda a área administrativa, aplique a opção ao grupo. Um grupo interno pode substituir valores do externo, a rota pode substituir os do grupo e o handler ainda pode ajustar a resposta.

```go
route.View("/contact", "contact", nil).WithHead(head.Head{Title: "Contact Us", Description: "Get in touch."})

admin := route.Prefix("/admin").WithHead(head.Head{Robots: "noindex, nofollow", TitleTemplate: "%s · Admin"})
admin.Get("/dashboard", dashboard.Show).WithHead(head.Head{Title: "Dashboard"})
```

<a name="metadata-for-a-page"></a>
## Informações que dependem do registro

O título de um artigo só é conhecido depois da consulta. Chame `head.Merge` com a requisição ou o contexto recebido no método. Uma chamada posterior pode substituir os campos preenchidos pela anterior. Se várias páginas usam a mesma regra, extraia a construção de `head.Head` para um método do modelo.

```go
package posts

import (
	"fmt"

	"github.com/laravel/go-framework/head"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	head.Merge(r, head.Head{
		Title:  post.Title,
		Type:   "article",
		Images: []head.Image{{URL: fmt.Sprintf("/images/posts/%d.jpg", post.ID), Alt: post.Title, Width: 1200, Height: 630}},
	})

	if post.PublishedAt == nil {
		head.Merge(r, head.Head{Robots: "noindex, nofollow"})
	}

	return web.View("posts.show", post)
}
```

```go
func (p Post) Head() head.Head {
	return head.Head{Title: p.Title, Description: p.Summary, Type: "article"}
}
```

```go
head.Merge(r, post.Head())
```

<a name="how-layers-combine"></a>
### Qual valor prevalece?

A ordem de prioridade começa pelo nome da aplicação e pelos padrões. Depois vêm os grupos, a rota, as chamadas a `head.Merge` e o título informado pela view. Em erros, prevalecem o texto do status e as opções de `Errors`.

Cada campo é resolvido separadamente. Alterar só o título mantém a descrição. A lista de imagens é substituída inteira. Entradas de `Meta` se substituem pelo nome e links pelo par `Rel` e `Hreflang`. Outros itens se acumulam.

<a name="open-graph-and-twitter"></a>
## Prévia para Open Graph e Twitter

Ao definir um campo de Open Graph, como o tipo do conteúdo, a página pode aproveitar o título e a descrição já disponíveis. `TwitterCard` reutiliza os dados sociais. Para uma chamada diferente na prévia, forneça o valor específico em `Meta`. O Laravel transforma um caminho local de imagem em um endereço completo.

```go
head.Merge(r, head.Head{
	Title:       "Introducing head metadata",
	Description: "Titles and social tags for every page.",
	Images:      []head.Image{{URL: "/images/social.jpg", Alt: "Introducing head metadata"}},
})
```

```html
<title>Introducing head metadata · Laravel</title>
<meta name="description" content="Titles and social tags for every page.">
<link rel="canonical" href="https://example.com/posts/1">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Laravel">
<meta property="og:title" content="Introducing head metadata · Laravel">
<meta property="og:description" content="Titles and social tags for every page.">
<meta property="og:image" content="https://example.com/images/social.jpg">
<meta property="og:image:alt" content="Introducing head metadata">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Introducing head metadata · Laravel">
<meta name="twitter:description" content="Titles and social tags for every page.">
<meta name="twitter:image" content="https://example.com/images/social.jpg">
<meta name="twitter:image:alt" content="Introducing head metadata">
```

```go
head.Merge(r, head.Head{Meta: map[string]string{"og:title": "Read this first"}})
```

<a name="other-tags"></a>
## Outras tags e links

Inclua o autor da matéria em `Meta`. Nomes como `og:locale` usam o atributo `property`. Os demais usam `name`. Com `Links`, indique outros idiomas e páginas anteriores ou seguintes da lista. O que não muda entre páginas, como o ícone da aplicação, pode ficar no próprio layout.

```go
head.Merge(r, head.Head{Meta: map[string]string{
	"article:author": post.Author,
	"twitter:site":   "@laravelphp",
}})
```

```go
head.Merge(r, head.Head{
	Canonical: head.CurrentURL("page"),
	Links: []head.Link{
		{Rel: "alternate", Href: "/fr/posts", Hreflang: "fr"},
		{Rel: "next", Href: "/posts?page=3"},
	},
})
```

<a name="structured-data"></a>
## Dados estruturados em JSON-LD

Em `Schemas`, descreva o conteúdo para mecanismos de pesquisa. Um produto pode ter marca, preço e disponibilidade. Uma matéria pode descrever autor e data. Cada estrutura vira um bloco JSON-LD no cabeçalho. As estruturas da página se somam às do site.

Para tipos sem suporte específico, use `jsonld.Thing` com `@type` ou defina um tipo Go com método `SchemaType`. Use `omitzero` em valores opcionais. Um valor vazio ou nulo pode provocar uma resposta 500 com o caminho do campo incorreto.

```go
package products

import (
	"github.com/laravel/go-framework/head"
	"github.com/laravel/go-framework/head/jsonld"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	product, err := model.FromRoute[models.Product](r, "product")
	if err != nil {
		return web.Fail(err)
	}

	head.Merge(r, head.Head{
		Title: product.Name,
		Schemas: []head.Schema{
			jsonld.Product{
				Name:   product.Name,
				Offers: &jsonld.Offer{Price: product.Price.String(), Currency: "USD", Availability: jsonld.InStock},
			},
			jsonld.Breadcrumbs{
				{Name: "Home", URL: "https://example.com"},
				{Name: "Shop", URL: "https://example.com/shop"},
			},
		},
	})

	return web.View("products.show", product)
}
```

```go
type JobPosting struct {
	Title    string `json:"title"`
	Location string `json:"jobLocation,omitzero"`
}

func (JobPosting) SchemaType() string { return "JobPosting" }
```

<a name="testing-the-head"></a>
## Como verificar o resultado

Use `AssertTitle` para conferir que existe um único título correto. `AssertMeta` verifica um valor por nome ou propriedade, `AssertMetaMissing` confirma sua ausência e `AssertLink` confere a relação e o destino. Os testes leem o documento HTML ou os metadados da visita Inertia.

```go
package feature_test

import (
	"testing"

	"app/tests"
)

func TestPostPagesHaveSocialTags(t *testing.T) {
	client := tests.New(t)

	client.Get("/posts/1").AssertOK().
		AssertTitle("Hello World · Laravel").
		AssertMeta("og:title", "Hello World · Laravel").
		AssertLink("canonical", "http://example.com/posts/1").
		AssertMetaMissing("robots")
}
```
