Uma consulta mostra o título e a avaliação de cada álbum. Algumas avaliações ainda não foram preenchidas. Uma avaliação zero tem significado próprio e não deve se confundir com uma célula sem informação. Vamos avançar a partir do [catálogo MySQL](database-access.md).

## Prepare uma consulta reutilizável

No banco descartável daquela aula, acrescente uma coluna opcional com `ALTER TABLE album ADD COLUMN nota INT NULL`, apenas uma vez. Ao manter as consultas anteriores, troque `SELECT *` por uma lista explícita das quatro colunas antigas para que os argumentos de `Scan` continuem corretos.

O exemplo abaixo é uma função a incluir no projeto. Receba o `*sql.DB` que você já abriu. Ajuste os imports do arquivo existente ou use um arquivo separado no mesmo package.

```go
package main

import (
    "context"
    "database/sql"
    "errors"
    "fmt"
)

func avaliar(ctx context.Context, db *sql.DB, ids []int64) error {
    stmt, err := db.PrepareContext(ctx,
        "SELECT title, nota FROM album WHERE id = ?")
    if err != nil { return err }
    defer stmt.Close()

    for _, id := range ids {
        var titulo string
        var nota sql.Null[int64]
        err := stmt.QueryRowContext(ctx, id).Scan(&titulo, &nota)
        if errors.Is(err, sql.ErrNoRows) {
            fmt.Println(id, "álbum ausente")
            continue
        }
        if err != nil { return err }
        if nota.Valid {
            fmt.Println(titulo, nota.V)
        } else {
            fmt.Println(titulo, "sem avaliação")
        }
    }
    return nil
}
```

O [prepared statement](https://go.dev/doc/database/prepared-statements) representa uma consulta que pode ser usada mais de uma vez. A preparação pode ajudar quando a operação se repete. Para uma busca em grande volume, avalie também uma consulta única que devolva o conjunto desejado.

## Siga a operação até o driver

[database/sql](https://pkg.go.dev/database/sql@go1.27.4) gerencia o conjunto de conexões. O guia de [abertura](https://go.dev/doc/database/open-handle) explica `Open` e `PingContext`. [database/sql/driver](https://pkg.go.dev/database/sql/driver@go1.27.4) define contratos implementados pelos drivers. Por exemplo, `Connector` cria conexões para `sql.OpenDB`, e `NamedValue` representa um argumento recebido pelo driver.

Para [consultar várias linhas](https://go.dev/doc/database/querying), use `QueryContext`, feche `Rows`, percorra `Next` e examine `Err` ao final. Para [gravar uma avaliação](https://go.dev/doc/database/change-data), use um comando parametrizado como `db.ExecContext(ctx, "UPDATE album SET nota = ? WHERE id = ?", nota, id)`. Confira o erro e, quando necessário, o resultado de `RowsAffected`. A sintaxe dos parâmetros depende do driver.

## Exercício resolvido

Como testar as três situações? Crie um contexto com prazo, selecione dois IDs existentes e um ausente. Deixe a primeira avaliação nula e grave zero na segunda. Ao chamar `avaliar` com esses IDs, espere uma mensagem de avaliação pendente, o número zero e uma mensagem de álbum ausente. O campo `Valid` resolve a diferença entre os dois primeiros. A ausência da própria linha é informada por `sql.ErrNoRows`. Para cancelar consultas ou efetivar várias gravações juntas, consulte [transações e pool de conexões](transacoes.md).
