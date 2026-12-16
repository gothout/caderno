Uma biblioteca de relatórios recebe um valor como `any` e precisa montar um cabeçalho. Ela pode consultar os metadados de tipo durante a execução. Essa capacidade é conhecida como **reflection**. O objetivo deste exercício é ler campos públicos preservando as regras de visibilidade.

## Examine tipo e valor

```go
package main

import (
    "fmt"
    "reflect"
)

type Aula struct {
    Titulo string `json:"titulo"`
    Minutos int   `json:"minutos"`
    rascunho bool
}

func mostrar(dado any) {
    v := reflect.ValueOf(dado)
    if !v.IsValid() || v.Kind() != reflect.Struct { return }
    t := v.Type()
    for i := 0; i < t.NumField(); i++ {
        campo := t.Field(i)
        if !campo.IsExported() { continue }
        fmt.Println(campo.Tag.Get("json"), v.Field(i).Interface())
    }
}

func main() {
    mostrar(Aula{"Go", 25, true})
}
```

[reflect](https://pkg.go.dev/reflect@go1.27.4) separa o tipo, obtido por `Type`, do valor observado por `Value`. `Kind` informa a categoria geral, aqui uma struct. O campo `rascunho` é ignorado. As outras duas linhas mostram os nomes informados nas tags e seus valores.

Para alterar dados por reflection, o valor precisa permitir escrita. Experimente `p := reflect.ValueOf(&aula).Elem()` sobre uma variável local chamada `aula`. Antes de usar um método como `SetInt`, confira `CanSet` e o tipo. O artigo [The Laws of Reflection](https://go.dev/blog/laws-of-reflection) acompanha a relação entre interfaces e valores refletidos.

## Diferencie endereços e tempo de vida

[unsafe](https://pkg.go.dev/unsafe@go1.27.4) oferece `Sizeof`, `Alignof` e `Offsetof`, entre outras operações de baixo nível. Elas ajudam a compreender o layout de memória discutido na [referência da linguagem](spec-execucao.md). A aplicação comum deve preferir operações que preservem as garantias do sistema de tipos.

[structs](https://pkg.go.dev/structs@go1.27.4) inclui `HostLayout`. Colocar `_ structs.HostLayout` no começo de uma struct sinaliza uma disposição de campos compatível com as convenções do ambiente nativo. Isso pode ser relevante na comunicação com C. O marcador não converte automaticamente uma struct em um formato de arquivo portátil.

[weak](https://pkg.go.dev/weak@go1.27.4) permite que uma referência deixe de manter um objeto vivo por si só. `weak.Make` cria um ponteiro fraco e o método `Value` pode devolver `nil` quando o objeto deixar de estar disponível. Um cache que usa essa abordagem precisa saber reconstruir a entrada.

## Exercício resolvido

Passe `&Aula{Titulo: "Go"}` ao exemplo. A função não mostra campos porque um ponteiro tem `Kind` igual a `reflect.Pointer`. Para aceitar esse caso, verifique se o ponteiro é válido e não nulo e aplique `Elem` antes de testar se o valor resultante é uma struct.
