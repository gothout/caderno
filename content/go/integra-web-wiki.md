## Introdução

Neste tutorial, você vai aprender a fazer o seguinte.

* Criar uma estrutura de dados com métodos para carregar e salvar informações.
* Usar o pacote `net/http` para criar aplicações web.
* Usar o pacote `html/template` para processar templates HTML.
* Usar o pacote `regexp` para validar os dados informados pelo usuário.
* Usar closures.

Partimos do princípio de que você já tem os conhecimentos abaixo.

* Experiência com programação.
* Noções das tecnologias básicas da web, como HTTP e HTML.
* Alguma familiaridade com a linha de comando do UNIX ou do DOS.

## Primeiros passos

Para executar o Go neste tutorial, você precisa de um computador com FreeBSD, Linux, macOS ou Windows. Vamos usar o símbolo `$` para representar o prompt do terminal.

Instale o Go seguindo as [instruções de instalação](https://go.dev/doc/install).

Crie um diretório para este tutorial dentro do seu `GOPATH` e entre nele com `cd`.

```shell
$ mkdir gowiki
$ cd gowiki
```

<!-- fala: No terminal, execute mkdir gowiki para criar a pasta do projeto. Em seguida, execute cd gowiki para entrar nela. O cifrão que aparece no início das linhas representa o prompt e fica de fora do que você digita. -->

Crie um arquivo chamado `wiki.go`, abra-o no seu editor preferido e acrescente as linhas a seguir.

```go
package main

import (
    "fmt"
    "os"
)
```

<!-- fala: O programa declara o pacote main e abre um bloco de importações. Por enquanto, entram dois pacotes da biblioteca padrão, fmt para formatação e os para operações do sistema operacional. -->

Estamos importando os pacotes `fmt` e `os` da biblioteca padrão do Go. Mais adiante, à medida que implementarmos outras funcionalidades, vamos acrescentar mais pacotes a essa declaração de `import`.

## Estruturas de dados

Vamos começar definindo as estruturas de dados. Uma wiki é um conjunto de páginas interligadas. Cada uma tem um título e um corpo, que é o conteúdo da página. Aqui, definimos `Page` como uma struct com dois campos que representam o título e o corpo.

```go
type Page struct {
    Title string
    Body  []byte
}
```

<!-- fala: A declaração type Page struct define o tipo Page. O campo Title é uma string e guarda o título. O campo Body é um slice de bytes e guarda o conteúdo da página. -->

O tipo `[]byte` significa “um slice de `byte`”. Para saber mais sobre slices, veja [Como usar slices e como eles funcionam por dentro](https://go.dev/doc/articles/slices_usage_and_internals.html). Usamos `[]byte` para o campo `Body` porque esse é o tipo esperado pelas bibliotecas de entrada e saída, ou `io`, que vamos usar a seguir.

A struct `Page` descreve como os dados de uma página ficarão na memória. E para armazená-los de forma persistente? Podemos resolver isso criando um método `save` em `Page`.

```go
func (p *Page) save() error {
    filename := p.Title + ".txt"
    return os.WriteFile(filename, p.Body, 0600)
}
```

<!-- fala: O método save tem como receptor p, um ponteiro para uma página. Ele junta o título da página e a extensão ponto txt para montar o nome do arquivo. Depois chama WriteFile, do pacote os, com o nome, os bytes do corpo da página e as permissões de arquivo. O método devolve o erro que WriteFile retornar. -->

Podemos ler a assinatura assim. “Este é um método chamado `save`. Seu receptor é `p`, um ponteiro para `Page`. O método não recebe parâmetros e retorna um valor do tipo `error`.”

O método salva o `Body` da `Page` em um arquivo de texto. Para simplificar, vamos usar o `Title` como nome do arquivo.

O método `save` retorna um valor `error` porque esse é o tipo de retorno de `WriteFile`, uma função da biblioteca padrão que grava um slice de bytes em um arquivo. Ao repassar o erro, `save` permite que a aplicação trate qualquer problema que ocorra durante a gravação. Se tudo der certo, `Page.save()` retornará `nil`, o valor zero dos ponteiros, das interfaces e de alguns outros tipos.

O literal inteiro octal `0600`, passado como terceiro argumento de `WriteFile`, indica que o arquivo deve ser criado com permissões de leitura e escrita apenas para o usuário atual. Para mais detalhes, consulte a página `open(2)` do manual do Unix.

Além de salvar as páginas, também vamos precisar carregá-las.

```go
func loadPage(title string) *Page {
    filename := title + ".txt"
    body, _ := os.ReadFile(filename)
    return &Page{Title: title, Body: body}
}
```

<!-- fala: A função loadPage recebe o título como string e retorna um ponteiro para Page. Ela monta o nome do arquivo com a extensão ponto txt, chama ReadFile e guarda o conteúdo em body. O sublinhado descarta o segundo valor de retorno. Depois, a função constrói uma Page com o título e o corpo e devolve o endereço dessa estrutura. -->

A função `loadPage` monta o nome do arquivo a partir do parâmetro `title`, lê o conteúdo do arquivo para uma nova variável `body` e retorna um ponteiro para um literal de `Page` construído com os valores de título e corpo correspondentes.

As funções podem retornar vários valores. A função `os.ReadFile` da biblioteca padrão retorna um `[]byte` e um `error`. Em `loadPage`, ainda não estamos tratando o erro. O *blank identifier*, representado pelo sublinhado (`_`), descarta o valor de erro retornado. Na prática, o valor não fica atribuído a variável alguma.

Mas o que acontece se `ReadFile` encontrar um erro? O arquivo pode não existir, por exemplo. Não devemos ignorar erros assim. Vamos modificar a função para retornar `*Page` e `error`.

```go
func loadPage(title string) (*Page, error) {
    filename := title + ".txt"
    body, err := os.ReadFile(filename)
    if err != nil {
        return nil, err
    }
    return &Page{Title: title, Body: body}, nil
}
```

<!-- fala: Agora a assinatura de loadPage tem dois resultados. A chamada de ReadFile guarda o corpo em body e o erro em err. Se err for diferente de nil, a função retorna nil no lugar da página e repassa o erro. Se a leitura funcionar, devolve o ponteiro para a página preenchida e nil no lugar do erro. -->

Agora, quem chama essa função pode verificar o segundo valor de retorno. Se for `nil`, a página foi carregada com sucesso. Caso contrário, será um `error` que o código que fez a chamada pode tratar. Consulte a [especificação da linguagem](https://go.dev/ref/spec#Errors) para saber mais.

A essa altura, já temos uma estrutura de dados simples e conseguimos gravar em um arquivo e ler dele. Vamos escrever uma função `main` para testar o que fizemos.

```go
func main() {
    p1 := &Page{Title: "TestPage", Body: []byte("This is a sample Page.")}
    p1.save()
    p2, _ := loadPage("TestPage")
    fmt.Println(string(p2.Body))
}
```

<!-- fala: A função main cria uma página chamada TestPage com uma frase em inglês que significa “Esta é uma página de exemplo”. O texto é convertido em um slice de bytes. O ponteiro fica em p um, e a chamada de save grava a página. Depois, loadPage lê TestPage de volta para p dois. Neste teste curto, o segundo resultado é descartado. O código converte o corpo de p dois em string e imprime a frase com Println. -->

Depois de compilar e executar o código, você terá um arquivo chamado `TestPage.txt` com o conteúdo de `p1`. O programa lerá o arquivo para a struct apontada por `p2` e exibirá o campo `Body` na tela.

Você pode compilar e executar o programa assim.

```shell
$ go build wiki.go
$ ./wiki
This is a sample Page.
```

<!-- fala: Execute go build wiki ponto go. Em seguida, digite ponto, barra, wiki para rodar o executável no diretório atual. No terminal aparece a frase em inglês “This is a sample Page”, a mesma que foi salva. -->

No Windows, digite `wiki` sem o `./` para executar o programa.

[Veja o código que escrevemos até aqui.](https://go.dev/doc/articles/wiki/part1.go)

## Uma pausa para conhecer o pacote net/http

Veja um exemplo completo e funcional de um servidor web simples.

```go
//go:build ignore

package main

import (
    "fmt"
    "log"
    "net/http"
)

func handler(w http.ResponseWriter, r *http.Request) {
    fmt.Fprintf(w, "Hi there, I love %s!", r.URL.Path[1:])
}

func main() {
    http.HandleFunc("/", handler)
    log.Fatal(http.ListenAndServe(":8080", nil))
}
```

<!-- fala: O arquivo de exemplo começa com a diretiva de build ignore e declara o pacote main. Importa fmt, log e net/http. A função handler recebe um destino para a resposta e um ponteiro para a requisição. Com Fprintf, escreve uma saudação que inclui o caminho da URL sem a barra inicial. A função main registra esse handler na raiz, inicia o servidor na porta oito mil e oitenta com ListenAndServe e usa log.Fatal para registrar um eventual erro e encerrar o programa. -->

A função `main` começa com uma chamada de `http.HandleFunc`, que instrui o pacote `http` a encaminhar todas as requisições para a raiz do site (`"/"`) à função `handler`.

Em seguida, chama `http.ListenAndServe` e indica que o servidor deve escutar na porta 8080 em qualquer interface de rede (`":8080"`). Por enquanto, não se preocupe com o segundo argumento, `nil`. A chamada fica bloqueada até que o programa seja encerrado.

`ListenAndServe` sempre retorna um erro, pois só devolve o controle quando ocorre um erro inesperado. Para registrar esse erro no log, passamos o resultado da chamada a `log.Fatal`.

> **Nota do Caderno.** Esta wiki é um exercício local. Nas primeiras etapas ainda faltam validação e tratamento de erros. Para estudar só no próprio computador, você pode usar `"127.0.0.1:8080"` no lugar de `":8080"` em cada chamada de `ListenAndServe`. Assim, a aplicação fica acessível apenas nessa máquina.

A função `handler` é do tipo `http.HandlerFunc`. Ela recebe um `http.ResponseWriter` e um ponteiro para `http.Request` como argumentos.

O valor `http.ResponseWriter` serve para montar a resposta do servidor HTTP. Quando escrevemos nele, enviamos dados ao cliente HTTP.

Um `http.Request` é uma estrutura de dados que representa a requisição HTTP do cliente. O campo `r.URL.Path` é a parte da URL da requisição que contém o caminho. O trecho `[1:]` no fim da expressão quer dizer “pegue a parte de `Path` que começa no índice 1 e vai até o fim”. Assim, descartamos a barra `/` inicial do caminho.

Execute esse programa e acesse a URL a seguir.

```text
http://localhost:8080/monkeys
```

<!-- fala: No navegador, abra o endereço HTTP de localhost na porta oito mil e oitenta e acrescente barra monkeys ao fim do endereço. Monkeys significa macacos. -->

O programa mostrará uma página com este conteúdo.

```text
Hi there, I love monkeys!
```

<!-- fala: A resposta diz “Hi there, I love monkeys!”, ou seja, “Oi, eu adoro macacos!”. O nome que estava no caminho da URL entrou no fim da frase. -->

## Como usar net/http para servir as páginas da wiki

Para usar o pacote `net/http`, precisamos importá-lo.

```go
import (
    "fmt"
    "os"
    "log"
    "net/http"
)
```

<!-- fala: O bloco de importações agora contém fmt, os, log e net/http. O pacote log vai registrar erros do servidor e net/http vai cuidar das requisições e respostas. -->

Vamos criar um handler chamado `viewHandler` para que os usuários possam visualizar uma página da wiki. Ele atenderá URLs com o prefixo `/view/`.

```go
func viewHandler(w http.ResponseWriter, r *http.Request) {
    title := r.URL.Path[len("/view/"):]
    p, _ := loadPage(title)
    fmt.Fprintf(w, "<h1>%s</h1><div>%s</div>", p.Title, p.Body)
}
```

<!-- fala: O handler calcula o tamanho do prefixo barra view barra e pega o restante do caminho como título. Depois chama loadPage e, por enquanto, descarta o erro. Com Fprintf, escreve na resposta o título da página em um elemento h um e o corpo em uma div. -->

Repare que voltamos a usar `_` para ignorar o `error` retornado por `loadPage`. Fizemos isso aqui para simplificar, mas, em geral, é uma prática ruim. Vamos corrigir esse ponto mais adiante.

Primeiro, a função extrai o título da página de `r.URL.Path`, o caminho da URL da requisição. O trecho `[len("/view/"):]` recorta `Path` para retirar o prefixo `"/view/"` do caminho. Fazemos isso porque, nesse handler, o caminho sempre começa com `"/view/"` e essa parte não pertence ao título da página.

Depois, a função carrega os dados da página, formata a página com uma string de HTML simples e escreve o resultado em `w`, o `http.ResponseWriter`.

Para usar esse handler, vamos reescrever a função `main` de modo a inicializar `http` com `viewHandler` para atender às requisições sob o caminho `/view/`.

```go
func main() {
    http.HandleFunc("/view/", viewHandler)
    log.Fatal(http.ListenAndServe(":8080", nil))
}
```

<!-- fala: A nova main registra viewHandler para o prefixo barra view barra. Depois chama ListenAndServe na porta oito mil e oitenta e passa o resultado a log.Fatal. -->

[Veja o código que escrevemos até aqui.](https://go.dev/doc/articles/wiki/part2.go)

Vamos criar alguns dados de página em `test.txt`, compilar o código e experimentar servir uma página da wiki.

Abra o arquivo `test.txt` no editor e salve nele a string “Hello world”, sem as aspas.

```shell
$ go build wiki.go
$ ./wiki
```

<!-- fala: No terminal, compile o arquivo com go build wiki ponto go. Depois execute ponto, barra, wiki para iniciar o servidor. -->

No Windows, digite `wiki` sem o `./` para executar o programa.

Com o servidor web em execução, acesse [`http://localhost:8080/view/test`](http://localhost:8080/view/test). Você deverá ver uma página com o título “test” e o texto “Hello world”.

## Edição de páginas

Uma wiki só é uma wiki de verdade se der para editar as páginas. Vamos criar dois novos handlers. O `editHandler` vai exibir um formulário de edição e o `saveHandler` vai salvar os dados enviados pelo formulário.

Primeiro, acrescente os dois à função `main()`.

```go
func main() {
    http.HandleFunc("/view/", viewHandler)
    http.HandleFunc("/edit/", editHandler)
    http.HandleFunc("/save/", saveHandler)
    log.Fatal(http.ListenAndServe(":8080", nil))
}
```

<!-- fala: A função main registra três caminhos. Barra view barra chama viewHandler. Barra edit barra chama editHandler. Barra save barra chama saveHandler. Por fim, a função inicia o servidor na porta oito mil e oitenta com o mesmo tratamento de erro. -->

A função `editHandler` carrega a página. Se ela não existir, cria uma struct `Page` vazia. Em seguida, mostra um formulário HTML.

```go
func editHandler(w http.ResponseWriter, r *http.Request) {
    title := r.URL.Path[len("/edit/"):]
    p, err := loadPage(title)
    if err != nil {
        p = &Page{Title: title}
    }
    fmt.Fprintf(w, "<h1>Editing %s</h1>"+
        "<form action=\"/save/%s\" method=\"POST\">"+
        "<textarea name=\"body\">%s</textarea><br>"+
        "<input type=\"submit\" value=\"Save\">"+
        "</form>",
        p.Title, p.Title, p.Body)
}
```

<!-- fala: EditHandler retira o título do caminho depois de barra edit barra. Se loadPage falhar, cria uma página com o título e o corpo vazio. A chamada de Fprintf gera um cabeçalho de edição, um formulário que envia os dados pelo método POST a barra save barra seguido do título, uma área de texto chamada body com o conteúdo atual e um botão Save para enviar. O título é usado duas vezes, no cabeçalho e no destino do formulário. -->

A função vai funcionar, mas esse monte de HTML embutido no código fica bem difícil de ler. Felizmente, há um jeito melhor.

## O pacote html/template

O pacote `html/template` faz parte da biblioteca padrão do Go. Podemos usá-lo para manter o HTML em um arquivo separado. Assim, conseguimos mudar o layout da página de edição sem alterar o código Go que faz a página funcionar.

Primeiro, acrescente `html/template` à lista de importações. Como vamos deixar de usar `fmt`, remova esse pacote da lista.

```go
import (
    "html/template"
    "os"
    "net/http"
)
```

<!-- fala: O trecho mostra a entrada do pacote html, barra, template e mantém os pacotes os e net/http. O pacote fmt sai do bloco. -->

> **Nota do Caderno.** A lista do exemplo original omite `"log"`. Mantenha essa importação enquanto `main` usar `log.Fatal`, como no arquivo completo da terceira etapa.

Vamos criar um arquivo de template com o formulário HTML. Abra um novo arquivo chamado `edit.html` e acrescente as linhas a seguir.

```html
<h1>Editing {{.Title}}</h1>

<form action="/save/{{.Title}}" method="POST">
<div><textarea name="body" rows="20" cols="80">{{printf "%s" .Body}}</textarea></div>
<div><input type="submit" value="Save"></div>
</form>
```

<!-- fala: O template começa com um título de nível um que diz Editing, seguido do título da página. O formulário usa POST e envia os dados ao caminho de salvamento da página. Uma área de texto chamada body tem vinte linhas e oitenta colunas e recebe o corpo formatado como string. Abaixo dela, o botão Save envia o formulário. -->

Altere `editHandler` para usar o template no lugar do HTML embutido no código.

```go
func editHandler(w http.ResponseWriter, r *http.Request) {
    title := r.URL.Path[len("/edit/"):]
    p, err := loadPage(title)
    if err != nil {
        p = &Page{Title: title}
    }
    t, _ := template.ParseFiles("edit.html")
    t.Execute(w, p)
}
```

<!-- fala: O handler continua extraindo o título e tentando carregar a página. Se a leitura falhar, cria uma página vazia com aquele título. Agora chama template.ParseFiles para ler edit ponto html, guarda o template em t e chama Execute com o destino da resposta e a página. Por enquanto, os erros de processamento do template ficam sem tratamento. -->

A função `template.ParseFiles` lê o conteúdo de `edit.html` e retorna um `*template.Template`.

O método `t.Execute` executa o template e escreve o HTML gerado no `http.ResponseWriter`. Os identificadores com ponto `.Title` e `.Body` se referem a `p.Title` e `p.Body`.

As diretivas de template ficam entre pares de chaves duplas. A instrução `printf "%s" .Body` é uma chamada de função que exibe `.Body` como uma string, em vez de uma sequência de bytes, assim como faria uma chamada de `fmt.Printf`. O pacote `html/template` ajuda a garantir que as ações do template gerem HTML seguro e bem-formado. Por exemplo, ele escapa automaticamente o sinal de maior (`>`), substituindo-o por `&gt;` para impedir que os dados do usuário estraguem o HTML do formulário.

Agora que estamos usando templates, vamos criar um para `viewHandler`. Dê a ele o nome `view.html`.

```html
<h1>{{.Title}}</h1>

<p>[<a href="/edit/{{.Title}}">edit</a>]</p>

<div>{{printf "%s" .Body}}</div>
```

<!-- fala: O template de visualização exibe o título da página em um cabeçalho h um. Logo abaixo, há um link com o texto edit que leva ao caminho de edição daquele título. Uma div mostra o corpo da página, formatado como string com printf. -->

Faça a alteração correspondente em `viewHandler`.

```go
func viewHandler(w http.ResponseWriter, r *http.Request) {
    title := r.URL.Path[len("/view/"):]
    p, _ := loadPage(title)
    t, _ := template.ParseFiles("view.html")
    t.Execute(w, p)
}
```

<!-- fala: O handler extrai o título depois de barra view barra, carrega a página, lê view ponto html com ParseFiles e executa o template com o destino da resposta e a página carregada. -->

Repare que usamos praticamente o mesmo código para processar os templates nos dois handlers. Vamos eliminar essa repetição movendo a lógica dos templates para uma função própria.

```go
func renderTemplate(w http.ResponseWriter, tmpl string, p *Page) {
    t, _ := template.ParseFiles(tmpl + ".html")
    t.Execute(w, p)
}
```

<!-- fala: A função renderTemplate recebe o destino da resposta, o nome do template e um ponteiro para a página. Ela junta o nome com a extensão ponto html, lê o arquivo com ParseFiles e chama Execute para gerar a resposta com os dados da página. -->

Agora altere os handlers para usar essa função.

```go
func viewHandler(w http.ResponseWriter, r *http.Request) {
    title := r.URL.Path[len("/view/"):]
    p, _ := loadPage(title)
    renderTemplate(w, "view", p)
}
```

<!-- fala: Na visualização, o handler extrai o título da URL, carrega a página e chama renderTemplate com o nome view e a página carregada. -->

```go
func editHandler(w http.ResponseWriter, r *http.Request) {
    title := r.URL.Path[len("/edit/"):]
    p, err := loadPage(title)
    if err != nil {
        p = &Page{Title: title}
    }
    renderTemplate(w, "edit", p)
}
```

<!-- fala: Na edição, o handler obtém o título e tenta carregar a página. Se falhar, cria uma página só com o título. Depois chama renderTemplate com o nome edit e a página. -->

Se comentarmos em `main` a linha que registra o handler de salvamento, que ainda não implementamos, poderemos voltar a compilar e testar o programa. [Veja o código que escrevemos até aqui.](https://go.dev/doc/articles/wiki/part3.go)

## Como lidar com páginas que não existem

O que acontece se você abrir [`/view/APageThatDoesntExist`](http://localhost:8080/view/APageThatDoesntExist)? Você verá uma página com HTML. Isso ocorre porque o código ignora o erro retornado por `loadPage` e segue tentando preencher o template sem ter dados. Quando a página solicitada não existe, o programa deveria redirecionar o cliente para a página de edição, onde será possível criar o conteúdo.

```go
func viewHandler(w http.ResponseWriter, r *http.Request) {
    title := r.URL.Path[len("/view/"):]
    p, err := loadPage(title)
    if err != nil {
        http.Redirect(w, r, "/edit/"+title, http.StatusFound)
        return
    }
    renderTemplate(w, "view", p)
}
```

<!-- fala: Agora viewHandler guarda o erro de loadPage em err. Se a leitura falhar, chama http.Redirect com o destino da resposta, a requisição, o caminho de edição do título e o status Found. Depois retorna imediatamente. Quando a leitura dá certo, renderTemplate exibe a página com o template view. -->

A função `http.Redirect` acrescenta à resposta HTTP o código de status `http.StatusFound` (302) e um cabeçalho `Location`.

## Como salvar as páginas

A função `saveHandler` vai processar os envios dos formulários das páginas de edição. Remova o comentário da linha correspondente em `main` e vamos implementar o handler.

```go
func saveHandler(w http.ResponseWriter, r *http.Request) {
    title := r.URL.Path[len("/save/"):]
    body := r.FormValue("body")
    p := &Page{Title: title, Body: []byte(body)}
    p.save()
    http.Redirect(w, r, "/view/"+title, http.StatusFound)
}
```

<!-- fala: O handler lê o título depois de barra save barra e usa FormValue para obter o texto do campo body. Cria uma Page com o título e o corpo convertido em um slice de bytes, chama save e redireciona o cliente para a visualização da página com status Found. -->

O título da página, informado na URL, e o único campo de dados do formulário, que fornece o `Body`, ficam armazenados em uma nova `Page`. Em seguida, o programa chama o método `save()` para gravar os dados em um arquivo e redireciona o cliente para a página em `/view/`.

O valor retornado por `FormValue` é do tipo `string`. Precisamos convertê-lo em `[]byte` para poder armazená-lo na struct `Page`. Fazemos essa conversão com `[]byte(body)`.

## Tratamento de erros

Há vários pontos do programa em que estamos ignorando erros. Essa é uma prática ruim, até porque, quando um erro ocorrer, o programa terá um comportamento inesperado. Uma solução melhor é tratar os erros e devolver uma mensagem ao usuário. Assim, se algo der errado, o servidor vai se comportar exatamente como planejamos e o usuário poderá ser avisado.

Primeiro, vamos tratar os erros em `renderTemplate`.

```go
func renderTemplate(w http.ResponseWriter, tmpl string, p *Page) {
    t, err := template.ParseFiles(tmpl + ".html")
    if err != nil {
        http.Error(w, err.Error(), http.StatusInternalServerError)
        return
    }
    err = t.Execute(w, p)
    if err != nil {
        http.Error(w, err.Error(), http.StatusInternalServerError)
    }
}
```

<!-- fala: A função renderTemplate verifica o erro retornado por ParseFiles. Se a leitura ou a análise do template falhar, chama http.Error com a mensagem do erro e o status de erro interno do servidor. Depois retorna sem tentar executar o template. Se a primeira etapa funcionar, chama Execute e também verifica o resultado. Uma falha na execução gera uma chamada de http.Error com o mesmo tipo de status. -->

A função `http.Error` envia o código de resposta HTTP especificado, neste caso “Internal Server Error”, ou erro interno do servidor, e uma mensagem de erro. A decisão de separar esse código em uma função já está valendo a pena.

Agora vamos ajustar `saveHandler`.

```go
func saveHandler(w http.ResponseWriter, r *http.Request) {
    title := r.URL.Path[len("/save/"):]
    body := r.FormValue("body")
    p := &Page{Title: title, Body: []byte(body)}
    err := p.save()
    if err != nil {
        http.Error(w, err.Error(), http.StatusInternalServerError)
        return
    }
    http.Redirect(w, r, "/view/"+title, http.StatusFound)
}
```

<!-- fala: Depois de ler o título e o corpo do formulário e criar a página, o handler guarda o resultado de save em err. Se houver erro, envia a mensagem com o status de erro interno do servidor e encerra a função. O redirecionamento para a página de visualização só acontece se a gravação der certo. -->

Agora, qualquer erro que ocorrer durante `p.save()` será informado ao usuário.

## Cache de templates

Há um desperdício nesse código. A função `renderTemplate` chama `ParseFiles` toda vez que uma página é renderizada. Uma abordagem melhor seria chamar `ParseFiles` uma única vez, na inicialização do programa, e reunir todos os templates analisados em um único `*Template`. Depois, poderíamos usar o método [`ExecuteTemplate`](https://pkg.go.dev/html/template/#Template.ExecuteTemplate) para renderizar um template específico.

Primeiro, crie uma variável global chamada `templates` e inicialize-a com `ParseFiles`.

```go
var templates = template.Must(template.ParseFiles("edit.html", "view.html"))
```

<!-- fala: A variável global templates recebe o resultado de template.Must. Dentro dessa chamada, ParseFiles lê os dois arquivos, edit ponto html e view ponto html, de uma só vez. Se houver erro no carregamento, Must interrompe a inicialização. -->

A função `template.Must` facilita o tratamento do resultado. Se receber um valor `error` diferente de `nil`, ela dispara um *panic*. Caso contrário, devolve o `*Template` sem alterações. Aqui, um panic faz sentido. Se não for possível carregar os templates, a única opção razoável é encerrar o programa.

A função `ParseFiles` aceita uma quantidade variável de argumentos do tipo string que identificam os arquivos de template. Ela analisa os arquivos e dá a cada template o nome do arquivo correspondente, sem a parte do caminho que indica o diretório. Se acrescentássemos outros templates ao programa, bastaria incluir os nomes deles entre os argumentos de `ParseFiles`.

Agora vamos modificar `renderTemplate` para chamar o método `templates.ExecuteTemplate` com o nome do template adequado.

```go
func renderTemplate(w http.ResponseWriter, tmpl string, p *Page) {
    err := templates.ExecuteTemplate(w, tmpl+".html", p)
    if err != nil {
        http.Error(w, err.Error(), http.StatusInternalServerError)
    }
}
```

<!-- fala: A função usa o conjunto de templates já carregado. ExecuteTemplate recebe o destino da resposta, o nome do template com a extensão ponto html e a página. Se houver erro, a função chama http.Error com a mensagem correspondente e o status de erro interno do servidor. -->

Como o nome do template é o nome do arquivo, precisamos acrescentar `".html"` ao argumento `tmpl`.

## Validação

Talvez você já tenha percebido uma falha de segurança grave no programa. O usuário pode fornecer um caminho arbitrário para leitura ou gravação de arquivos no servidor. Para reduzir esse risco, podemos escrever uma função que valide o título usando uma expressão regular.

Primeiro, acrescente `"regexp"` à lista de importações. Depois, crie uma variável global para guardar a expressão de validação.

```go
var validPath = regexp.MustCompile("^/(edit|save|view)/([a-zA-Z0-9]+)$")
```

<!-- fala: A variável validPath guarda a expressão regular compilada por MustCompile. O padrão confere o caminho inteiro, do começo ao fim. Ele exige uma barra, uma das ações edit, save ou view, outra barra e um título com pelo menos uma letra de A a Z, maiúscula ou minúscula, ou um algarismo de zero a nove. O primeiro grupo captura a ação. O segundo captura o título. -->

A função `regexp.MustCompile` analisa e compila a expressão regular e retorna um ponteiro para `regexp.Regexp`. A diferença em relação a `Compile` é o que acontece quando a compilação da expressão falha. `MustCompile` dispara um panic, enquanto `Compile` retorna um `error` como segundo resultado.

Agora vamos escrever uma função que use a expressão `validPath` para validar o caminho e extrair o título da página.

```go
func getTitle(w http.ResponseWriter, r *http.Request) (string, error) {
    m := validPath.FindStringSubmatch(r.URL.Path)
    if m == nil {
        http.NotFound(w, r)
        return "", errors.New("invalid Page Title")
    }
    return m[2], nil // The title is the second subexpression.
}
```

<!-- fala: A função getTitle chama FindStringSubmatch no caminho da URL. Se não houver correspondência, http.NotFound envia a resposta de página não encontrada e a função devolve uma string vazia e um erro de título inválido criado com errors.New. Se o caminho for válido, o índice dois do resultado contém o título capturado. A função o devolve junto com nil. -->

Se o título for válido, a função vai retorná-lo junto com `nil` no lugar do erro. Se for inválido, a função enviará um erro “404 Not Found” pela conexão HTTP e retornará um erro ao handler. Para criar um erro novo, precisamos importar o pacote `errors`.

Acrescente uma chamada de `getTitle` a cada handler.

```go
func viewHandler(w http.ResponseWriter, r *http.Request) {
    title, err := getTitle(w, r)
    if err != nil {
        return
    }
    p, err := loadPage(title)
    if err != nil {
        http.Redirect(w, r, "/edit/"+title, http.StatusFound)
        return
    }
    renderTemplate(w, "view", p)
}
```

<!-- fala: No handler de visualização, getTitle verifica o caminho antes de qualquer leitura. Se a validação falhar, o handler retorna. Se o título for válido, tenta carregar a página. Quando a leitura falha, redireciona para a edição e retorna. Quando funciona, renderiza o template view. -->

```go
func editHandler(w http.ResponseWriter, r *http.Request) {
    title, err := getTitle(w, r)
    if err != nil {
        return
    }
    p, err := loadPage(title)
    if err != nil {
        p = &Page{Title: title}
    }
    renderTemplate(w, "edit", p)
}
```

<!-- fala: No handler de edição, getTitle também vem primeiro e um erro encerra a função. Com um título válido, o código tenta carregar a página. Se não conseguir, cria uma página vazia com aquele título. Por fim, renderiza o template edit. -->

```go
func saveHandler(w http.ResponseWriter, r *http.Request) {
    title, err := getTitle(w, r)
    if err != nil {
        return
    }
    body := r.FormValue("body")
    p := &Page{Title: title, Body: []byte(body)}
    err = p.save()
    if err != nil {
        http.Error(w, err.Error(), http.StatusInternalServerError)
        return
    }
    http.Redirect(w, r, "/view/"+title, http.StatusFound)
}
```

<!-- fala: No handler de salvamento, o código só lê o campo body depois que getTitle confirma o título. Ele cria a página com o corpo em bytes e tenta salvá-la. Se a gravação falhar, envia o erro interno do servidor e retorna. Caso contrário, redireciona para a visualização. -->

## Conheça os literais de função e as closures

Verificar a condição de erro em cada handler gera muito código repetido. E se pudéssemos envolver cada handler em uma função que cuidasse dessa validação e da verificação de erros? Os [literais de função](https://go.dev/ref/spec#Function_literals) do Go oferecem uma maneira poderosa de abstrair esse comportamento, e isso pode nos ajudar aqui.

Primeiro, reescreva a definição de cada handler para receber o título como uma string.

```go
func viewHandler(w http.ResponseWriter, r *http.Request, title string)
func editHandler(w http.ResponseWriter, r *http.Request, title string)
func saveHandler(w http.ResponseWriter, r *http.Request, title string)
```

<!-- fala: As três assinaturas de função, viewHandler, editHandler e saveHandler, passam a receber os mesmos três argumentos. O primeiro é o destino da resposta HTTP, o segundo é um ponteiro para a requisição e o terceiro é o título da página, do tipo string. -->

Agora vamos definir uma função que envolva o handler, uma *wrapper function*. Ela _recebe uma função do tipo que acabamos de definir_ e retorna uma função do tipo `http.HandlerFunc`, que podemos passar a `http.HandleFunc`.

```go
func makeHandler(fn func (http.ResponseWriter, *http.Request, string)) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        // Here we will extract the page title from the Request,
        // and call the provided handler 'fn'
    }
}
```

<!-- fala: O esqueleto de makeHandler recebe fn, uma função com os três argumentos que acabamos de ver. O valor retornado é uma nova função que recebe só o destino da resposta e a requisição. Dentro dela, vamos extrair o título da requisição e chamar o handler que entrou em fn. -->

A função retornada recebe o nome de *closure* porque mantém acesso a valores definidos fora dela. Neste caso, a closure captura a variável `fn`, o único argumento de `makeHandler`. Essa variável vai conter um dos nossos handlers de salvamento, edição ou visualização.

Agora podemos aproveitar o código de `getTitle` aqui, com pequenas modificações.

```go
func makeHandler(fn func(http.ResponseWriter, *http.Request, string)) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        m := validPath.FindStringSubmatch(r.URL.Path)
        if m == nil {
            http.NotFound(w, r)
            return
        }
        fn(w, r, m[2])
    }
}
```

<!-- fala: A função devolvida por makeHandler usa validPath para procurar os grupos da expressão regular no caminho da URL. Se não houver correspondência, chama http.NotFound e retorna. Se houver, chama a função fn com o destino da resposta, a requisição e o título que está na posição dois do resultado. -->

A closure retornada por `makeHandler` é uma função que recebe um `http.ResponseWriter` e um ponteiro para `http.Request`. Em outras palavras, é um `http.HandlerFunc`. A closure extrai o `title` do caminho da requisição e o valida com a expressão regular `validPath`. Se o `title` for inválido, a função `http.NotFound` escreverá um erro no `ResponseWriter`. Se o `title` for válido, a função de tratamento `fn` capturada pela closure será chamada com o `ResponseWriter`, a `Request` e o `title` como argumentos.

Agora, em `main`, podemos envolver as funções de tratamento com `makeHandler` antes de registrá-las no pacote `http`.

```go
func main() {
    http.HandleFunc("/view/", makeHandler(viewHandler))
    http.HandleFunc("/edit/", makeHandler(editHandler))
    http.HandleFunc("/save/", makeHandler(saveHandler))

    log.Fatal(http.ListenAndServe(":8080", nil))
}
```

<!-- fala: A função main registra cada caminho com o resultado de uma chamada de makeHandler. Para barra view barra, passa viewHandler. Para barra edit barra, passa editHandler. Para barra save barra, passa saveHandler. Assim, todas as requisições passam pela validação compartilhada. Depois, o servidor começa a escutar na porta oito mil e oitenta. -->

Por fim, remova as chamadas de `getTitle` dos handlers. Eles ficam bem mais simples.

```go
func viewHandler(w http.ResponseWriter, r *http.Request, title string) {
    p, err := loadPage(title)
    if err != nil {
        http.Redirect(w, r, "/edit/"+title, http.StatusFound)
        return
    }
    renderTemplate(w, "view", p)
}
```

<!-- fala: A versão final de viewHandler já recebe o título validado. Ela carrega a página e, se a leitura falhar, redireciona para a edição e retorna. Se a leitura funcionar, renderiza o template view com a página. -->

```go
func editHandler(w http.ResponseWriter, r *http.Request, title string) {
    p, err := loadPage(title)
    if err != nil {
        p = &Page{Title: title}
    }
    renderTemplate(w, "edit", p)
}
```

<!-- fala: A versão final de editHandler recebe o título validado, tenta carregar a página e cria uma página vazia com o título informado se a leitura falhar. Depois, renderiza o template edit. -->

```go
func saveHandler(w http.ResponseWriter, r *http.Request, title string) {
    body := r.FormValue("body")
    p := &Page{Title: title, Body: []byte(body)}
    err := p.save()
    if err != nil {
        http.Error(w, err.Error(), http.StatusInternalServerError)
        return
    }
    http.Redirect(w, r, "/view/"+title, http.StatusFound)
}
```

<!-- fala: A versão final de saveHandler recebe o título validado e lê o campo body da requisição. Monta a página com o corpo em bytes e chama save. Se ocorrer um erro, envia a mensagem com o status de erro interno e retorna. Se a gravação funcionar, redireciona o cliente para a página de visualização. -->

## Experimente!

[Veja o código final completo.](https://go.dev/doc/articles/wiki/final.go)

> **Nota do Caderno.** Ao trocar `getTitle` pela closure, remova também a importação de `"errors"` se ela ficou sem uso. O arquivo final importa `html/template`, `log`, `net/http`, `os` e `regexp`. Deixe `edit.html` e `view.html` no diretório de onde vai executar a aplicação.

Recompile o código e execute a aplicação.

```shell
$ go build wiki.go
$ ./wiki
```

<!-- fala: Execute go build wiki ponto go para gerar o executável atualizado. Depois digite ponto, barra, wiki para iniciar a aplicação. -->

Ao acessar [`http://localhost:8080/view/ANewPage`](http://localhost:8080/view/ANewPage), você deverá ver o formulário de edição. Experimente digitar um texto e clicar em **Save**. Você deverá ser redirecionado para a página que acabou de criar.

## Outras tarefas

Aqui vão algumas tarefas simples para você tentar por conta própria.

* Guarde os templates em `tmpl/` e os dados das páginas em `data/`.
* Adicione um handler que redirecione a raiz do site para `/view/FrontPage`.
* Melhore a aparência dos templates das páginas. Faça com que gerem HTML válido e acrescente algumas regras de CSS.
* Implemente links entre as páginas convertendo cada ocorrência de `[PageName]` em `<a href="/view/PageName">PageName</a>`. Uma dica é usar `regexp.ReplaceAllFunc` para fazer a conversão.
