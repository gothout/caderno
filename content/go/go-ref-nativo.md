Uma biblioteca de processamento já existe em C. O restante do programa é escrito em Go. A ferramenta **cgo** permite declarar a parte em C e chamar suas funções a partir do código Go. Essa escolha muda os requisitos de compilação e as regras de memória do projeto.

## Uma chamada local com dois inteiros

Confira `go env CGO_ENABLED CC`. O primeiro valor precisa ser um e o segundo indica o compilador C. Em um ambiente com esse suporte, salve `main.go` e execute `go run main.go`. O comentário imediatamente anterior a `import "C"` contém o código C usado na compilação.

```go
package main

/*
static int somar(int a, int b) {
    return a + b;
}
*/
import "C"

import "fmt"

func main() {
    a, b := 12, 18
    n := C.somar(C.int(a), C.int(b))
    fmt.Println(int(n))
}
```

A saída é 30. O nome especial `C` apresenta ao Go as declarações conhecidas pelo compilador C. `C.int` e `int` podem ter larguras diferentes. O exemplo usa valores pequenos e converte os argumentos e o retorno de forma explícita.

Quando uma função C precisa guardar temporariamente uma referência a um valor Go, [runtime/cgo](https://pkg.go.dev/runtime/cgo@go1.27.4) oferece `NewHandle`. O identificador numérico pode atravessar a fronteira e voltar ao Go, onde `Value` recupera o dado e `Delete` libera o registro quando o uso acabar. Consulte as [regras oficiais de cgo](https://pkg.go.dev/cmd/cgo@go1.27.4) antes de compartilhar ponteiros. A duração de vida da memória e o responsável por liberá-la precisam estar definidos em cada lado.

## Interfaces de plataforma

[syscall](https://pkg.go.dev/syscall@go1.27.4) expõe operações de baixo nível específicas do sistema. Muitas operações de arquivo e rede já têm uma interface portátil em `os` ou `net`. Para uma integração nova que depende do sistema, confira também os packages do módulo externo [golang.org/x/sys](https://pkg.go.dev/golang.org/x/sys).

[plugin](https://pkg.go.dev/plugin@go1.27.4) oferece `Open` e `Lookup` para carregar um plugin Go em ambientes compatíveis. O código carregado é executado no próprio processo. Use apenas artefatos confiáveis e verifique as restrições de plataforma e a correspondência de toolchain e dependências entre a aplicação e o plugin.

## E no navegador?

[syscall/js](https://pkg.go.dev/syscall/js@go1.27.4) permite interoperar com JavaScript quando o destino é `GOOS=js` e `GOARCH=wasm`. `js.Global` recupera o objeto global e `js.FuncOf` adapta uma função Go a um callback JavaScript. Libere o callback com `Release` quando ele não puder mais ser invocado. Esse package é específico de WebAssembly e tem condições de compatibilidade próprias.

## Exercício resolvido

Como manter o projeto compilável sem C? Separe uma função Go com o contrato desejado e forneça implementações em arquivos diferentes. Use `//go:build cgo` no arquivo que importa `C` e `//go:build !cgo` na versão puramente Go. Em cada arquivo, deixe uma linha em branco antes de `package`. Teste os dois modos com os mesmos exemplos de entrada.
