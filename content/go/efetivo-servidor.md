O exemplo que encerra Effective Go recebe um texto em um formulário e exibe um QR Code. É um bom projeto para juntar a função `main`, o servidor HTTP e um template HTML. Nesta adaptação, o próprio programa gera a imagem no computador. O texto permanece no serviço local e a aula funciona sem depender do antigo serviço externo de gráficos.

## Prepare o projeto

Crie um projeto novo. A biblioteca [rsc.io/qr](https://pkg.go.dev/rsc.io/qr) converte o texto em um código e fornece a imagem em formato PNG. Ela é uma dependência adicional desta adaptação. O servidor e o processamento do HTML usam a biblioteca padrão.

```bash
mkdir qr-local
cd qr-local
go mod init example/qr
go get rsc.io/qr@v0.2.0
```

O servidor atenderá dois caminhos. O navegador pede `/` para montar a página. Quando há texto, a página inclui uma imagem cujo endereço começa com `/qr`. O próprio navegador faz a segunda requisição para buscar o PNG. As duas requisições usam o parâmetro `s`.

## Código completo

Salve como `main.go`.

```go
package main

import (
    "bytes"
    "flag"
    "html/template"
    "log"
    "net/http"
    "time"

    "rsc.io/qr"
)

var addr = flag.String("addr", "127.0.0.1:1718", "endereço HTTP")
var page = template.Must(template.New("qr").Parse(templateStr))

const templateStr = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>QR Code local</title>
</head>
<body>
  <main>
    <h1>Gerar QR Code</h1>
    <form action="/" method="get">
      <label for="text">Texto</label>
      <input id="text" name="s" maxlength="256" value="{{.}}" required>
      <button>Gerar</button>
    </form>
    {{if .}}
      <p>{{.}}</p>
      <img src="/qr?s={{.}}" alt="QR Code do texto acima">
    {{end}}
  </main>
</body>
</html>`

func QR(w http.ResponseWriter, req *http.Request) {
    s := req.URL.Query().Get("s")
    if len(s) > 1024 {
        http.Error(w, "texto muito longo", http.StatusBadRequest)
        return
    }
    var out bytes.Buffer
    if err := page.Execute(&out, s); err != nil {
        http.Error(w, "erro ao montar a página", http.StatusInternalServerError)
        return
    }
    w.Header().Set("Content-Type", "text/html; charset=utf-8")
    _, _ = out.WriteTo(w)
}

func imageQR(w http.ResponseWriter, req *http.Request) {
    s := req.URL.Query().Get("s")
    if len(s) == 0 || len(s) > 1024 {
        http.Error(w, "tamanho inválido", http.StatusBadRequest)
        return
    }
    code, err := qr.Encode(s, qr.M)
    if err != nil {
        http.Error(w, "texto inválido", http.StatusBadRequest)
        return
    }
    w.Header().Set("Content-Type", "image/png")
    _, _ = w.Write(code.PNG())
}

func main() {
    flag.Parse()
    mux := http.NewServeMux()
    mux.Handle("GET /{$}", http.HandlerFunc(QR))
    mux.HandleFunc("GET /qr", imageQR)
    server := &http.Server{
        Addr: *addr,
        Handler: mux,
        ReadHeaderTimeout: 5 * time.Second,
    }
    log.Println("Abra http://" + *addr)
    log.Fatal(server.ListenAndServe())
}
```

## Acompanhe o caminho do texto

Execute `go run .` e abra `http://127.0.0.1:1718/` no navegador do computador. Digite `Go & HTML`. O método `GET` acrescenta o texto à URL. Por isso, use apenas dados de estudo que possam aparecer no histórico do navegador.

1. `flag.String` declara a opção de terminal `-addr`. `flag.Parse` lê os argumentos. Se a porta já estiver ocupada, rode `go run . -addr 127.0.0.1:8181` e abra a porta correspondente.
2. `http.NewServeMux` cria o router. A sintaxe com método e `{$}` está disponível desde Go 1.22. O primeiro registro aceita o caminho raiz exato. A conversão `http.HandlerFunc(QR)` adapta a função à interface `http.Handler`.
3. `req.URL.Query().Get("s")` lê o parâmetro enviado pelo formulário. `page.Execute` aplica esse dado ao template. Antes de responder, o código monta o HTML em um buffer para poder avisar caso a execução falhe.
4. No template, `{{.}}` representa o valor recebido. `{{if .}}` inclui a imagem apenas quando há texto. O package `html/template` faz **escaping**, ou seja, prepara o dado para aparecer como texto, atributo ou parte de uma URL conforme o lugar em que será inserido.
5. O navegador pede `/qr` com o mesmo parâmetro. O segundo handler gera o código com nível de correção de erros `qr.M` e devolve bytes com o cabeçalho `image/png`. O leitor de QR Code de um celular pode conferir o texto exibido na tela.

`template.Must` provoca um panic se o template fixo do próprio programa estiver malformado na inicialização. Falhas ao processar um pedido são tratadas dentro dos handlers com respostas HTTP. Compare as duas decisões com a [aula sobre erros](efetivo-erros.md).

## Exercício resolvido

Como confirmar que a resposta da imagem é diferente da resposta da página? Com o servidor aberto, execute em outro terminal.

```bash
curl -I 'http://127.0.0.1:1718/?s=Go'
curl -I 'http://127.0.0.1:1718/qr?s=Go'
curl -I 'http://127.0.0.1:1718/qr'
```

`curl -I` faz uma requisição `HEAD`. O padrão `GET` de `ServeMux` também aceita esse método. A primeira resposta declara HTML, a segunda declara PNG e a terceira informa `400 Bad Request` pela ausência de texto. Para encerrar o servidor local, use `Ctrl+C` no terminal em que ele está rodando.
