A aplicação precisa de duas bibliotecas. Uma exige a versão 1.3 de um módulo auxiliar. A outra exige 1.4. Há ainda uma versão 1.8 disponível. Qual delas entra na compilação?

## Minimal Version Selection

O algoritmo **Minimal Version Selection**, ou MVS, escolhe para cada caminho de módulo a maior versão mínima exigida pelo conjunto de dependências alcançadas. No exemplo, essa versão é 1.4. A existência da versão 1.8 sozinha não provoca uma atualização.

A referência usa quatro módulos. Leia cada linha como uma exigência mínima.

```text
Aplicação ── A 1.2 ── C 1.3 ── D 1.2
          └─ B 1.2 ── C 1.4 ── D 1.2
```

A **build list** é o conjunto final de versões usadas para compilar. Aqui entram A 1.2, B 1.2, C 1.4 e D 1.2. Você pode conferir o [diagrama original](https://go.dev/doc/mvs/buildlist.svg).

## Mudanças no grafo

O **dependency graph** reúne as versões e as relações de exigência entre elas. Uma substituição pode mudar mais que o código de uma dependência. Se a versão de C for substituída por outro conteúdo cujo `go.mod` exija D 1.3, a versão de D também sobe.

Uma exclusão elimina determinada opção da seleção. Um **upgrade** pede uma versão mais nova e pode aumentar requisitos indiretos. Um **downgrade** pede uma versão menor e pode obrigar outras bibliotecas a recuar para continuarem compatíveis. Revise também as linhas que você não editou diretamente.

## Graph pruning e lazy loading

A partir de módulos organizados segundo as regras do Go 1.17, o arquivo principal mantém mais requisitos explícitos. Isso permite **graph pruning**, que evita percorrer partes desnecessárias do grafo, e **lazy loading**, que adia o carregamento de informações até que sejam necessárias.

As regras variam com a versão declarada em cada módulo. Ainda pode ser necessário ler o grafo mais amplo, principalmente quando há dependências antigas.

## Investigue no terminal

```bash
go list -m all
go mod graph
go mod why -m golang.org/x/text
```

O primeiro comando mostra as versões escolhidas. O segundo lista relações entre módulos. O último procura uma cadeia de imports que explique a necessidade do módulo indicado. Troque o caminho por uma dependência do seu projeto.

## Exercício

Se A passar a exigir C 1.6 e B continuar exigindo C 1.4, qual versão de C será usada? A resposta é 1.6, supondo que nenhum outro requisito seja maior e não haja substituições ou exclusões.
