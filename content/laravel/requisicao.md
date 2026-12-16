Vamos transformar a viagem do livro 42 em pequenos trechos de Go. O exemplo acompanha a versão `main`. Ele pressupõe uma aplicação com banco configurado e uma tabela `books` com colunas `id` e `title`. Nesta etapa, basta acompanhar os valores de uma função para outra.

## A porta de entrada da API

Dentro da função `API` de `routes/api.go`, registre esta rota. Importe o pacote `app/handlers/livros`. O framework já acrescenta o prefixo `/api` às rotas desse arquivo.

```go
route.Get("/livros/{livro}", livros.Show)
```

As chaves indicam um parâmetro. Quando chega `GET /api/livros/42`, o parâmetro `livro` guarda o texto `42`. O nome precisa coincidir com o usado pelo handler.

## O formato da linha

Em `models/book.go`, descreva uma linha da tabela. O Laravel Go usa a convenção de plural para associar `Book` a `books`. Os nomes exportados começam por maiúscula. As marcações entre crases dão nomes aos campos quando o Go escreve JSON.

```go
package models

type Book struct {
    ID    int64  `json:"id"`
    Title string `json:"titulo"`
}
```

A estrutura descreve os campos em memória. A [migração](migrations.md) cria a tabela no banco. Alterar só a estrutura deixa o banco com as colunas antigas.

## O trabalho do handler

Em `handlers/livros/livros.go`, o handler recebe a requisição como `r`. O asterisco em `*web.Request` significa que a função recebe um ponteiro para a requisição, ou seja, uma referência ao valor na memória.

```go
package livros

import (
    "app/models"
    "github.com/laravel/go-framework/model"
    "github.com/laravel/go-framework/web"
)

func Show(r *web.Request) *web.Response {
    livro, err := model.FromRoute[models.Book](r, "livro")
    if err != nil {
        return web.Fail(err)
    }
    return web.JSON(livro)
}
```

`model.FromRoute` lê o valor da rota e consulta o registro do tipo indicado entre colchetes. `:=` declara variáveis com o resultado da chamada. Go permite receber dois resultados. Aqui recebemos o livro e um possível erro.

`nil` representa a ausência de um valor nesse caso. Quando há erro, `web.Fail` encaminha a falha para o tratamento do framework. Quando a consulta funciona, `web.JSON` devolve os dados. Neste exemplo, os dois campos são públicos. Em modelos com informações privadas, monte uma resposta só com os campos permitidos.

## Onde entram as regras de negócio

Pense em um empréstimo. Primeiro a aplicação valida se recebeu os campos obrigatórios. Depois verifica se aquela pessoa pode pegar o livro. A regra que impede dois empréstimos simultâneos do último exemplar deve ser aplicada no banco de forma atômica, por exemplo, com uma transação e bloqueio adequado. Essa lógica pode ficar em um pacote que outros handlers e comandos também usam.

## Teste de mesa

Substitua mentalmente `42` por `7`. Se a linha 7 existe, com o título “Marés”, o que sai?

```json
{"id":7,"titulo":"Marés"}
```

Se a consulta não encontrar o registro, o fluxo passa por `web.Fail`. Se o nome entre chaves for alterado, atualize também o nome que `FromRoute` procura. Consulte [modelos a partir de rotas](models.md#finding-a-model-from-a-route) para explorar esse comportamento.
