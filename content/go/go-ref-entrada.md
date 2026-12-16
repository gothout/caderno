Uma lista de estudo pode vir de um arquivo, da entrada do terminal ou de uma resposta HTTP. Para contar as linhas preenchidas, sua função só precisa receber bytes. A interface `io.Reader` permite trabalhar com todas essas origens sem escolher uma delas na assinatura.

## Conte as linhas preenchidas

```go
package main

import (
    "bufio"
    "fmt"
    "io"
    "strings"
)

func contar(r io.Reader) (int, error) {
    scanner := bufio.NewScanner(r)
    scanner.Buffer(make([]byte, 4096), 1024*1024)
    n := 0
    for scanner.Scan() {
        if strings.TrimSpace(scanner.Text()) != "" {
            n++
        }
    }
    return n, scanner.Err()
}

func main() {
    a := strings.NewReader("Go\n\nHTML\n")
    b := strings.NewReader("Vue\n")
    fmt.Println(contar(io.MultiReader(a, b)))
}
```

O resultado é três e um erro nulo. [io](https://pkg.go.dev/io@go1.27.4) oferece `MultiReader` para ler várias origens em sequência. Ele não acrescenta separadores. Se retirar a quebra de linha depois de HTML, a próxima palavra ficará na mesma linha.

## Controle o espaço usado

[bufio](https://pkg.go.dev/bufio@go1.27.4) fornece `Scanner` para ler unidades como linhas e palavras. Definimos um buffer inicial de quatro KiB e um limite de cerca de um MiB por unidade. Se uma linha não couber, a varredura pode terminar com erro. O retorno de `Scan`, sozinho, não distingue fim normal de falha. Confira `Err`. Se precisar controlar diretamente o consumo de trechos maiores, examine `bufio.Reader`.

Na escrita, `bufio.NewWriter` acumula dados para reduzir operações pequenas. Uma escrita aceita no buffer ainda pode falhar ao chegar ao destino. Verifique o erro de `Flush` antes de considerar a exportação concluída.

## Escolha como copiar

`io.Copy` transfere dados de um Reader para um Writer até o fim. `io.ReadFull` tenta preencher exatamente o espaço fornecido. `io.LimitReader` apresenta até uma quantidade determinada de bytes. Para detectar entradas maiores que um limite, leia até um byte a mais e compare o tamanho.

Em código antigo, [io/ioutil](https://pkg.go.dev/io/ioutil@go1.27.4) reúne funções que foram distribuídas entre `io` e `os`. Prefira `io.ReadAll` para conteúdo de tamanho controlado, `os.ReadFile` para um arquivo pequeno e `io.Discard` para um destino que só consome bytes.

## Exercício resolvido

Como simular leituras que entregam um único byte por vez? Importe [testing/iotest](https://pkg.go.dev/testing/iotest@go1.27.4) e passe `iotest.OneByteReader(strings.NewReader("Go\nVue"))` a `contar`. O resultado continua sendo dois. Para simular uma falha, use `iotest.ErrReader(iotest.ErrTimeout)` e confira o segundo retorno.
