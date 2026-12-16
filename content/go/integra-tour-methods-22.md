Implemente um tipo `Reader` que produza um fluxo infinito do caractere ASCII `'A'`.

```go
package main

import "golang.org/x/tour/reader"

type MyReader struct{}

// TODO: Add a Read([]byte) (int, error) method to MyReader.

func main() {
	reader.Validate(MyReader{})
}
```

<!-- fala: O programa fornece uma struct vazia chamada MyReader. Acrescente a ela o método Read, que recebe um slice de bytes e devolve um inteiro e um erro. A função main passa o leitor para o validador do Tour. -->

[Abra a página do exercício no Tour de Go](https://go.dev/tour/methods/22) para editar e testar o programa.

## Depois de tentar

O desafio faz parte do aprendizado. Tente resolver o exercício por conta própria antes de consultar a solução a seguir. A equipe do Go revisou este exemplo, e há outras maneiras de resolver o problema.

[Solução de referência em `readers.go`](https://github.com/golang/website/blob/ab22a67e6e471ae7f2d6dbbf77eb336788cb9673/_content/tour/solutions/readers.go)

```go
// Copyright 2017 The Go Authors. All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

package main

import "golang.org/x/tour/reader"

type MyReader struct{}

func (r MyReader) Read(b []byte) (int, error) {
	for i := range b {
		b[i] = 'A'
	}
	return len(b), nil
}

func main() {
	reader.Validate(MyReader{})
}
```

<!-- fala: A cada chamada, o método percorre os índices do slice recebido e coloca a letra A maiúscula em todas as posições. Depois devolve o comprimento do slice e nil. Como não sinaliza fim de arquivo, o leitor pode fornecer mais letras a cada nova chamada. A função de validação confere o resultado. -->
