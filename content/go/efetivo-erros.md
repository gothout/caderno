Você tentou abrir um arquivo e recebeu uma mensagem dizendo que o caminho não existe. O programa precisa mostrar uma explicação legível e talvez oferecer a criação de um arquivo. Como distinguir essa situação de uma falha de permissão sem analisar o texto da mensagem?

## Um erro pode carregar dados

A interface `error` exige um método que devolva a mensagem em forma de string.

```go
type error interface {
    Error() string
}
```

O tipo concreto pode guardar dados adicionais. O guia usa `PathError` para associar uma operação, um caminho e uma causa à falha.

```go
// PathError records an error and the operation and
// file path that caused it.
type PathError struct {
    Op string    // "open", "unlink", etc.
    Path string  // The associated file.
    Err error    // Returned by the system call.
}

func (e *PathError) Error() string {
    return e.Op + " " + e.Path + ": " + e.Err.Error()
}
```

A versão atual de `io/fs.PathError` também fornece `Unwrap` para expor a causa. O nome `os.PathError` é um alias desse tipo. Para decidir o que fazer, use `errors.Is` quando a pergunta for sobre uma causa conhecida. Para obter os dados de um tipo de erro específico, use `errors.As`.

Salve o programa em uma pasta de estudos sem um arquivo chamado `anotacoes.txt`.

```go
package main

import (
    "errors"
    "fmt"
    "io/fs"
    "os"
)

func ler(path string) error {
    _, err := os.ReadFile(path)
    if err != nil {
        return fmt.Errorf("ler anotações: %w", err)
    }
    return nil
}

func main() {
    err := ler("anotacoes.txt")
    if err == nil {
        fmt.Println("leitura concluída")
        return
    }

    if errors.Is(err, fs.ErrNotExist) {
        fmt.Println("crie um arquivo de anotações")
    }
    var detail *fs.PathError
    if errors.As(err, &detail) {
        fmt.Println("operação", detail.Op, "caminho", detail.Path)
    }
    fmt.Println(err)
}
```

O marcador `%w` de `fmt.Errorf` preserva a causa. Esse procedimento se chama **error wrapping**. A nova mensagem explica a tarefa em andamento e o chamador ainda consegue consultar o erro da operação original. Compare a execução sem o arquivo com outra depois de criá-lo vazio.

## Quando usar panic

Uma operação comum que pode falhar deve dar ao chamador uma oportunidade de responder por meio de `error`. Já uma condição que quebra uma garantia interna do programa pode justificar `panic`. O guia apresenta uma função de raiz cúbica de demonstração que entra em panic se a aproximação não convergir depois de várias tentativas. Se a falha puder ocorrer com entradas normais da aplicação, prefira uma assinatura que devolva um erro.

Durante um panic, o fluxo normal da goroutine é interrompido. As funções registradas com `defer` são executadas enquanto a pilha de chamadas é desfeita. Se nenhuma recuperação ocorrer, o programa termina. Um `defer` em `main` não consegue capturar o panic de outra goroutine.

## Como recover limita a interrupção

`recover` pode capturar o valor de um panic quando chamado diretamente por uma função adiada com `defer` na mesma goroutine. A função que instalou a recuperação retorna ao chamador. A execução não recomeça na instrução que falhou.

O guia mostra uma proteção em volta de cada unidade de trabalho. Considere que `Work` e `do` são definidos pela aplicação.

```go
func server(workChan <-chan *Work) {
    for work := range workChan {
        go safelyDo(work)
    }
}

func safelyDo(work *Work) {
    defer func() {
        if err := recover(); err != nil {
            log.Println("work failed:", err)
        }
    }()
    do(work)
}
```

Registrar a falha pode ser útil quando uma tarefa é independente das demais. Antes de adotar esse padrão, defina como avisar o solicitante, liberar recursos e descartar resultados incompletos. Se o estado compartilhado ficou inconsistente, simplesmente seguir em frente pode comprometer outras tarefas.

## Converta apenas a falha prevista

Outro exemplo do guia envolve um parser, o código que interpreta uma expressão. Ele usa um tipo próprio de erro para interromper várias chamadas internas e devolve um `error` na função pública. A versão curta abaixo permite acompanhar essa escolha.

```go
type parseError string

func (e parseError) Error() string { return string(e) }

func validar(expr string) (err error) {
    defer func() {
        if v := recover(); v != nil {
            e, ok := v.(parseError)
            if !ok {
                panic(v)
            }
            err = e
        }
    }()
    if len(expr) > 0 && expr[0] == '*' {
        panic(parseError("asterisco sem expressão anterior"))
    }
    return nil
}
```

A função adiada reconhece apenas `parseError`. Se aparecer um erro inesperado, `panic(v)` mantém a falha visível. Como `err` é um resultado nomeado, a atribuição dentro do `defer` define o que o chamador recebe. Para uma validação tão curta, um `return` direto seria mais simples. Este trecho serve para estudar a recuperação seletiva.

## Exercício resolvido

Troque `%w` por `%v` na função `ler` e rode o primeiro programa sem o arquivo. A mensagem final ainda explica o erro, mas `errors.Is` e `errors.As` não encontram mais a causa original. Restaure `%w` quando quiser preservar esse contrato com o chamador.
