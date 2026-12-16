Um padrão comum é criar um [`io.Reader`](https://go.dev/pkg/io/#Reader) que envolva outro `io.Reader` e transforme o fluxo de dados de alguma maneira.

Por exemplo, a função [`gzip.NewReader`](https://go.dev/pkg/compress/gzip/#NewReader) recebe um `io.Reader` que fornece um fluxo de dados compactados. Ela devolve um `*gzip.Reader`, que também implementa `io.Reader` e fornece um fluxo com os dados descompactados.

Implemente um `rot13Reader` que satisfaça `io.Reader` e leia dados de outro `io.Reader`. Ele deve modificar o fluxo aplicando a cifra de substituição [ROT13](https://en.wikipedia.org/wiki/ROT13) a todas as letras.

O tipo `rot13Reader` já está definido. Para fazê-lo implementar `io.Reader`, escreva o método `Read`.

```go
package main

import (
	"io"
	"os"
	"strings"
)

type rot13Reader struct {
	r io.Reader
}

func main() {
	s := strings.NewReader("Lbh penpxrq gur pbqr!")
	r := rot13Reader{s}
	io.Copy(os.Stdout, &r)
}
```

<!-- fala: A struct guarda o leitor original no campo erre. Em main, o programa cria um leitor de string com a mensagem transformada e o envolve com o novo tipo. A função Copy do pacote i ó lê os dados transformados e escreve na saída padrão. Ainda falta o método Read para o código compilar. -->

[Abra a página do exercício no Tour de Go](https://go.dev/tour/methods/23) para editar e testar o programa.

## Depois de tentar

O desafio faz parte do aprendizado. Tente resolver o exercício por conta própria antes de consultar a solução a seguir. A equipe do Go revisou este exemplo, e há outras maneiras de resolver o problema.

[Solução de referência em `rot13.go`](https://github.com/golang/website/blob/ab22a67e6e471ae7f2d6dbbf77eb336788cb9673/_content/tour/solutions/rot13.go)

```go
// Copyright 2012 The Go Authors.  All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

package main

import (
	"io"
	"os"
	"strings"
)

func rot13(b byte) byte {
	var a, z byte
	switch {
	case 'a' <= b && b <= 'z':
		a, z = 'a', 'z'
	case 'A' <= b && b <= 'Z':
		a, z = 'A', 'Z'
	default:
		return b
	}
	return (b-a+13)%(z-a+1) + a
}

type rot13Reader struct {
	r io.Reader
}

func (r rot13Reader) Read(p []byte) (n int, err error) {
	n, err = r.r.Read(p)
	for i := 0; i < n; i++ {
		p[i] = rot13(p[i])
	}
	return
}

func main() {
	s := strings.NewReader(
		"Lbh penpxrq gur pbqr!")
	r := rot13Reader{s}
	io.Copy(os.Stdout, &r)
}
```

<!-- fala: A função auxiliar separa letras maiúsculas e minúsculas e mantém os outros caracteres intactos. Ela avança treze posições no alfabeto, voltando ao início quando necessário. O método Read pede os dados ao leitor original, transforma apenas os bytes que acabaram de ser lidos e devolve a mesma quantidade e o mesmo erro. A mensagem revelada é You cracked the code. Em português, você decifrou o código. -->
