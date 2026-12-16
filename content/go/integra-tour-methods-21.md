O pacote `io` especifica a interface `io.Reader`, que representa a ponta de leitura de um fluxo de dados.

A biblioteca padrão do Go tem [muitas implementações](https://cs.opensource.google/search?q=Read%5C(%5Cw%2B%5Cs%5C%5B%5C%5Dbyte%5C)&ss=go%2Fgo) dessa interface. Entre elas estão arquivos, conexões de rede, compressores e cifras.

A interface `io.Reader` tem um método chamado `Read`.

```go
func (T) Read(b []byte) (n int, err error)
```

<!-- fala: Read recebe um slice de bytes e devolve a quantidade de bytes lidos, um inteiro chamado ene, e um valor de erro. -->

O método `Read` preenche o slice de bytes fornecido com dados e devolve a quantidade de bytes preenchidos e um valor de erro. Quando o fluxo chega ao fim, sinaliza essa condição com o erro `io.EOF`.

O programa de exemplo cria um [`strings.Reader`](https://go.dev/pkg/strings/#Reader) e consome sua saída em blocos de até 8 bytes.

```go
package main

import (
	"fmt"
	"io"
	"strings"
)

func main() {
	r := strings.NewReader("Hello, Reader!")

	b := make([]byte, 8)
	for {
		n, err := r.Read(b)
		fmt.Printf("n = %v err = %v b = %v\n", n, err, b)
		fmt.Printf("b[:n] = %q\n", b[:n])
		if err == io.EOF {
			break
		}
	}
}
```

<!-- fala: O leitor recebe a saudação Hello, Reader, com um ponto de exclamação no fim. O programa cria um buffer de oito bytes. A primeira leitura obtém oito bytes e a segunda obtém seis. O laço mostra o buffer inteiro e depois só os primeiros ene bytes, que são os dados novos. Na última leitura, a quantidade cai para zero e o sinal de fim de arquivo encerra o laço. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
