Um *channel* é um canal tipado pelo qual você envia e recebe valores com o operador `<-`.

```go
ch <- v    // Send v to channel ch.
v := <-ch  // Receive from ch, and
           // assign value to v.
```

<!-- fala: Na primeira linha, o canal fica à esquerda da seta e recebe o valor de vê. Na segunda, a seta aparece antes do nome do canal. A operação retira um valor do canal e o atribui à variável vê. -->

Os dados seguem a direção da seta.

Assim como maps e slices, os channels precisam ser criados antes do uso.

```go
ch := make(chan int)
```

<!-- fala: A função make recebe o tipo canal de inteiros e o resultado fica na variável cê agá. -->

Por padrão, o envio e o recebimento ficam bloqueados até que a outra ponta esteja pronta. Isso permite que as goroutines se sincronizem sem precisar de locks explícitos ou variáveis de condição.

O programa soma os números de um slice dividindo o trabalho entre duas goroutines. Quando as duas terminam seus cálculos, o programa calcula o resultado final.

```go
package main

import "fmt"

func sum(s []int, c chan int) {
	sum := 0
	for _, v := range s {
		sum += v
	}
	c <- sum // send sum to c
}

func main() {
	s := []int{7, 2, 8, -9, 4, 0}

	c := make(chan int)
	go sum(s[:len(s)/2], c)
	go sum(s[len(s)/2:], c)
	x, y := <-c, <-c // receive from c

	fmt.Println(x, y, x+y)
}
```

<!-- fala: O slice contém sete, dois, oito, menos nove, quatro e zero. Cada goroutine soma metade dos elementos e envia a soma pelo mesmo canal. A primeira metade soma dezessete e a segunda soma menos cinco. A ordem de chegada pode variar. Main recebe os dois resultados, imprime ambos e depois exibe a soma final, doze. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
