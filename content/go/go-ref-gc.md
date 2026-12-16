Um serviço lê uma sequência de mensagens, cria estruturas temporárias e mantém apenas um resumo. Depois de algumas horas, o uso de memória sobe e desce. Para entender esse gráfico, precisamos distinguir o ritmo de criação de objetos da quantidade de dados que ainda precisa ficar acessível.

## Objetos vivos e referências

O **heap** é uma área de memória usada pelo runtime para armazenar objetos. Outras variáveis podem viver na **stack**, a região ligada às chamadas de uma goroutine. O compilador analisa onde um valor pode permanecer válido. Essa análise é conhecida como **escape analysis**.

O **garbage collector**, ou GC, identifica objetos que continuam acessíveis a partir de referências como variáveis globais e stacks. Essas origens são as **roots**. O coletor percorre os objetos alcançáveis, marca os vivos e permite reutilizar o espaço dos demais. Uma parte importante do trabalho ocorre em paralelo à aplicação, consumindo também CPU.

Considere um arquivo de oito megabytes cujo cabeçalho útil tem apenas trinta e dois bytes.

```go
func cabecalho(data []byte) []byte {
    if len(data) < 32 {
        return nil
    }
    return data[:32]
}
```

Enquanto o resultado estiver guardado, ele pode manter o array inteiro acessível. Se o programa salvar milhares desses cabeçalhos por muito tempo, experimente `return bytes.Clone(data[:32])` com o import `bytes`. Você passa a copiar poucos bytes e permite descartar o restante quando não houver outras referências.

## Calcule uma meta aproximada

`GOGC` influencia quanto o heap pode crescer entre ciclos. O modelo simplificado do guia soma ao heap vivo uma parcela calculada sobre heap vivo e roots. Suponha 40 MiB vivos e 10 MiB de roots. Com `GOGC=100`, a parcela vale 50 MiB e a meta aproximada é 90 MiB. Com `GOGC=50`, a parcela cai para 25 MiB e a meta vai para 65 MiB.

Coletas mais frequentes podem reduzir o espaço necessário e aumentar o tempo gasto pelo GC. O tamanho efetivo varia com a implementação, as alocações e o momento em que as medições acontecem.

## Observe antes de ajustar

Em um executável de estudos chamado `relatorio`, o Bash permite alterar as opções para uma única execução.

```bash
GODEBUG=gctrace=1 GOGC=100 ./relatorio
GODEBUG=gctrace=1 GOGC=50 ./relatorio
```

Compare a mesma entrada. Conte os ciclos e confira a memória viva após a coleta. A opção `GOMEMLIMIT` estabelece uma meta flexível para memória gerenciada pelo runtime e considera mais do que os objetos vivos. Reserve espaço para o que ocorre fora dela, como bibliotecas em C. Uma meta menor que o conjunto de dados indispensável pode provocar coletas contínuas com pouco ganho.

## Exercício resolvido

O profile mostra 2 GiB alocados durante a execução, mas só 30 MiB ainda em uso. Há necessariamente um vazamento? Não. Os mesmos espaços podem ter sido reciclados várias vezes. Observe a evolução da memória viva sob cargas equivalentes e investigue referências persistentes, como caches sem limite e slices pequenos que conservam arrays grandes.
