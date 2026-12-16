Você quer transformar o texto `"25"` em minutos, imprimir uma mensagem e identificar a sessão salva. A biblioteca padrão reúne os recursos que acompanham a distribuição do Go. Para usar `fmt` ou `strconv`, basta informar o import. Não é necessário buscar um módulo de terceiros.

Estas aulas agrupam as 185 entradas públicas do índice da biblioteca padrão de Go 1.27.4. Incluem o índice de nomes predefinidos, packages específicos de uma plataforma, experimentais e antigos que você pode encontrar ao dar manutenção. Os diretórios `internal` pertencem à implementação do próprio Go. Cada link de package abre a documentação da versão consultada.

## Uma sessão de estudos pelo terminal

Salve o programa em `main.go` e execute `go run main.go -min 25`. Depois experimente `-min abc` e `-min -5`.

```go
package main

import (
    "errors"
    "flag"
    "fmt"
    "strconv"
    "uuid"
)

func minutos(s string) (int, error) {
    n, err := strconv.Atoi(s)
    if err != nil {
        return 0, fmt.Errorf("minutos %q: %w", s, err)
    }
    if n <= 0 {
        return 0, errors.New("a sessão deve durar pelo menos um minuto")
    }
    return n, nil
}

func main() {
    raw := flag.String("min", "15", "duração em minutos")
    flag.Parse()
    n, err := minutos(*raw)
    if err != nil {
        fmt.Println(err)
        return
    }
    fmt.Printf("Sessão %v com %d minutos\n", uuid.New(), n)
}
```

## Leia a assinatura de cada função

- [flag](https://pkg.go.dev/flag@go1.27.4) interpreta opções de terminal. `String` devolve um ponteiro cujo valor é preenchido por `Parse`. Com `-h`, veja a descrição da opção e seu valor inicial.
- [strconv](https://pkg.go.dev/strconv@go1.27.4) faz a conversão entre texto e tipos básicos. `Atoi` produz um `int`. Use `ParseInt` para escolher a base e o tamanho permitido.
- [errors](https://pkg.go.dev/errors@go1.27.4) cria e examina erros. `errors.Is` percorre a cadeia atrás de uma causa e `errors.As` procura um tipo de erro, como `*strconv.NumError`.
- [fmt](https://pkg.go.dev/fmt@go1.27.4) escreve no terminal com `Printf`, monta texto com `Sprintf` e preserva uma causa com `Errorf` e o marcador `%w`.
- [uuid](https://pkg.go.dev/uuid@go1.27.4) foi incluído no Go 1.27. Um UUID é um identificador de 128 bits. `New` produz um identificador, `Parse` lê sua forma textual e `NewV7` oferece o formato baseado em tempo quando essa característica for desejada.

## E de onde veio int?

[builtin](https://pkg.go.dev/builtin@go1.27.4) documenta nomes disponíveis sem import, como `int`, `error`, `len`, `append`, `min` e `max`. Esse índice especial ajuda a entender operações que fazem parte da própria linguagem. Tente `go doc builtin.append`.

## Exercício resolvido

Por que separar as duas verificações de `minutos`? Tanto `-5` quanto `25` representam inteiros válidos. Apenas a regra do aplicativo decide se a duração faz sentido. Para limitar a sessão a um dia, altere a segunda condição para `n <= 0 || n > 1440` e ajuste a mensagem.
