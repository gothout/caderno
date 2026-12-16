Boas-vindas ao Tour da [linguagem de programação Go](https://go.dev/)!

No [Tour original](https://go.dev/tour/welcome/1), clique em **A Tour of Go**, no canto superior esquerdo da página, para acessar a lista de módulos em que o curso está dividido.

A qualquer momento, você também pode abrir o sumário pelo **menu** no canto superior direito.

Ao longo do Tour, você vai encontrar uma sequência de telas e exercícios para resolver.

Para navegar entre as telas do Tour original, use os controles a seguir.

- Clique em **previous** ou pressione `PageUp` para voltar uma página.
- Clique em **next** ou pressione `PageDown` para avançar uma página.

O Tour é interativo. Clique em **Run** ou pressione `Shift` + `Enter` para compilar e executar o programa em um servidor remoto. O resultado aparece embaixo do código.

Os programas de exemplo demonstram diferentes aspectos de Go. Use cada um deles como ponto de partida para fazer seus próprios experimentos.

Altere o programa e execute-o novamente.

Quando você clica em **Format** ou usa o atalho `Ctrl` + `Enter`, a ferramenta [gofmt](https://go.dev/cmd/gofmt/) formata o texto no editor. O botão **syntax** ativa ou desativa o realce de sintaxe.

Quando quiser continuar, clique na seta para a direita na parte de baixo da página do Tour ou pressione `PageDown`.

```go
package main

import "fmt"

func main() {
	fmt.Println("Hello, 世界")
}
```

<!-- fala: O programa começa no pacote main. Ele importa o pacote de formatação, chamado fmt. Dentro da função main, Println escreve a saudação Hello, seguida da palavra mundo em chinês. Experimente trocar essa saudação pelo seu nome e rodar o programa de novo. -->

**Para experimentar a partir do Caderno**

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
