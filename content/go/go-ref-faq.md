O nome da linguagem é Go. A palavra Golang aparece em buscas e nomes de projetos. Quando você encontra a mesma dúvida em vários fóruns, a **FAQ**, a seleção de perguntas frequentes do projeto, ajuda a localizar as razões por trás das escolhas da linguagem. Vamos investigar cinco dúvidas que aparecem cedo em aplicações reais.

## Se tudo é passado por valor, por que minha lista mudou?

Ao chamar uma função com um slice, o Go copia o descritor do slice. Esse descritor inclui uma referência ao array. A função pode alterar um elemento visível ao chamador. Já a troca do descritor local por outro slice não substitui automaticamente a variável do lado de fora. Por isso usamos `nomes = append(nomes, "Ana")`. Ao passar um array por valor, os elementos do próprio array são copiados.

## Por que meu erro nulo entrou no if?

Uma interface pode guardar um tipo concreto e um valor desse tipo. Quando o tipo concreto é um ponteiro, o ponteiro pode estar nulo e ainda assim a interface conter a informação do tipo.

```go
package main

import "fmt"

type Falha struct{}

func (*Falha) Error() string { return "falhou" }

func conferir() error {
    var p *Falha
    return p
}

func main() {
    err := conferir()
    fmt.Printf("%T %t\n", err, err == nil)
}
```

O resultado é `*main.Falha false`. Para indicar sucesso, devolva `return nil` diretamente em `conferir`. Nesse caso, a interface chega ao chamador sem tipo concreto nem valor associado.

## Preciso declarar que implementei uma interface?

A implementação é implícita. Um tipo satisfaz a interface quando possui o conjunto de métodos exigido, com as assinaturas corretas. Se `Error` tiver receiver `*Falha`, um valor `Falha{}` por si só não oferece esse método no conjunto necessário. A linha `var _ error = (*Falha)(nil)` permite conferir o contrato durante a compilação.

## Como transformar uma lista de strings em uma lista de any?

O layout de um elemento `string` e o de uma interface são diferentes. Declare `destino := make([]any, len(origem))` e faça `for i, s := range origem { destino[i] = s }`. Cada atribuição cria um valor de interface próprio. Se você só precisa percorrer os itens, uma [função genérica](generics.md) pode evitar a conversão inteira.

## Uma goroutine sempre ocupa uma thread?

O runtime distribui goroutines entre threads do sistema operacional. Uma goroutine que espera por um channel pode deixar outra avançar. Isso não torna o acesso simultâneo a um map automaticamente coordenado. Se houver escrita concorrente com leitura ou outra escrita, proteja o estado ou entregue a responsabilidade a uma única goroutine. A [aula do race detector](go-ref-race.md) mostra como encontrar o problema em um exemplo pequeno.
