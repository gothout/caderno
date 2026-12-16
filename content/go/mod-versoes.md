Você importou um pacote que resolve um problema de datas. Ao instalar, apareceu no terminal um nome menor que o caminho do import. Qual dos dois precisa de versão?

## Package e module

Um **package** é o conjunto de arquivos Go que o compilador trata como uma unidade. Um **module** reúne um ou mais pacotes distribuídos e versionados em conjunto. A raiz de um módulo é a pasta que contém seu `go.mod`.

```text
biblioteca/
    go.mod
    livro.go
    calendario/
        data.go
```

Se o módulo declarar `module example.com/biblioteca`, o pacote na segunda pasta terá o caminho `example.com/biblioteca/calendario`. Os dois pacotes usam a versão do módulo. Uma subpasta com seu próprio `go.mod` marca o início de outro módulo.

## Como interpretar uma versão

Em **Semantic Versioning**, o formato `v1.4.2` fornece três posições. A primeira é a versão principal, ou **major**. A segunda é a **minor**, normalmente associada a funcionalidades compatíveis. A terceira é o **patch**, usado para correções compatíveis.

Um sufixo como `-beta.1` identifica uma versão preliminar, anterior à versão final de mesmo número. Antes da primeira versão estável, na série `v0`, mudanças incompatíveis são mais comuns. Leia o histórico antes de atualizar.

A partir de `v2`, o caminho de um módulo normalmente inclui a versão principal. Isso permite importar `example.com/biblioteca` e `example.com/biblioteca/v2` no mesmo programa. Há exceções históricas como `gopkg.in` e versões marcadas com `+incompatible`.

## Quando o repositório não tem tag

A **pseudo-version** representa uma revisão ainda sem uma versão publicada apropriada. Um exemplo do manual é `v0.0.0-20191109021931-daa7c04131f5`. O prefixo situa a revisão na sequência de versões. O número central registra a data e hora em UTC. O final identifica a revisão.

Deixe o comando `go` calcular o valor a partir da branch ou do commit. Estes caminhos do manual são ilustrativos.

```text
go get example.com/mod@master
go list -m -json example.com/mod@abcd1234
```

## Como um import encontra o código

O comando procura os módulos da compilação cujos caminhos sejam prefixos do import e verifica quais contêm aquele pacote. Se um único módulo o fornece, a origem está definida. Se mais de um o fornece, há ambiguidade. Se faltar, um comando de atualização pode localizar e acrescentar a dependência.

## Exercício

Qual versão escolher para corrigir um erro em `v1.4.2` sem mudar a API? Em geral, `v1.4.3`. Se a função pública mudar de assinatura de forma incompatível, planeje uma nova versão principal e verifique os imports afetados.
