Uma aplicação tem cinquenta funções. Em uma execução típica, duas delas concentram boa parte do trabalho. Como informar isso ao compilador? Com **profile-guided optimization**, ou PGO, o compilador usa dados de execução para orientar decisões como incorporar o corpo de uma função ao local da chamada, técnica conhecida como **inlining**.

## Prepare uma comparação justa

Comece com o package da [aula de diagnóstico](go-ref-diagnostico.md). O objetivo aqui é aprender o ciclo de medição. Um benchmark pequeno talvez não tenha nenhuma oportunidade relevante de otimização.

```bash
go test -pgo=off -run '^$' -bench Contar -benchtime=3s -cpuprofile=treino.pprof .
go tool pprof -top treino.pprof
go test -pgo=off -run '^$' -bench Contar -benchmem -count=5 .
go test -pgo=treino.pprof -run '^$' -bench Contar -benchmem -count=5 .
```

O primeiro comando coleta um profile de CPU. Os últimos comparam a mesma carga e a mesma versão do código, variando o uso de PGO. `ns/op` mede tempo por operação. `B/op` e `allocs/op` permitem acompanhar mudanças nas alocações. Analise o conjunto das execuções. Uma única medição rápida pode acontecer por variação da carga da máquina.

## Passe do teste ao aplicativo

Em um comando real, obtenha um profile que represente a forma como as pessoas usam o aplicativo. Um sistema que importa dados pela manhã e atende consultas à tarde pode ter dois padrões bem diferentes. O profile de um teste isolado pode favorecer só o caminho mais frequente nesse teste.

```bash
go build -pgo=off -o base .
go build -pgo=representativo.pprof -o otimizado .
go version -m otimizado
```

Esses comandos pressupõem um package `main` e o arquivo de CPU correspondente ao aplicativo. No modo automático, o Go procura `default.pgo` na pasta do package principal. A otimização também pode atingir dependências. Antes de distribuir qualquer profile, confira se há identificadores, nomes de funções ou caminhos que você não quer divulgar.

## Perfis diferentes e código em evolução

`go tool pprof -proto pedido-a.pprof pedido-b.pprof > conjunto.pprof` pode juntar amostras de duas execuções comparáveis. Uma gravação longa costuma ter mais amostras e, por isso, maior peso. Decida se essa proporção representa a carga desejada. Refactors que mudam as funções e os pontos de chamada podem reduzir a utilidade de um profile antigo.

## Exercício resolvido

O novo binário atende consultas 4% mais rápido, mas a importação ficou 15% mais lenta. Vale trocar? Ainda faltam o volume de cada operação e o limite de espera aceitável para cada público. Repita medições de ambos os caminhos com uma carga representativa. Compare também o tempo de build e o tamanho do executável. O compilador usa evidências históricas e o resultado precisa ser confirmado no seu cenário.
