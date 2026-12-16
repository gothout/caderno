Faça o tipo `IPAddr` implementar `fmt.Stringer` para que o endereço apareça no formato de quatro números separados por pontos.

Por exemplo, `IPAddr{1, 2, 3, 4}` deve aparecer como `"1.2.3.4"`.

```go
package main

import "fmt"

type IPAddr [4]byte

// TODO: Add a "String() string" method to IPAddr.

func main() {
	hosts := map[string]IPAddr{
		"loopback":  {127, 0, 0, 1},
		"googleDNS": {8, 8, 8, 8},
	}
	for name, ip := range hosts {
		fmt.Printf("%v: %v\n", name, ip)
	}
}
```

<!-- fala: O tipo IPAddr é um array de quatro bytes. Você precisa acrescentar o método String. Main já guarda dois endereços em um map, um para loopback e outro para o DNS do Google. Um laço imprime cada nome junto com o endereço formatado. -->

[Abra a página do exercício no Tour de Go](https://go.dev/tour/methods/18) para editar e testar o programa.

## Depois de tentar

O desafio faz parte do aprendizado. Tente resolver o exercício por conta própria antes de consultar a solução a seguir. A equipe do Go revisou este exemplo, e há outras maneiras de resolver o problema.

[Solução de referência em `stringers.go`](https://github.com/golang/website/blob/ab22a67e6e471ae7f2d6dbbf77eb336788cb9673/_content/tour/solutions/stringers.go)

```go
// Copyright 2015 The Go Authors.  All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

package main

import "fmt"

type IPAddr [4]byte

func (ip IPAddr) String() string {
	return fmt.Sprintf("%d.%d.%d.%d", ip[0], ip[1], ip[2], ip[3])
}

func main() {
	addrs := map[string]IPAddr{
		"loopback":  {127, 0, 0, 1},
		"googleDNS": {8, 8, 8, 8},
	}
	for n, a := range addrs {
		fmt.Printf("%v: %v\n", n, a)
	}
}
```

<!-- fala: O método String passa os quatro bytes, dos índices zero a três, para Sprintf. A string de formato contém quatro marcadores de inteiro decimal separados por pontos. O endereço local aparece como cento e vinte e sete ponto zero ponto zero ponto um. O outro endereço é oito ponto oito ponto oito ponto oito. -->
