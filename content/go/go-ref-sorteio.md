Seu aplicativo quer misturar cinco perguntas. Durante um teste, seria útil repetir a ordem exata que levou a uma falha. Ao criar um identificador secreto, a exigência muda. Nesse segundo caso, é importante que outra pessoa não consiga prever a sequência.

## Controle o sorteio do exercício

Um gerador pseudoaleatório produz uma sequência a partir de um estado. Uma **seed** é a informação inicial usada para preparar esse estado. O package [math/rand/v2](https://pkg.go.dev/math/rand/v2@go1.27.4) oferece um gerador local com configuração explícita.

```go
package main

import (
    "fmt"
    "math/rand/v2"
)

func ordem() []string {
    r := rand.New(rand.NewPCG(11, 42))
    perguntas := []string{"Go", "HTML", "CSS", "JS", "Vue"}
    r.Shuffle(len(perguntas), func(i, j int) {
        perguntas[i], perguntas[j] = perguntas[j], perguntas[i]
    })
    return perguntas
}

func main() {
    fmt.Println(ordem())
    fmt.Println(ordem())
}
```

As duas linhas coincidem porque cada chamada cria um gerador novo com a mesma seed e a mesma sequência de operações. Se você criar o gerador uma vez e passá-lo às duas chamadas, a segunda começa com o estado que a primeira deixou.

Para escolher uma posição sem misturar toda a lista, `rand.IntN(n)` produz um índice entre zero e `n-1` quando `n` é positivo. Confira `len(perguntas)` antes da chamada. Uma lista vazia exige outra decisão.

## Como ler exemplos antigos

[math/rand](https://pkg.go.dev/math/rand@go1.27.4) usa outros nomes, como `Intn` e `NewSource`. Em versões recentes, não conte com `rand.Seed` para reiniciar o gerador global de programas antigos. Quando a reprodução do teste for importante, crie uma fonte local e forneça o gerador à função que fará o sorteio.

## Valores que precisam ser imprevisíveis

[crypto/rand](https://pkg.go.dev/crypto/rand@go1.27.4) oferece aleatoriedade apropriada para fins criptográficos. Por exemplo, `rand.Text()` desse package gera uma string aleatória para uso como segredo. Se seu programa importar também o gerador da simulação, escolha aliases diferentes como `crand` e `mrand`. Evite gravar os segredos em logs ou fixtures de teste.

## Exercício resolvido

Como testar uma mistura sem exigir que a ordem mude em toda execução? Guarde uma cópia, embaralhe e depois ordene cópias das duas listas para compará-las. O conjunto de perguntas e suas multiplicidades deve permanecer igual. Uma permutação válida pode coincidir com a ordem original.
