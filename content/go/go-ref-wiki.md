O tutorial Writing Web Applications constrói uma wiki, um site em que cada página pode ser consultada e editada. Vamos manter os nomes `Page`, `viewHandler`, `editHandler` e `saveHandler` para facilitar a consulta ao original. Esta adaptação para Go 1.27 limita os arquivos a uma pasta de estudos e atende somente no próprio computador.

## Modele uma página

Crie uma pasta vazia, entre nela, execute `go mod init example/wiki` e crie um subdiretório chamado `paginas`. Uma página tem um título, usado como identificador, e um texto salvo em bytes. Cada operação precisa distinguir duas situações. Uma página ausente permite começar uma anotação nova. Um erro de permissão exige interromper a operação para evitar tratar uma página existente como se estivesse vazia.

O arquivo `main.go` abaixo reúne as funções. Leia primeiro `save` e `loadPage`. Depois procure as três chamadas `HandleFunc` no fim. Elas registram os caminhos aceitos pelo servidor.

```go
package main

import (
    "bytes"
    "errors"
    "html/template"
    "io/fs"
    "log"
    "net/http"
    "os"
    "regexp"
    "time"
)

type Page struct {
    Title string
    Body  []byte
}

var store *os.Root
var templates = template.Must(template.ParseFiles("edit.html", "view.html"))
var validTitle = regexp.MustCompile(`^[a-zA-Z0-9]{1,60}$`)

func (p *Page) save() error {
    return store.WriteFile(p.Title+".txt", p.Body, 0600)
}

func loadPage(title string) (*Page, error) {
    body, err := store.ReadFile(title + ".txt")
    if err != nil {
        return nil, err
    }
    return &Page{Title: title, Body: body}, nil
}

func renderTemplate(w http.ResponseWriter, name string, p *Page) {
    var buf bytes.Buffer
    if err := templates.ExecuteTemplate(&buf, name+".html", p); err != nil {
        http.Error(w, "erro no template", 500)
        return
    }
    w.Header().Set("Content-Type", "text/html; charset=utf-8")
    _, _ = buf.WriteTo(w)
}

func viewHandler(w http.ResponseWriter, r *http.Request, title string) {
    p, err := loadPage(title)
    if errors.Is(err, fs.ErrNotExist) {
        http.Redirect(w, r, "/edit/"+title, http.StatusFound)
        return
    }
    if err != nil {
        http.Error(w, "falha de leitura", 500)
        return
    }
    renderTemplate(w, "view", p)
}

func editHandler(w http.ResponseWriter, r *http.Request, title string) {
    p, err := loadPage(title)
    if errors.Is(err, fs.ErrNotExist) {
        p = &Page{Title: title}
    } else if err != nil {
        http.Error(w, "falha de leitura", 500)
        return
    }
    renderTemplate(w, "edit", p)
}

func saveHandler(w http.ResponseWriter, r *http.Request, title string) {
    r.Body = http.MaxBytesReader(w, r.Body, 64<<10)
    if err := r.ParseForm(); err != nil {
        http.Error(w, "formulário inválido", 400)
        return
    }
    p := &Page{Title: title, Body: []byte(r.PostForm.Get("body"))}
    if err := p.save(); err != nil {
        http.Error(w, "falha de escrita", 500)
        return
    }
    http.Redirect(w, r, "/view/"+title, http.StatusSeeOther)
}

func makeHandler(fn func(http.ResponseWriter, *http.Request, string)) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        title := r.PathValue("title")
        if !validTitle.MatchString(title) {
            http.NotFound(w, r)
            return
        }
        fn(w, r, title)
    }
}

func main() {
    var err error
    store, err = os.OpenRoot("paginas")
    if err != nil { log.Fatal(err) }
    defer store.Close()
    mux := http.NewServeMux()
    mux.HandleFunc("GET /view/{title}", makeHandler(viewHandler))
    mux.HandleFunc("GET /edit/{title}", makeHandler(editHandler))
    mux.HandleFunc("POST /save/{title}", makeHandler(saveHandler))
    server := http.Server{
        Addr: "127.0.0.1:8080",
        Handler: http.NewCrossOriginProtection().Handler(mux),
        ReadHeaderTimeout: 5 * time.Second,
    }
    log.Println(server.ListenAndServe())
}
```

## Crie as duas telas

Ao lado de `main.go`, salve o formulário como `edit.html`. O nome do campo `body` coincide com a chave usada por `r.PostForm.Get`. O formulário envia os dados pelo método POST.

```html
<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Editar {{.Title}}</title>
<h1>Editar {{.Title}}</h1>
<form action="/save/{{.Title}}" method="post">
  <label for="body">Anotação</label>
  <textarea id="body" name="body" rows="12">{{printf "%s" .Body}}</textarea>
  <button>Salvar</button>
</form>
</html>
```

Salve a página de leitura como `view.html`. O elemento `pre` preserva as quebras de linha. O package `html/template` prepara o texto conforme o contexto onde será inserido.

```html
<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{.Title}}</title>
<h1>{{.Title}}</h1>
<a href="/edit/{{.Title}}">Editar</a>
<pre>{{printf "%s" .Body}}</pre>
</html>
```

## Acompanhe o primeiro acesso

Rode `go run .` e abra `http://127.0.0.1:8080/view/Go`. A função `makeHandler` cria uma closure que valida o título antes de passar o pedido ao handler específico. O título aceita de uma a sessenta letras ASCII ou algarismos. Como `Go.txt` ainda não existe, o servidor redireciona para edição.

Escreva duas linhas e salve. O status `303 See Other` instrui o navegador a buscar a página de leitura com GET após o POST. Atualize a tela. A nova leitura não reenvia o formulário. Encerre o servidor com `Ctrl+C`, inicie de novo e abra o mesmo endereço. O arquivo preservou o conteúdo.

## Exercício resolvido

Escreva `<b>Go</b>` na anotação. Os sinais e as letras devem aparecer literalmente. O template está tratando o corpo como dado. Os arquivos de template são analisados na inicialização, por isso reinicie o programa após editá-los.

O protótipo usa [os.Root](https://pkg.go.dev/os@go1.27.4#Root) para delimitar o diretório e [CrossOriginProtection](https://pkg.go.dev/net/http@go1.27.4#CrossOriginProtection) para filtrar determinados pedidos entre origens. Ele não possui contas, histórico de versões nem controle de edições simultâneas. Mantenha-o local e use anotações descartáveis.
