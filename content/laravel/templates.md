<a name="introduction"></a>
## O que um template resolve?

Uma página de pedidos muda conforme a pessoa que entrou na conta. A estrutura da página permanece, enquanto a lista, o total e as mensagens mudam. Em `resources/views`, os arquivos HTML usam `html/template`, o pacote de templates do Go. O Laravel acrescenta funções para trabalhar com rotas, formulários e dados da aplicação. O ponto representa o valor que o handler entregou à view.

```html
<!-- resources/views/posts/show.html -->

<article>
    <h1>{{.Title}}</h1>
    <p>{{.Votes}} votes</p>
</article>
```

```go
return web.View("posts.show", post)
```

<a name="displaying-data"></a>
## Mostrar um valor

Use chaves duplas para exibir um valor. A expressão `{{.Name}}` lê um campo ou chama um método sem argumentos. As funções recebem argumentos separados por espaços e aceitam chamadas entre parênteses. Se um método devolver um erro, a página falha. Em atributos de HTML, mantenha as aspas em volta da expressão.

```html
<h1>Hello, {{.User.Name}}</h1>
<p>You have {{len .Orders}} orders, placed since {{.User.CreatedAt.Format "January 2, 2006"}}.</p>
```

```html
<img src="{{.User.AvatarURL}}" alt="{{.User.Name}}">
```

<a name="escaping"></a>
### Por que certos caracteres mudam?

Imagine um comentário com uma tag de script. A página deve mostrar as palavras sem executar o código. O template adapta o tratamento à posição de cada valor. Um endereço inadequado para um link pode aparecer como `#ZgotmplZ`. Revise a origem do dado antes de tentar contornar essa proteção.

<a name="passing-data-to-scripts"></a>
### Dados para o JavaScript

Dentro de um elemento de script, uma lista do Go vira um array e uma string recebe aspas. Para passar dados de um gráfico a um atributo como `x-data`, use a função `json`. Inspecione a página gerada com um título que contenha aspas para conferir o resultado.

```html
<script>
    const points = {{.Points}};
</script>
```

```html
<div x-data="{{json .Chart}}"></div>
```

<a name="comments"></a>
### Comentários que ficam no arquivo

Comentários HTML comuns são removidos pelo template. Use a sintaxe de comentário do Go para deixar uma orientação à próxima pessoa que editar a view. Em e-mails que dependem dos comentários condicionais do Outlook, existe a função `mso`.

```html
{{/* The public page of a published post. */}}
<h1>{{.Title}}</h1>
```

<a name="control-structures"></a>
## Como decidir o que aparece

Monte uma página que mostre os pedidos de uma pessoa. Se não houver nenhum, ela deve orientar a primeira compra. Se houver pedidos, deve repetir uma linha para cada um. Você pode fazer essas escolhas diretamente no template.

<a name="if-statements"></a>
### Escolher entre alternativas

Use `if`, `else if` e `else` para escolher o conteúdo. Valores vazios contam como falsos. As comparações `eq`, `ne`, `lt`, `le`, `gt` e `ge` aparecem antes dos valores comparados. Combine condições com `and`, `or` e `not`. Experimente exibir um recurso apenas quando a configuração apontar para produção.

```html
{{if eq (len .Orders) 1}}
    <p>You have one order.</p>
{{else if gt (len .Orders) 1}}
    <p>You have {{len .Orders}} orders.</p>
{{else}}
    <p>You haven't ordered anything yet.</p>
{{end}}
```

```html
{{if eq config.App.Env "production"}}
    <script defer src="/js/analytics.js"></script>
{{end}}
```

<a name="loops"></a>
### Percorrer uma coleção

`range` percorre uma lista, um mapa ou uma quantidade. Dentro do bloco, o ponto passa a indicar o item atual. A variável `$` preserva o valor inicial. Dê nomes ao índice e ao item quando precisar dos dois. Um `else` dentro do laço cobre o caso de uma coleção vazia.

```html
<ul>
    {{range $i, $user := .Users}}
        <li class="{{if eq $i 0}}first{{end}}">{{$user.Name}} of {{$.Team.Name}}</li>
    {{else}}
        <li>No users yet.</li>
    {{end}}
</ul>
```

<a name="setting-variables"></a>
### Guardar um resultado intermediário

Atribua um cálculo reutilizado a uma variável com `:=`. Para trabalhar dentro de um objeto opcional, use `with`. O ponto assume o valor escolhido e um valor vazio faz o bloco ser ignorado. Se o cálculo ficar extenso, leve a lógica para uma função Go ou para o handler.

```html
{{$total := orderTotal .Orders}}
<p>Total: {{$total}}</p>

{{with .Coupon}}<p>Coupon {{.Code}} applied.</p>{{end}}
```

<a name="layouts"></a>
## Compartilhar um layout

Coloque o cabeçalho, a navegação e o rodapé no layout. Um `block` reserva o espaço de conteúdo. A página chama o layout com `template` e preenche a área com `define`. Cada página é analisada com os arquivos que inclui, então um bloco de uma página não invade as demais.

A função `head` escreve as tags no ponto da chamada. Mantenha esse ponto no cabeçalho do documento. Se a própria página precisar montar o título, reserve para ele um bloco separado. Também é possível criar um layout administrativo sobre o layout principal.

```html
<!-- resources/views/layout.html -->

<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        {{head}}
        {{vite "resources/css/app.css"}}
    </head>
    <body>
        <nav><a href="/users">Users</a></nav>
        <main>
            {{block "content" .}}{{end}}
        </main>
    </body>
</html>
```

```html
<!-- resources/views/users/index.html -->

{{template "layout" .}}

{{define "content"}}
<ul>
    {{range .Users}}
        <li>{{.Name}}</li>
    {{end}}
</ul>
{{end}}
```

```html
{{block "head" .}}{{head}}{{end}}
```

```html
{{define "head"}}{{head (print "Orders for " .Customer.Name)}}{{end}}
```

<a name="named-slots"></a>
### Reservar várias áreas da página

O texto central e a barra lateral podem ter blocos independentes. Escreva um conteúdo padrão dentro de cada bloco do layout. Na página que precisa de uma barra lateral diferente, redefina apenas essa área. As páginas restantes continuam usando o padrão.

```html
<aside>
    {{block "sidebar" .}}<nav><a href="/users">Users</a></nav>{{end}}
</aside>
<main>
    {{block "content" .}}{{end}}
</main>
```

```html
{{template "layout" .}}

{{define "sidebar"}}<p>Filter users by role.</p>{{end}}

{{define "content"}}...{{end}}
```

<a name="including-views"></a>
### Incluir outra view

Uma lista de publicações pode chamar um único template para desenhar cada item. A instrução `template` recebe um nome e um valor. Se o cartão precisar do artigo e de uma segunda informação, reúna os dados com `dict`, alternando o nome de cada chave e seu valor.

```html
{{range .Posts}}
    {{template "posts.card" .}}
{{end}}
```

```html
{{template "posts.card" (dict "Post" . "Compact" true)}}
```

<a name="components"></a>
## Criar componentes reutilizáveis

Guarde botões e cartões em `resources/views/components`. Um cartão pode receber como campo o conteúdo já renderizado de outro bloco. Declare esse bloco separadamente e chame `render` ao preparar os dados. O HTML produzido pelo template pode entrar no cartão sem ser escapado uma segunda vez.

```html
<!-- resources/views/components/card.html -->

<section class="card">
    <h2>{{.Title}}</h2>
    {{.Content}}
</section>
```

```html
{{template "components.card" (dict "Title" "Orders" "Content" (render "orders" .))}}
{{template "components.card" (dict "Title" "Invoices" "Content" (render "invoices" .))}}

{{define "orders"}}<p>{{len .Orders}} this week</p>{{end}}
{{define "invoices"}}<p>{{len .Invoices}} unpaid</p>{{end}}
```

<a name="component-attributes"></a>
### Receber atributos adicionais

Uma página pode precisar de uma classe extra ou de um atributo `data-` em um botão. Passe os atributos em um mapa e combine-os com os padrões usando `merge`. Classes e estilos se somam. Os demais atributos fornecidos pela página substituem o padrão. Para `disabled`, o valor verdadeiro inclui o atributo e o falso o omite.

```html
<!-- resources/views/components/button.html -->

<button {{merge .Attrs (dict "type" "button" "class" "btn")}}>{{.Label}}</button>
```

```html
{{template "components.button" (dict "Label" "Ship order" "Attrs" (dict "type" "submit" "class" "mr-2" "data-order" .ID "disabled" (not .CanShip)))}}
```

```html
<button class="btn mr-2" data-order="42" disabled type="submit">Ship order</button>
```

<a name="laravels-helpers"></a>
## Funções disponíveis nas views

Para criar links, use `route` e `url`. Para carregar recursos, escolha `vite`, `viteAsset` e `vendorAsset`. `head` monta metadados. `config` lê as opções da aplicação. O template `pagination::links` pode desenhar a navegação de uma lista paginada.

Formulários contam com `csrfField`, `csrfToken`, `methodField`, `old`, `selected`, `checked`, `error` e `errors`. Consulte a sessão e o acesso com `session`, `user`, `auth`, `guest`, `can` e `cannot`. Funções que dependem de uma requisição exigem atenção quando a view roda em um job. Fora de uma visita, os links usam `APP_URL` como base.

<a name="assets-with-vite"></a>
### Carregar arquivos gerenciados pelo Vite

No layout, `vite` gera as tags que carregam os arquivos de entrada. `viteAsset` devolve o endereço de uma imagem ou fonte que o Vite processou. Use o caminho original no template. O nome com a versão é resolvido pelo framework.

```html
<head>
    {{viteReactRefresh}}
    {{vite "resources/css/app.css" "resources/js/app.tsx"}}
</head>
<img src="{{viteAsset "resources/images/logo.png"}}" alt="Acme">
```

<a name="urls"></a>
### Endereços que acompanham as rotas

Dê à função `route` o nome da rota e os pares de nomes e valores dos parâmetros. Os campos que não entram no caminho viram parâmetros de consulta. A renderização falha se faltar um parâmetro necessário ou se a rota não existir. Use `url` quando tiver um caminho fixo sem rota nomeada.

```html
<a href="{{route "posts.show" "post" .ID}}">{{.Title}}</a>
<a href="{{route "posts.index" "page" 2}}">Next page</a>
```

<a name="forms-and-csrf"></a>
### Proteção dos formulários

Inclua `csrfField` dentro de cada formulário que envia uma alteração ao servidor. O navegador oferece GET e POST em formulários HTML. Para enviar uma atualização ou remoção, use POST com `methodField` indicando o método esperado pela rota, como PUT ou DELETE.

```html
<form method="POST" action="{{route "posts.update" "post" .ID}}">
    {{csrfField}}
    {{methodField "PUT"}}
    ...
</form>
```

<a name="validation-errors-and-old-input"></a>
### Preservar os valores após um erro

Após uma validação rejeitada, `error` recupera a primeira mensagem do campo e `old` recupera a entrada anterior. Campos aninhados usam caminhos como `address.city`. Senhas ficam de fora. Ao editar um cadastro, informe o valor atual do banco como padrão de `old`.

Use `selected` nas opções de uma lista e `checked` em seletores. Teste valores numéricos recebidos como texto. Quando há mais de um formulário, informe o nome do grupo de erros em `error` ou `errors` para mostrar o aviso no lugar certo.

```html
<label for="title">Title</label>
<input id="title" name="title" value="{{old "title"}}">

{{with error "title"}}<p class="error">{{.}}</p>{{end}}
```

```html
<input name="title" value="{{old "title" .Book.Title}}">
<input name="pages" value="{{old "pages" .Book.Pages}}">
<textarea name="notes">{{old "notes" .Book.Notes}}</textarea>
```

```html
<select name="rating">
    {{range $rating := 6}}
        <option value="{{$rating}}"{{if selected "rating" $rating $.Book.Rating}} selected{{end}}>{{$rating}}</option>
    {{end}}
</select>

{{range .AllTags}}
    <input type="checkbox" name="tags[]" value="{{.}}"{{if checked "tags" . $.Post.Tags}} checked{{end}}>
{{end}}
```

```html
<input type="hidden" name="published" value="0">
<input type="checkbox" name="published" value="1"{{if checked "published" 1 .Post.Published}} checked{{end}}>
```

```html
{{with errors}}
    <ul class="errors">
        {{range .}}{{range .Messages}}<li>{{.}}</li>{{end}}{{end}}
    </ul>
{{end}}
```

<a name="users-and-abilities"></a>
### Usuários e permissões

`auth` identifica quem entrou na conta. `guest` identifica visitantes. Com `with user`, você consegue exibir o nome somente quando existe um usuário. Para mostrar o botão Editar a quem tem permissão, use `can` ou `cannot` com a habilidade registrada em `ViewFuncs`. Proteja também a operação no handler com `auth.Authorize`. Alguém pode chamar o endereço diretamente.

```html
<nav>
    {{with user}}
        <span>{{.Name}}</span>
    {{else}}
        <a href="{{route "login"}}">Log in</a>
    {{end}}
</nav>
```

```go
"updatePost": func(post models.Post) auth.Ability[models.User] { return policies.UpdatePost(&post) },
```

```html
{{range .Posts}}
    <article>
        <h2>{{.Title}}</h2>
        {{if can (updatePost .)}}<a href="{{route "posts.edit" "post" .ID}}">Edit</a>{{end}}
    </article>
{{end}}
```

<a name="session-data"></a>
### Ler um aviso da sessão

Após salvar uma alteração e redirecionar, consulte `session` dentro de `with`. Se a mensagem temporária não existir, o bloco será omitido. Vários recursos de formulário dependem de sessão e podem voltar vazios em rotas que não passam pelo grupo web.

```html
{{with session "status"}}<div class="alert">{{.}}</div>{{end}}
```

<a name="formatting-values"></a>
## Formatar texto, números e datas

Use `upper`, `lower` e `title` para mudar a apresentação de um texto. `date` recebe o formato no padrão do Go e pode receber o fuso horário. `forHumans` produz uma indicação relativa e `now` fornece o instante atual. Um ponteiro de data nulo não exige uma condição separada.

`default` substitui valores vazios, inclusive zero. Use-o com cuidado se zero for uma informação importante. `round` arredonda para a precisão indicada. Confira se sua apresentação exige zeros à direita. O último argumento das funções pode vir da expressão anterior em uma sequência de filtros.

```html
<tr>
    <td>{{title .CustomerName}}</td>
    <td>{{.Status | upper}}</td>
    <td>{{date "Jan 2, 15:04" .PlacedAt}}</td>
    <td>{{forHumans .CreatedAt}}</td>
    <td>{{.Notes | default "No notes"}}</td>
</tr>
```

<a name="working-with-lists"></a>
### Organizar listas na tela

Use `len`, `index` e `slice` para consultar uma coleção. `list` e `seq` criam opções, enquanto `first` e `last` selecionam as extremidades. Experimente extrair e-mails com `pluck`, eliminar repetições com `unique` e juntar os resultados com `join`.

`sort` organiza os registros e `reverse` inverte a ordem. `batch` separa itens em grupos do mesmo tamanho. `groupBy` reúne registros por um campo, fornecendo `Key` e `Items`. Para cada grupo de pedidos, calcule o total com `sum` e os extremos com `min` e `max`.

```html
{{range groupBy "Status" .Orders}}
    <h2>{{title .Key}} ({{len .Items}})</h2>
    <p>Total: {{sum "Total" .Items | round 2}}</p>
    <ul>
        {{range .Items}}<li>#{{.Number}}</li>{{end}}
    </ul>
{{end}}
```

<a name="more-formatting-functions"></a>
### Outros formatos disponíveis

Registre em `ViewFuncs` as funções específicas que sua interface usa. `str.Limit` encurta uma descrição e `number.Cents` apresenta um valor monetário a partir dos centavos. Uma função genérica exige um tipo concreto ao ser registrada, como `number.Cents[int64]`.

```go
ViewFuncs: func(ctx context.Context) template.FuncMap {
	return template.FuncMap{
		"limit":  str.Limit,
		"plural": str.Plural,
		"cents":  number.Cents[int64],
	}
},
```

```html
<td>{{limit .Description 60}}</td>
<td>{{len .Items}} {{plural "item" (len .Items)}}</td>
<td>{{cents .TotalCents "USD"}}</td>
```

<a name="functions-of-your-own"></a>
## Funções da aplicação

Uma função Go pode transformar o estado interno de um pedido em uma descrição compreensível para o cliente. Registre-a em `bootstrap/app.go` usando `ViewFuncs`. O contexto é o daquela renderização. Se o argumento for um tipo próprio, como `Status`, declare esse tipo no parâmetro ou trate a conversão de forma explícita.

```go
// bootstrap/app.go
ViewFuncs: func(ctx context.Context) template.FuncMap {
	return template.FuncMap{
		"statusLabel": orders.StatusLabel,
		"team":        func() *models.Team { return shared.Team(ctx) },
	}
},
```

```html
<p>{{statusLabel .Status}}</p>
{{with team}}<span>{{.Name}}</span>{{end}}
```

```go
"title": func(value any) string { return str.Headline(fmt.Sprint(value)) },
```

<a name="catching-mistakes"></a>
## Encontrar problemas cedo

Um erro de sintaxe ou uma função inexistente impede o início da aplicação. Já um campo escrito como `.Titel` pode passar pela análise e falhar apenas quando o trecho roda. Cubra com testes os casos raros, como o pedido que recebeu reembolso.

<a name="dumping-values"></a>
### Inspecionar dados durante o desenvolvimento

A função `dump` mostra a representação Go de um valor e ajuda a distinguir campos vazios, ponteiros e estruturas aninhadas. Ela só exibe conteúdo no modo de depuração. Use dados de teste e remova a inspeção quando terminar.

```html
{{dump .Invoice.LineItems}}
```

```text
[]models.LineItem{
  models.LineItem{
    ID: 8,
    Description: "Design sprint",
    Notes: &"Workshop with the founders",
    Quantity: numeric.MustParse("1.50"),
  },
}
```

<a name="what-isnt-supported"></a>
## Limites dos templates

O nome usado por `template` precisa estar escrito no arquivo. Para envolver conteúdo em um componente, use um bloco e `render`. Para scripts que aparecem uma única vez, reserve uma área nomeada no layout. As views também não oferecem uma função de tradução pronta.
