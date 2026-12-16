O comando `go run .` esconde várias etapas. Vale entender o que ele faz antes de repetir comandos de um tutorial. Nesta experiência, vamos escrever um contador de minutos de leitura e acompanhar o caminho do código até o executável.

## Uma pasta por experiência

Abra uma pasta nova para evitar misturar dois arquivos com a função `main`.

```bash
mkdir leitura
cd leitura
go mod init exemplo.local/leitura
```

O arquivo `go.mod` identifica o módulo. Um módulo reúne um ou mais pacotes publicados em conjunto. Neste momento, só temos uma pasta e nenhum arquivo de código.

## Leitura orientada

Crie `main.go` com o programa abaixo.

```go
package main

import "fmt"

func total(minutos []int) int {
    soma := 0
    for _, valor := range minutos {
        soma += valor
    }
    return soma
}

func main() {
    sessoes := []int{15, 10, 25}
    fmt.Println(total(sessoes))
}
```

A primeira linha declara que este arquivo pertence ao pacote executável `main`. O comando `import` disponibiliza outro pacote, `fmt`, que sabe escrever texto no terminal.

A função `total` recebe uma sequência de inteiros, escrita como `[]int`, e devolve um inteiro. A instrução `soma := 0` cria uma variável local. A cada volta do laço `for`, o `range` entrega uma posição e um valor. Como só precisamos do valor, usamos `_` para descartar a posição.

Quando o programa inicia, o ambiente de execução chama `main`. A função monta os dados, chama `total` e passa o resultado a `fmt.Println`.

## Verificação no terminal

```bash
go fmt ./...
go run .
go build -o leitura .
```

O formatador ajusta o arquivo. O segundo comando compila e executa o programa. O terceiro grava um executável no diretório atual. Em Linux e macOS, execute `./leitura`. No Windows, use `go build -o leitura.exe .` e depois `.\leitura.exe` no PowerShell.

A soma passa por 0, 15, 25 e 50. O terminal mostra apenas 50. Para enxergar as etapas, coloque `fmt.Println(soma)` logo depois de `soma += valor` e execute novamente.

## Uma mudança por vez

Altere a sequência para `[]int{}`. O laço não executa nenhuma vez e o total continua 0. Agora tente `[]int{15, "10"}`. O compilador indica que a string não serve como inteiro. A forma correta para esse caso é `[]int{15, 10}`.

## Exercício

Escreva uma função que conte quantas sessões chegaram a pelo menos 15 minutos. Tente primeiro no papel. O que ela deve retornar para os valores 15, 10 e 25?

## Solução comentada

```go
func metaAtingida(minutos []int) int {
    quantidade := 0
    for _, valor := range minutos {
        if valor >= 15 {
            quantidade++
        }
    }
    return quantidade
}
```

Copie a função para fora de `main` e coloque `fmt.Println(metaAtingida(sessoes))` dentro de `main`. Com os dados originais, ela imprime 2. A comparação inclui o valor 15. Uma condição com `>` em vez de `>=` contaria somente uma sessão.

Agora abra o Tour. Para os exemplos pequenos, cole um programa por vez no [Playground](https://go.dev/play/). Guarde o diretório `leitura` para retomar depois. Se algum exercício importar um pacote de `golang.org/x/tour`, use o Tour on-line ou, em um módulo local exclusivo para exercícios, salve o arquivo e execute `go mod tidy`.
