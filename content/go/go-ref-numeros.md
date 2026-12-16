Você registrou três partes iguais de uma sessão de cinquenta minutos. Cada parte dura dezesseis minutos e uma fração. Arredondar cada parcela separadamente pode produzir um total diferente do registrado. Uma fração exata preserva a proporção até o momento de exibir as parcelas.

## Separe o valor da apresentação

```go
package main

import (
    "fmt"
    "math"
    "math/big"
)

func main() {
    parte := big.NewRat(50, 3)
    total := new(big.Rat).Mul(parte, big.NewRat(3, 1))
    fmt.Println(parte.RatString(), parte.FloatString(2))
    fmt.Println(total.RatString())
    fmt.Println(3 * math.Round(50.0 / 3))
}
```

O valor da parte permanece `50/3`. Para exibir duas casas, `FloatString(2)` fornece `16.67`. A multiplicação da fração pelo número de partes recupera 50. O último cálculo arredonda cada parcela para 17 e soma 51.

[math/big](https://pkg.go.dev/math/big@go1.27.4) oferece `Int` para inteiros de precisão arbitrária, `Rat` para frações exatas e `Float` para ponto flutuante com precisão configurável. Métodos como `Mul` escrevem no receiver. Usamos um receptor novo para preservar a fração inicial. Para copiar valores já em uso, consulte os métodos `Set`.

## Operações comuns e casos especiais

[math](https://pkg.go.dev/math@go1.27.4) fornece funções sobre `float64`, como `Sqrt`, `Round`, `Floor` e `Ceil`. `math.IsNaN` identifica resultados que não representam um número. Para escolher uma tolerância ao comparar medições, leve em conta a escala e a unidade do seu problema.

[math/bits](https://pkg.go.dev/math/bits@go1.27.4) trabalha sobre representações binárias de inteiros sem sinal. O número `0b101101` possui quatro bits ativos. `bits.OnesCount8(0b101101)` devolve quatro. `bits.Add64` também fornece o bit de transporte de uma soma.

[math/cmplx](https://pkg.go.dev/math/cmplx@go1.27.4) trabalha com números complexos. `cmplx.Abs(3+4i)` devolve cinco, a distância do ponto ao centro do plano complexo. `cmplx.Phase` calcula o ângulo em radianos.

## Exercício resolvido

Se os minutos exibidos precisarem ser inteiros e somar exatamente cinquenta, calcule `base := 50 / 3` e `resto := 50 % 3`. Dê um minuto extra às duas primeiras partes. O resultado é 17, 17 e 16. A escolha de quem recebe o resto é uma regra da aplicação.
