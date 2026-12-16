Um **codewalk** é uma leitura guiada de um programa. No primeiro exemplo do manual, duas pessoas disputam uma partida de Pig. Em cada turno, quem joga pode lançar o dado de novo ou guardar os pontos da rodada. Se sair um, perde os pontos ainda não guardados e passa a vez. Vamos separar a escolha da ação de suas consequências.

## Três números descrevem a situação

O estado `score` guarda os pontos acumulados de quem joga, os do oponente e os que ainda estão em risco. Uma ação recebe esse estado e devolve o novo placar e uma indicação de troca de turno. Uma estratégia recebe o placar e escolhe uma ação. Como funções em Go são valores, podemos devolver uma função de dentro de outra.

```go
package main

import (
    "fmt"
    "math/rand/v2"
)

type score struct {
    player, opponent, thisTurn int
}

type action func(score) (score, bool)
type strategy func(score) action

func roll(s score) (score, bool) {
    n := rand.IntN(6) + 1
    if n == 1 {
        return score{s.opponent, s.player, 0}, true
    }
    s.thisTurn += n
    return s, false
}

func stay(s score) (score, bool) {
    return score{s.opponent, s.player + s.thisTurn, 0}, true
}

func stayAtK(k int) strategy {
    return func(s score) action {
        if s.thisTurn >= k {
            return stay
        }
        return roll
    }
}

func play(a, b strategy) int {
    choices := [2]strategy{a, b}
    current := rand.IntN(2)
    var s score
    for s.player+s.thisTurn < 100 {
        next := choices[current](s)
        var end bool
        s, end = next(s)
        if end {
            current = 1 - current
        }
    }
    return current
}

func main() {
    var wins [2]int
    for range 1000 {
        wins[play(stayAtK(12), stayAtK(20))]++
    }
    fmt.Println(wins)
}
```

## Entenda o turno sem depender do sorteio

Comece com `score{30, 40, 12}`. A estratégia `stayAtK(12)` guarda os pontos. O resultado é `score{40, 42, 0}`. Os lugares de jogador e oponente foram trocados, pois o próximo turno pertence à outra pessoa. Se a estratégia escolher lançar o dado e sair um, o próximo placar será `score{40, 30, 0}`.

A variável `k` continua disponível dentro da função retornada por `stayAtK`. Essa closure permite criar estratégias diferentes com o mesmo código. A função `play` recebe duas estratégias e trabalha apenas com o contrato que elas oferecem.

## Exercício resolvido

Rode o programa várias vezes. Os totais individuais podem mudar, mas sua soma precisa ser mil. Para comparar três estratégias, crie um slice com limites 10, 15 e 20. Percorra os pares com `for i := range strategies` e um laço interno iniciado em `j := i+1`. Assim cada par participa uma vez da rodada de comparações, como no torneio do guia. Use várias partidas por par para reduzir o efeito do acaso.
