Um pacote agrupa arquivos compilados em conjunto. Um módulo reúne os pacotes que serão distribuídos e versionados juntos. Retome o projeto de saudações e imagine que outra aplicação já dependa dele.

## Organize a API pública

Escolha um caminho de módulo que corresponda ao repositório em que ele poderá ser encontrado. Um nome local de exercício serve para praticar. Para publicar uma biblioteca, escolha um caminho estável e sob seu controle.

Uma função exportada costuma merecer uma frase que explique o contrato, os erros e os casos especiais. Salve a função abaixo em um novo módulo local, no arquivo `sessao.go`.

```go
// Package sessao calcula durações de estudo em minutos.
package sessao

// Total soma os minutos não negativos.
// O segundo retorno indica se todas as durações eram válidas.
func Total(minutos []int) (int, bool) {
    total := 0
    maximo := int(^uint(0) >> 1)
    for _, n := range minutos {
        if n < 0 || n > maximo-total {
            return 0, false
        }
        total += n
    }
    return total, true
}
```

A condição `n > maximo-total` detecta uma soma que ultrapassaria o maior inteiro representável pelo tipo `int` da plataforma. O comentário deve indicar também essa possibilidade. Acrescente ao contrato que uma soma fora do intervalo é rejeitada.

## Transforme exemplos em testes

Salve o exemplo em `sessao_test.go` no mesmo diretório.

```go
package sessao

import "fmt"

func ExampleTotal() {
    fmt.Println(Total([]int{10, 15, 25}))
    fmt.Println(Total([]int{15, -1}))
    // Output:
    // 50 true
    // 0 false
}
```

O comando `go test` compara a saída real com as linhas depois de `Output:`. O exemplo também pode aparecer junto à documentação da função.

## Prepare uma versão

Em uma pasta nova sem `go.mod`, inicie o módulo com `go mod init exemplo.local/sessao`. Depois rode as verificações.

```bash
go fmt ./...
go mod tidy
go mod verify
go vet ./...
go test ./...
go doc . Total
```

Confira as diferenças de `go.mod` e `go.sum`. Se o módulo só usa a biblioteca padrão, um arquivo `go.sum` pode nem existir. O comando `go mod verify` verifica dependências já baixadas no cache. Ele não examina a lógica da aplicação.

Quando houver um workspace, teste também o módulo isoladamente. Em um shell compatível, use `GOWORK=off go test ./...`. Isso ajuda a identificar situações em que somente uma substituição local permite compilar.

## Entenda as versões

Uma versão como `v1.4.2` contém três números. A versão de correção resolve um problema compatível. A secundária pode adicionar recursos compatíveis. A principal sinaliza uma alteração incompatível. Em versões anteriores à 1.0, a API pode estar em evolução.

Depois da primeira versão estável, trocar `Total([]int) (int, bool)` por `Total([]int) (int, error)` quebra o contrato de quem usa o segundo retorno como booleano. Uma saída compatível seria criar uma nova função e manter a original. Se a quebra for necessária, as versões principais a partir de 2 normalmente exigem um caminho de módulo com sufixo, como `/v2`, e atualização dos imports. Para exceções e detalhes, veja a [referência de módulos](mod-versoes.md).

## O que publicar

Em um projeto real, revise licença e documentação, confirme que o histórico não contém segredos, teste a partir de um checkout limpo e escolha uma tag de versão para o commit revisado. Não substitua uma tag publicada para corrigir o conteúdo. Lance uma nova versão. O [fluxo de versões](https://go.dev/doc/modules/release-workflow) detalha o procedimento.

Para este exercício, todos os comandos são locais. Não há necessidade de criar um repositório remoto.

## Revisão final

Tente responder antes de consultar a solução.

1. Qual é o resultado de `Total(nil)`?
2. O que aconteceria se um consumidor dependesse de um `replace` local da biblioteca?
3. Um ajuste que corrige um erro sem mudar o contrato exige uma versão principal nova?

A resposta à primeira pergunta é `0, true`. Não há durações inválidas para rejeitar. Na segunda, o problema é que as diretivas `replace` de uma dependência não são herdadas pelo módulo consumidor. Ele precisaria conseguir resolver a versão declarada. Na terceira, uma correção compatível normalmente altera só o terceiro número.

Agora use as próximas seções como consulta. Comece por um problema concreto, confira a regra oficial e volte ao laboratório para escrever um teste que demonstre o comportamento.
