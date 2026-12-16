Quando o programa encontra um nome, como `total`, ele precisa descobrir a qual declaração aquele nome pertence. **Scope** é a região do código na qual a declaração está disponível.

## Blocos explícitos e implícitos

As chaves de uma função formam um bloco. Também existem blocos implícitos para o programa inteiro, cada pacote, cada arquivo e algumas instruções, como `if` e `for`. A busca por um nome começa no bloco mais próximo e continua para fora.

```go
total := 10
if acrescimo := 5; acrescimo > 0 {
    total := total + acrescimo
    fmt.Println(total)
}
fmt.Println(total)
```

A primeira impressão vale 15. A última vale 10. Na linha da declaração interna, o lado direito ainda usa o `total` anterior. Em seguida passa a existir outro `total` que oculta o primeiro. Esse efeito se chama **shadowing**. Trocar `:=` por `=` altera o valor externo.

## Identificadores especiais

Nomes declarados no nível do pacote podem ser usados nos arquivos do mesmo pacote. Um nome importado pertence ao arquivo que fez o import. Um nome iniciado por letra maiúscula pode ser exportado quando identifica uma declaração de pacote, um campo ou um método. Uma variável local com maiúscula continua local.

O **blank identifier** é `_`, usado para descartar um resultado. Um **label** é um rótulo de controle associado a uma instrução. Seu alcance fica na função em que foi definido e não inclui funções literais aninhadas.

O bloco mais externo contém nomes predefinidos como `int`, `true`, `append` e `nil`. É possível ocultá-los com declarações locais. Evite chamar uma variável de `len` se a função também precisa medir uma lista.

## Constantes em sequência

`iota` representa a posição da declaração dentro de um grupo de constantes, começando por zero. Quando uma linha omite a expressão, a expressão anterior é reaproveitada com a posição atual.

```go
const (
	Sunday = iota
	Monday
	Tuesday
	Wednesday
	Thursday
	Friday
	Partyday
	numberOfDays  // this constant is not exported
)
```

`Sunday` vale zero, `Monday` vale um e `numberOfDays` vale sete. Essa última constante começa por minúscula, por isso só o próprio pacote pode usá-la.

## Alias e definição

```go
type Texto = string
type Titulo string
type Conjunto[T comparable] = map[T]bool
```

`Texto` é um alias. `Titulo` é um tipo definido e pode receber métodos no próprio pacote. O terceiro exemplo usa um alias genérico, admitido a partir do Go 1.24.

## Desafio

Como guardar o valor 15 depois do bloco inicial? Use `total = total + acrescimo` ou `total += acrescimo`. O nome `acrescimo` desaparece após o `if`, mas o resultado fica na variável criada antes dele.
