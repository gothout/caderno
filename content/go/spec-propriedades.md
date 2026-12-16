Duas variáveis podem mostrar o mesmo número e ainda exigir uma conversão antes da atribuição. A linguagem verifica a identidade do tipo, a compatibilidade da atribuição e, quando há constantes, a capacidade de representar o valor.

## Valores e referências

Atribuir um inteiro copia o número. Atribuir um array copia seus elementos. Atribuir uma struct copia seus campos. Se um campo for um ponteiro, a cópia contém outro ponteiro para o mesmo lugar. O mesmo raciocínio explica por que copiar um slice permite que duas variáveis vejam mudanças em um array compartilhado.

## Underlying type

O **underlying type** é o tipo subjacente encontrado ao seguir as definições até a estrutura que representa o valor. Observe a diferença entre um alias, que dá um segundo nome ao mesmo tipo, e uma definição, que cria outro tipo.

```go
type (
	A1 = string
	A2 = A1
)

type (
	B1 string
	B2 B1
	B3 []B1
	B4 B3
)

func f[P any](x P) { … }
```

`A1` e `A2` são nomes para `string`. Já `B1` e `B2` são tipos distintos com a mesma base `string`. O tipo subjacente de `B4` é `[]B1`. A regra não substitui automaticamente cada elemento interno por seu tipo subjacente.

## Como comparar tipos compostos

Arrays exigem o mesmo comprimento e tipo de elemento. Slices exigem elementos idênticos. Maps comparam os tipos da chave e do valor. Channels consideram a direção. Funções comparam tipos de entrada e saída e a condição de parâmetro variádico, sem exigir os mesmos nomes de parâmetros.

Em structs, examinam-se ordem, nomes, tipos, tags e incorporação dos campos. Campos não exportados de pacotes diferentes são distintos. Interfaces são idênticas quando definem o mesmo conjunto de tipos.

## Assignment e representability

**Assignment** é a atribuição de um valor a um destino. Em geral ela é possível quando os tipos coincidem, quando o valor implementa a interface de destino ou quando as regras permitem compatibilidade entre tipos com a mesma base. Se ambos forem tipos definidos diferentes, uma conversão explícita costuma ser necessária.

**Representability** é a possibilidade de representar a constante no destino. `255` cabe em `uint8`. `256` e `-1` ficam fora do intervalo. Em ponto flutuante, admite-se o arredondamento permitido desde que não haja estouro.

## Method set

O **method set** é o conjunto de métodos disponíveis para um tipo. Em um tipo definido comum `T` entram os métodos declarados para o receptor `T`. Para `*T` entram também os métodos do receptor `*T`. Isso decide se o tipo satisfaz uma interface.

## Exercício

`type Paginas int` e `type Minutos int` podem ser atribuídos diretamente um ao outro? Não. O compilador aceita uma conversão explícita como `Minutos(p)`, mas só o programa sabe se existe uma regra válida para converter páginas em tempo.
