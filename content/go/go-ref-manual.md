Você abriu a documentação procurando uma maneira de ler um arquivo e encontrou um tutorial de módulos, uma referência da linguagem e centenas de nomes de packages. Qual página resolve a tarefa de hoje? O **Go User Manual** organiza textos com objetivos diferentes. Vamos usar uma pergunta concreta para entender como circular entre eles.

## Da primeira execução à dúvida sobre uma função

Se você ainda precisa preparar o computador, comece pela [instalação](instalacao.md) e pelo [primeiro programa](getting-started.md). Para experimentar um conceito por vez, siga o [Tour](tour-pacotes.md). Nele, a cada mudança de assunto, você tem um pequeno programa para alterar. O projeto [greetings](create-module.md) já exige pensar na relação entre arquivos, packages e módulos.

Agora imagine que o aplicativo precise abrir `aula.txt`. O package `os` reúne várias operações do sistema operacional. No terminal, pesquise sem sair do editor.

```bash
go doc os.ReadFile
go doc os.Open
go doc io.Reader
go doc -ex os.ReadFile
```

A opção `-ex` mostra exemplos executáveis quando disponíveis e requer Go 1.27 ou posterior. Leia primeiro o que a função recebe e devolve. `os.ReadFile` lê o conteúdo inteiro e entrega bytes e um erro. `os.Open` entrega um arquivo que precisa ser fechado. O arquivo satisfaz `io.Reader`, que permite consumir os dados em partes. O tamanho do arquivo e a operação pretendida ajudam na escolha.

## Como passar da tarefa à referência

- Para ler um arquivo pequeno e mostrar o conteúdo, abra [a ficha de os.ReadFile](https://pkg.go.dev/os@go1.27.4#ReadFile). Confira também como a função sinaliza falhas.
- Para aprender a organizar várias funções em packages que outras pessoas possam usar, siga [How to Write Go Code](code.md). Para decidir como nomear as operações, consulte [Effective Go](efetivo-estilo.md).
- Para entender por que `f, err :=` funciona em uma linha e precisa de `=` na próxima, examine as [regras de declaração](spec-declaracoes.md). A especificação define o que o compilador aceita.
- Para decidir quando duas goroutines podem compartilhar os dados lidos, confira o [modelo de memória](mem-modelo.md). Ele trata das garantias de ordem entre operações.
- Para entender qual versão do package externo está no seu programa, siga a [referência de módulos](mod-versoes.md). Cada módulo pode fornecer vários packages.

## Uma experiência de leitura

Salve este exemplo em uma pasta de prática, crie ao lado um arquivo de texto chamado `aula.txt` e rode `go run main.go` nessa pasta.

```go
package main

import (
    "fmt"
    "os"
)

func main() {
    data, err := os.ReadFile("aula.txt")
    if err != nil {
        fmt.Println("leitura:", err)
        return
    }
    fmt.Printf("%d bytes\n", len(data))
}
```

## Confira sua hipótese

Grave apenas a palavra `ação`, sem quebra de linha e em UTF-8. O programa informa seis bytes. Há quatro letras, mas `ç` e `ã` usam dois bytes cada nessa forma de escrita. Se o editor acrescentar uma quebra de linha, ela entrará na contagem. Use `fmt.Printf("%q\n", data)` para enxergar caracteres invisíveis. Você acabou de combinar uma função da biblioteca padrão, um conceito de representação de texto e uma ferramenta de investigação.
