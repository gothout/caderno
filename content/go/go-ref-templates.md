O título de uma aula é `Go & HTML`. Uma mensagem de terminal pode incluir o sinal de `&` diretamente. Em HTML, a posição do dado determina quais caracteres precisam de tratamento especial. Vamos renderizar o mesmo valor em dois formatos para ver a diferença.

## Prepare dois templates

```go
package main

import (
    h "html/template"
    "log"
    "os"
    t "text/template"
)

type Aula struct {
    Titulo string
    Tags []string
}

func main() {
    aula := Aula{"Go & HTML", []string{"web", "templates"}}
    texto := t.Must(t.New("resumo").Parse(
        "{{.Titulo}}{{range .Tags}} [{{.}}]{{end}}\n",
    ))
    pagina := h.Must(h.New("pagina").Parse(
        "<h1>{{.Titulo}}</h1>{{range .Tags}}<span>{{.}}</span>{{end}}\n",
    ))
    if err := texto.Execute(os.Stdout, aula); err != nil { log.Fatal(err) }
    if err := pagina.Execute(os.Stdout, aula); err != nil { log.Fatal(err) }
}
```

[text/template](https://pkg.go.dev/text/template@go1.27.4) processa texto comum. A primeira saída mantém o sinal de `&`. No segundo resultado, [html/template](https://pkg.go.dev/html/template@go1.27.4) o representa como `&amp;` para que o navegador apresente o caractere correto. Esse comportamento se adapta ao contexto HTML, por exemplo, texto ou atributo. Mantenha o código do template sob controle da aplicação e forneça os dados do usuário como valores.

## Entenda o ponto e o escopo

No início, `{{.}}` representa o objeto `Aula`. Dentro de `range .Tags`, o ponto passa a representar uma tag por vez. Para acessar o título da raiz mesmo durante o laço, use `{{$.Titulo}}`. Uma seção `{{else}}` antes de `{{end}}` pode atender ao caso de lista vazia.

Para converter um trecho simples em texto HTML escapado há também [html](https://pkg.go.dev/html@go1.27.4), com `EscapeString` e `UnescapeString`. Ao trabalhar com uma página inteira, deixe o template cuidar do contexto e passe os dados originais. Escapar manualmente e depois passar pela mesma operação de novo pode duplicar a transformação.

[text/template/parse](https://pkg.go.dev/text/template/parse@go1.27.4) representa a estrutura de um template em nós de uma árvore. Serve principalmente às implementações de template e a ferramentas que precisam examinar essa estrutura. Na aplicação comum, use `Parse`, `ParseFiles` ou `ParseFS` da biblioteca de renderização escolhida.

## Exercício resolvido

Troque o título por `"<Go>"`. A mensagem de texto preserva os sinais. A página mostra `&lt;Go&gt;` em seu código-fonte. Para aplicar o mesmo mecanismo a um formulário editável, use o [projeto da wiki local](go-ref-wiki.md).
