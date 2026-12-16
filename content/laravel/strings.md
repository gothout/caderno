<a name="introduction"></a>
## Preparar dados para leitura

Um artigo pode ter um título legível, uma versão curta para a URL e uma prévia para a página inicial. Os pacotes `str` e `number` ajudam na transformação desses valores. Quando a biblioteca padrão já oferece a operação, funções como `strings.ToLower` e `strings.TrimPrefix` continuam disponíveis.

```go
import (
	"github.com/laravel/go-framework/number"
	"github.com/laravel/go-framework/str"
)

slug := str.Slug(post.Title)           // my-first-post
preview := str.Limit(post.Body, 80)    // the first 80 characters, then ...
views := number.Abbreviate(post.Views) // 1.3M
```

[Datas e horários](time.md)

<a name="strings"></a>
## Contar caracteres

Textos em UTF-8 podem usar vários bytes para uma letra. Os auxiliares de texto consideram caracteres ao calcular posições e larguras. Isso ajuda a limitar uma prévia sem cortar no meio da codificação de uma letra.

<a name="case"></a>
### Caixa e convenções de nomes

A mesma ideia pode aparecer como `UserID` no Go e `user_id` no SQL. Confira os exemplos de mudança de caixa. `Slug` prepara uma forma curta de URL e pode manter acentos. Se a aplicação exige apenas caracteres ASCII, combine a conversão com `str.ASCII`.

| Função | Resultado |
| --- | --- |
| `str.Title("a nice title")` | `A Nice Title` |
| `str.UpperFirst("taylor otwell")` | `Taylor otwell` |
| `str.Headline("EmailNotificationSent")` | `Email Notification Sent` |
| `str.Headline("first_name")` | `First Name` |
| `str.Snake("BlogPost")` | `blog_post` |
| `str.Kebab("BlogPost")` | `blog-post` |
| `str.Studly("blog_post")` | `BlogPost` |
| `str.Camel("blog_post")` | `blogPost` |
| `str.LowerFirst("Taylor")` | `taylor` |
| `str.SplitUpper("laravelOmega")` | `["laravel" "Omega"]` |
| `str.Slug("Hello World!")` | `hello-world` |
| `str.SlugWith("Hello World!", "_")` | `hello_world` |
| `str.ASCII("Ünïcödé Straße")` | `Unicode Strasse` |

<a name="plurals"></a>
### Singular e plural

`Plural` e `Singular` aplicam regras do inglês à última palavra do nome. Isso ajuda com as convenções de tabelas dos models. Para produzir uma frase natural em português, trate a concordância no próprio texto da interface.

| Função | Resultado |
| --- | --- |
| `str.Plural("category")` | `categories` |
| `str.Plural("child")` | `children` |
| `str.Plural("BlogPost")` | `BlogPosts` |
| `str.Singular("people")` | `person` |
| `str.Singular("blog_posts")` | `blog_post` |

```html
<p>{{len .Comments}} {{plural "comment" (len .Comments)}}</p>
```

[Introdução aos modelos](models.md#table-and-column-names) · [Rotas](routing.md#resource-routes)

<a name="finding-and-replacing"></a>
### Extrair e substituir

Quando a informação está dentro de um caminho, escolha qual ocorrência do delimitador conta. Compare `Between` e `BetweenFirst` com dois pares de colchetes no mesmo texto.

| Função | Resultado |
| --- | --- |
| `str.After("app/Http/Kernel", "/")` | `Http/Kernel` |
| `str.AfterLast("app/Http/Kernel", "/")` | `Kernel` |
| `str.Before("app/Http/Kernel", "/")` | `app` |
| `str.BeforeLast("app/Http/Kernel", "/")` | `app/Http` |
| `str.Between("[a] and [b]", "[", "]")` | `a] and [b` |
| `str.BetweenFirst("[a] and [b]", "[", "]")` | `a` |
| `str.Take("Build something amazing!", 5)` | `Build` |

Teste também quando falta um delimitador. Uma extração pode devolver mais texto do que você imaginava. Confira o formato antes de usar o resultado como identificador.

```go
_, rest, opened := strings.Cut(memo, "[")
number, _, closed := strings.Cut(rest, "]")
if !opened || !closed {
	return web.Invalid("memo", "Name the invoice in brackets, as in [INV-0042].")
}
if number != invoice.Number {
	return web.Invalid("memo", "The memo names "+number+", not "+invoice.Number+".")
}
```

Os outros métodos ajudam a garantir prefixos e sufixos e a substituir apenas uma ocorrência.

| Função | Resultado |
| --- | --- |
| `str.Start("this/string", "/")` | `/this/string` |
| `str.Start("//this/string", "/")` | `/this/string` |
| `str.Finish("this/string//", "/")` | `this/string/` |
| `str.ReplaceLast("the fox the dog", "the", "a")` | `the fox a dog` |
| `str.ReplaceStart("Hello World", "Hello", "Laravel")` | `Laravel World` |
| `str.ReplaceEnd("Hello World", "World", "Laravel")` | `Hello Laravel` |

```go
str.Swap("Tacos are great!", map[string]string{
	"Tacos": "Burritos",
	"great": "fantastic",
}) // Burritos are fantastic!
```

<a name="shortening-and-cleaning"></a>
### Encurtar e limpar

`Limit` corta pela quantidade de caracteres. `Words` respeita o número de palavras. Para uma lista de resultados, `Excerpt` encontra uma expressão e devolve o contexto à volta dela. Verifique o booleano para saber se houve correspondência.

| Função | Resultado |
| --- | --- |
| `str.Limit("The quick brown fox", 9)` | `The quick...` |
| `str.LimitWith("The quick brown fox", 9, " →")` | `The quick →` |
| `str.Words("Perfectly balanced, as all things should be.", 3)` | `Perfectly balanced, as...` |
| `str.WordsWith("Perfectly balanced, as all things should be.", 3, " (more)")` | `Perfectly balanced, as (more)` |
| `str.WordCount("Perfectly balanced, as all things should be.")` | `7` |
| `str.WordWrap("The quick brown fox", 10)` | `The quick` e `brown fox` em duas linhas |
| `str.Squish("  laravel    framework  ")` | `laravel framework` |
| `str.Deduplicate("/some//odd//path/", '/')` | `/some/odd/path/` |
| `str.Digits("(555) 123-4567")` | `5551234567` |

```go
excerpt, ok := str.Excerpt(post.Body, query, 40)
if !ok {
	excerpt = str.Limit(post.Body, 80)
}
```

<a name="padding-and-masking"></a>
### Preencher e ocultar

Uma fatura de número 42 pode aparecer como 00042 ao preencher à esquerda. Para exibir apenas o final de uma informação sensível, `Mask` substitui parte dos caracteres na representação visível. Mantenha o valor original fora da resposta pública quando ele não for necessário.

| Função | Resultado |
| --- | --- |
| `str.PadStart("42", 5, '0')` | `00042` |
| `str.PadEnd("Alien", 8, '-')` | `Alien---` |
| `str.PadBoth("James", 10, '_')` | `__James___` |

```go
str.Mask("taylor@example.com", '*', 3)      // tay***************
str.Mask("taylor@example.com", '*', -11, 3) // taylor@***mple.com
str.Mask("4242424242424242", '*', 0, -4)    // ************4242
```

<a name="random-strings-and-ids"></a>
### Valores aleatórios e IDs

`str.Random` usa a fonte de aleatoriedade de `crypto/rand` para gerar letras e dígitos. Escolha o tamanho conforme o uso. Para uma senha sugerida, observe as opções de `str.Password`.

```go
invitation.Token = str.Random(40)
```

`UUID`, `UUID7` e `ULID` fornecem formatos de identificadores. Algumas variantes incluem informação temporal. Um ID identifica o registro, enquanto a regra de autorização decide quem pode acessá-lo.

```go
password := str.Password(16) // such as Rz8!q~Wd0#mPx.4L
```

```go
str.UUID()  // 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
str.UUID7() // 019a3b4c-5d6e-7f80-9a1b-2c3d4e5f6071
str.ULID()  // 01ARZ3NDEKTSV4RRFFQ69G5FAV
```

<a name="numbers"></a>
## Formatar números

`number` transforma valores em textos de exibição. Os exemplos usam o padrão em inglês, com vírgula entre milhares e ponto decimal. Um valor exatamente na metade é arredondado para longe de zero. Faça as contas com os números originais e formate no fim.

| Função | Resultado |
| --- | --- |
| `number.Format(1234567)` | `1,234,567` |
| `number.Format(1234.567, 2)` | `1,234.57` |
| `number.Abbreviate(1_250_000)` | `1.3M` |
| `number.FileSize(1536)` | `1.5 KB` |
| `number.Percentage(87.25, 1)` | `87.3%` |
| `number.Ordinal(22)` | `22nd` |

<a name="money"></a>
### Exibir dinheiro

Armazene uma quantia com precisão adequada, como centavos inteiros ou `numeric.Decimal`. `number.Cents` recebe centavos e `number.Currency` recebe unidades. Verifique qual deles corresponde ao valor salvo.

```go
number.Cents(199950, "USD")    // $1,999.50
number.Currency(19.5, "EUR")   // €19.50
number.Currency(1999.5, "CHF") // 1,999.50 CHF
```

Algumas moedas, como o iene, não usam as mesmas casas decimais do dólar.

```go
number.Currency(1999, "JPY") // ¥1,999
number.Cents(1999, "JPY")    // ¥1,999
```

Ao partir de `numeric.Decimal`, faça o arredondamento na representação decimal antes de converter para ponto flutuante para a exibição.

```go
number.Currency(invoice.Total.Round(2).Float64(), "USD") // $1,883.55
```

[Introdução ao banco de dados](database.md#dates-times-and-decimals)

<a name="in-views"></a>
## Funções dentro de views

Templates já conhecem auxiliares como `upper`, `lower`, `date`, `round`, `join` e `sum`. Para expor outra função, registre um nome em `ViewFuncs` no bootstrap. Uma função genérica como `number.Abbreviate` precisa do tipo escolhido entre colchetes antes de ser registrada.

```go
ViewFuncs: func(ctx context.Context) template.FuncMap {
	return template.FuncMap{
		"slug":       str.Slug,
		"limit":      str.Limit,
		"plural":     str.Plural,
		"abbreviate": number.Abbreviate[int64],
	}
},
```

Depois disso, o template pode chamar a função pelo nome fornecido.

```html
<!-- resources/views/posts/card.html -->

<article>
    <h2><a href="/posts/{{slug .Title}}">{{title .Title}}</a></h2>
    <p>{{limit .Body 120}}</p>
    <p>{{abbreviate .Views}} views · {{forHumans .CreatedAt}}</p>
</article>
```

[Templates](templates.md#formatting-values)
