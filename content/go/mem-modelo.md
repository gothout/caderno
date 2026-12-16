Imagine duas tarefas na mesma aplicação. A primeira prepara um resumo de estudo. A segunda precisa mostrá-lo na tela. A tarefa de leitura pode confiar que o resumo já está pronto só porque começou alguns milissegundos depois?

Uma **goroutine** é uma tarefa que o próprio Go agenda e executa. A resposta depende das operações que ligam as duas tarefas. É isso que o modelo de memória descreve. Ele estabelece em que condições uma leitura feita por uma goroutine consegue observar a escrita feita por outra.

## Uma entrega com ordem definida

```go
package main

import "fmt"

func main() {
    var minutos int
    pronto := make(chan struct{})
    go func() {
        minutos = 25
        close(pronto)
    }()
    <-pronto
    fmt.Println(minutos)
}
```

Um **channel** é o canal tipado que conecta as duas tarefas. Aqui, ele carrega somente um sinal. A tarefa escreve 25 e depois fecha o canal. A leitura do canal só termina ao observar o fechamento. A impressão acontece em seguida. O resultado garantido é 25.

Trocar a espera por `time.Sleep` removeria essa garantia. Mesmo uma espera longa não cria uma relação de sincronização.

## Três relações para ler a referência

**Ordem dentro da goroutine.** A linguagem estabelece como as operações de cada tarefa se encadeiam. No exemplo, a escrita vem antes do fechamento do canal.

**Sincronização entre goroutines.** Algumas operações conectam tarefas diferentes. O fechamento do canal ocorre antes da conclusão da leitura que detecta esse fechamento.

**Happens before.** Ao combinar as duas relações e seguir a cadeia de uma operação até a outra, sabemos o que precisa ter acontecido antes de uma leitura. Aqui a escrita de 25 vem antes da impressão.

## Data race e acessos conflitantes

Dois acessos à mesma posição de memória entram em conflito quando pelo menos um escreve. Se não houver ordem definida entre eles e pelo menos um for um acesso comum, há uma **data race**, uma corrida de dados. Isso vale tanto para uma leitura concorrente com uma escrita quanto para duas escritas concorrentes.

Veja como o manual mostra a ordem que nasce ao iniciar uma goroutine. Se `f` chegar a executar, verá a mensagem escrita antes de `go f()`. Ainda seria necessário aguardar a conclusão para garantir que o programa não termine antes da impressão.

```go
var a string

func f() {
	print(a)
}

func hello() {
	a = "hello, world"
	go f()
}
```

Em programas sem essas corridas, podemos explicar o resultado como uma sequência de operações das diferentes goroutines que respeita a ordem de cada uma. Essa garantia recebe a sigla DRF-SC. Diferentes sequências ainda podem produzir resultados diferentes.

## Como interpretar a definição formal

A referência chama de `W(r)` a escrita da qual uma leitura `r` obtém o valor. Considere três verificações.

1. O que cada goroutine fez precisa ser possível segundo a execução sequencial do programa, dados os valores que ela leu.
2. As operações de sincronização precisam admitir uma ordem total compatível com as observações feitas e com a ordem de cada tarefa.
3. Uma leitura comum deve observar uma escrita visível. Essa escrita precisa vir antes da leitura e não pode haver outra escrita na mesma posição situada entre ambas na relação de precedência.

A implementação tem limites mesmo quando há uma corrida. Ela pode detectar o problema e encerrar o programa. Uma leitura de até uma palavra de máquina tem restrições sobre quais valores já escritos consegue observar. Estruturas maiores podem ser lidas em partes. Misturar o ponteiro de um slice com o comprimento de outra versão é um risco concreto. Evite depender de qualquer resultado de um programa com corrida.

## Verifique seu entendimento

Se a goroutine executar `close(pronto)` e só depois atribuir 25, a impressão estará protegida?

Não. A leitura espera pelo fechamento, mas a escrita agora fica depois do fechamento. A escrita e a impressão não têm uma ordem garantida entre si. A correção é escrever o dado antes do sinal ou enviar o próprio valor pelo canal.
