O frontend exibe uma lista vazia quando o servidor envia `[]` e mostra um botão de configuração quando recebe `null`. Os dois valores pareciam equivalentes até uma troca de package mudar a tela de um grupo de usuários. Vamos reproduzir o caso com Oliver e Remi, os animais do guia de migração do Go.

## Compare os dois comportamentos

O package `encoding/json` continua disponível. O Go 1.27 inclui também `encoding/json/v2`. Use uma versão compatível e execute o programa abaixo.

```go
package main

import (
    v1 "encoding/json"
    v2 "encoding/json/v2"
    "fmt"
    "log"
)

type Pet struct {
    Name string
    Nicknames []string
}

func main() {
    pets := []Pet{
        {Name: "Oliver", Nicknames: []string{"Ollie", "Olliepop"}},
        {Name: "Remi"},
    }
    antigo, err := v1.Marshal(pets)
    if err != nil { log.Fatal(err) }
    novo, err := v2.Marshal(pets)
    if err != nil { log.Fatal(err) }
    compativel, err := v2.Marshal(pets, v1.DefaultOptionsV1())
    if err != nil { log.Fatal(err) }
    fmt.Println(string(antigo))
    fmt.Println(string(novo))
    fmt.Println(string(compativel))
}
```

Os apelidos de Oliver formam uma lista com dois valores em todas as linhas. Já o slice de Remi é `nil`. A primeira e a terceira linhas mostram `null`. A segunda mostra `[]`. A diferença pode importar para um contrato HTTP mesmo quando o programa compila sem aviso.

## Escolha quais regras preservar

Se apenas a regra de listas nulas for relevante, experimente `v2.Marshal(pets, v2.FormatNilSliceAsNull(true))`. Para maps nulos há uma opção própria. Ao combinar opções, as que aparecem depois prevalecem sobre as anteriores para o mesmo comportamento.

A revisão precisa incluir a leitura. A versão dois rejeita nomes repetidos no mesmo objeto e texto UTF-8 inválido por padrão. Ela também diferencia maiúsculas de minúsculas na correspondência dos nomes. Prepare dados de teste com campos ausentes, vazios, nulos e repetidos. Verifique tanto o valor resultante quanto o erro retornado.

## Três maneiras de migrar

Em um programa pequeno, altere os imports e execute os testes de contrato. Quando vários consumidores dependem do formato, comece com `DefaultOptionsV1` e habilite uma regra nova por vez. Para serviços maiores, o guia apresenta a biblioteca externa [jsonsplit](https://pkg.go.dev/github.com/go-json-experiment/jsonsplit), capaz de comparar os resultados das duas implementações e preservar uma delas como resposta.

Gerar duas saídas aumenta o custo de processamento. Avalie a comparação com dados de teste ou uma amostra controlada e evite registrar o conteúdo sensível das respostas. Quando concluir a transição, retire a comparação temporária.

## Exercício resolvido

Como expressar que Remi já foi cadastrado e tem zero apelidos? Preencha explicitamente `Nicknames: []string{}`. Nesse caso, ambas as versões produzem uma lista vazia. Essa escolha registra o significado diretamente nos dados da aplicação.
