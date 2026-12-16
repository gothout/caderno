Um exemplo da documentação funciona no Playground e falha no projeto. Antes de mudar o código, confira a versão do compilador e a versão de linguagem exigida pelo módulo.

## Duas versões a conferir

```bash
go version
go env GOMOD
go list -m -f '{{.GoVersion}}'
```

O primeiro comando identifica a ferramenta em uso. O segundo mostra qual `go.mod` governa a pasta. O último consulta a versão declarada no módulo. Uma ferramenta nova pode aplicar regras de uma versão anterior ao compilar um módulo antigo.

## Mudanças importantes da linguagem

| Versão | O que procurar no código |
| --- | --- |
| 1.9 | Alias de tipos com `type Nome = Outro`. |
| 1.13 | Prefixos binários e octais, números hexadecimais de ponto flutuante, sublinhados entre dígitos e deslocamentos com contagem inteira com sinal. |
| 1.14 | Métodos coincidentes em interfaces incorporadas são aceitos quando suas assinaturas são idênticas. |
| 1.17 | Conversão de slice para pointer de array e funções `unsafe.Add` e `unsafe.Slice`. |
| 1.18 | Generics, restrições, `any`, `comparable` e o operador `~` nos termos de tipo. |
| 1.20 | Conversão de slice para array, novas operações de `unsafe` e ajustes nas regras de `comparable`. |
| 1.21 | `min`, `max`, `clear` e inferência ampliada de tipos. |
| 1.22 | Variáveis próprias por iteração quando declaradas pelo laço e `range` sobre inteiros. |
| 1.23 | Funções iteradoras em `range`. |
| 1.24 | Alias com parâmetros de tipo. |
| 1.26 | `new` também aceita uma expressão para inicializar a variável. |
| 1.27 | Métodos com parâmetros de tipo próprios, inferência de funções em contextos de atribuição e campos promovidos em literais de struct. |

Consulte as [notas de versão](https://go.dev/doc/devel/release) para mudanças de biblioteca e ferramentas. A compatibilidade de Go 1 busca manter programas antigos em versões novas, com [exceções documentadas](https://go.dev/doc/go1compat).

## Regras de unification

A especificação encerra com detalhes de **unification**, a comparação usada para inferir argumentos de tipo. Em uma correspondência exata, os componentes precisam se ajustar de modo a produzir tipos idênticos. Em uma correspondência flexível, certas diferenças entre tipos nomeados e suas bases podem ser aceitas conforme o contexto.

Para avaliar uma atribuição, a comparação externa pode ser flexível, enquanto os elementos internos precisam combinar exatamente. Dois arrays precisam concordar também no comprimento. Canais precisam respeitar as regras de direção. Interfaces exigem compatibilidade de métodos e assinaturas. Ao encontrar um parâmetro ainda sem solução, o compilador registra uma associação e a reutiliza nas outras ocorrências. Uma associação incompatível impede a inferência.

## Revise com um exemplo

```go
type Idade int
var idades []Idade
var numeros []int
```

A atribuição `numeros = idades` é válida? Não. Embora `Idade` tenha `int` como tipo subjacente, os elementos não têm identidade de tipo. Crie um slice de destino e converta item por item.

```go
numeros = make([]int, len(idades))
for i, idade := range idades {
    numeros[i] = int(idade)
}
```

Você pode usar o mesmo raciocínio ao investigar uma mensagem de erro em generics. Comece pela estrutura externa e depois confira cada tipo interno.
