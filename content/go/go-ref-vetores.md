O código que você escreve descreve o cálculo. O compilador escolhe uma sequência de instruções compatível com o processador de destino. Para explorar essa etapa, use uma operação curta sem bibliotecas externas e observe a saída do compilador sobre o seu próprio arquivo.

## Comece com um cálculo conhecido

Salve o arquivo a seguir em `escala.go` dentro de uma pasta de estudos.

```go
package escala

func Dobro(n int) int {
    return n * 2
}

func Ampliar(dados []float32) {
    for i := range dados {
        dados[i] *= 2
    }
}
```

```bash
go env GOARCH
go tool compile -S -o escala.o escala.go
```

A opção `-S` apresenta a representação utilizada pelo compilador para as instruções. Procure a entrada `TEXT` associada a `Dobro`. O resultado depende da arquitetura e das otimizações. Uma multiplicação por dois pode aparecer como soma, deslocamento ou outra operação equivalente.

O [guia do assembler](https://go.dev/doc/asm) explica a sintaxe própria das ferramentas Go. Em muitos exemplos, o destino fica à direita. `TEXT` introduz uma função, `DATA` descreve dados e `GLOBL` declara um símbolo global. Alguns nomes de registradores no código do assembler representam conceitos usados pelo próprio conjunto de ferramentas.

## Vários elementos por operação

**SIMD** significa executar uma instrução sobre vários dados. Na função `Ampliar`, cada elemento pode ser multiplicado independentemente. Uma implementação vetorial pode trabalhar com vários elementos por vez e precisa tratar o trecho final quando o comprimento não for múltiplo da largura usada.

No Go 1.27, [simd](https://pkg.go.dev/simd@go1.27.4) é experimental. `VectorBitSize` informa a largura de vetor e `Emulated` indica se há emulação. Tipos como `Float32s` representam conjuntos de elementos. [simd/archsimd](https://pkg.go.dev/simd/archsimd@go1.27.4) oferece operações específicas de arquitetura, com tipos de largura definida. Consulte as [notas da versão](https://go.dev/doc/go1.27#simd) para saber onde o suporte está disponível.

Esses packages precisam do experimento `GOEXPERIMENT=simd` durante o build. Para consultar a API sem alterar a configuração permanente, no Bash execute `GOEXPERIMENT=simd go doc simd.VectorBitSize` com uma toolchain compatível.

## Exercício resolvido

Uma versão vetorial passou no teste com oito elementos. Que outros tamanhos usar? Inclua uma lista vazia, um único item e comprimentos imediatamente abaixo e acima da largura escolhida. Compare cada elemento com o resultado da versão simples. Depois faça benchmarks com dados do tamanho real. A aparência da sequência de instruções por si só não comprova que o programa ficou mais rápido.
