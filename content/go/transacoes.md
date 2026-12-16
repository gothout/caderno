Uma aplicação precisa registrar o tempo de estudo de uma pessoa e atualizar o total da trilha. E se uma das duas gravações falhar? Uma transação permite efetivar as duas operações em conjunto ou desfazê-las.

## Conexão e concorrência

O tipo `*sql.DB` é um gerenciador de conexões compartilhado. Em geral, abra uma instância por configuração de banco ao iniciar o serviço. O método `sql.Open` pode apenas validar os argumentos. Use `PingContext` para confirmar que o banco responde. Feche a instância quando o serviço for encerrado.

O exemplo abaixo é uma função para completar o projeto do tutorial de banco. Ela recebe um `*sql.DB` já configurado. Importe `context`, `database/sql` e `time`.

```go
func conferir(ctx context.Context, db *sql.DB) error {
    ctx, cancelar := context.WithTimeout(ctx, 2*time.Second)
    defer cancelar()
    return db.PingContext(ctx)
}
```

O prazo restringe a espera. O cancelamento libera recursos mesmo se o banco responder em poucos milissegundos. Um driver sem suporte ao cancelamento pode manter a operação em andamento até que ela termine.

## Escolha a operação correta

- Use `QueryRowContext` para ler uma linha e chame `Scan` para buscar o resultado e receber um eventual erro.
- Use `QueryContext` para várias linhas. Confira o erro inicial antes de registrar `defer rows.Close()`. A cada `rows.Next()`, faça `rows.Scan`. Ao final, consulte `rows.Err()`.
- Use `ExecContext` para uma mudança sem linhas de resposta. O resultado pode informar a quantidade de linhas afetadas, conforme o driver.
- Para um comando repetido, `PrepareContext` pode criar um `*sql.Stmt` reutilizável. Feche o comando quando não precisar mais dele. Parâmetros já podem ser usados diretamente nos métodos anteriores.

Um erro `sql.ErrNoRows` indica ausência de resultado no `Scan` de `QueryRowContext`. Uma coluna anulável pode exigir `sql.NullString`, `sql.NullTime` ou `sql.Null[T]`. A propriedade `Valid` distingue ausência de informação do valor zero do tipo.

## Prepare dados descartáveis

Pratique apenas em um banco de testes vazio. O exemplo usa a sintaxe de parâmetros `?` do driver MySQL e tabelas com suporte a transações.

```sql
CREATE TABLE trilhas (
    id INT PRIMARY KEY,
    minutos INT NOT NULL
) ENGINE=InnoDB;

CREATE TABLE sessoes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    trilha_id INT NOT NULL,
    minutos INT NOT NULL,
    FOREIGN KEY (trilha_id) REFERENCES trilhas(id)
) ENGINE=InnoDB;

INSERT INTO trilhas (id, minutos) VALUES (1, 0);
```

## Uma unidade de trabalho

Importe também `errors` e `fmt`. O prazo parte do contexto do chamador. Em um handler HTTP, passe `r.Context()`.

```go
func registrar(ctx context.Context, db *sql.DB, id, minutos int) error {
    if minutos < 1 || minutos > 1440 {
        return errors.New("duração inválida")
    }
    ctx, cancelar := context.WithTimeout(ctx, 3*time.Second)
    defer cancelar()

    tx, err := db.BeginTx(ctx, nil)
    if err != nil {
        return fmt.Errorf("iniciar sessão: %w", err)
    }
    defer tx.Rollback()

    resultado, err := tx.ExecContext(ctx,
        "UPDATE trilhas SET minutos = minutos + ? WHERE id = ?",
        minutos, id,
    )
    if err != nil {
        return fmt.Errorf("atualizar total: %w", err)
    }
    n, err := resultado.RowsAffected()
    if err != nil {
        return fmt.Errorf("contar alterações: %w", err)
    }
    if n != 1 {
        return errors.New("trilha não encontrada")
    }

    _, err = tx.ExecContext(ctx,
        "INSERT INTO sessoes (trilha_id, minutos) VALUES (?, ?)",
        id, minutos,
    )
    if err != nil {
        return fmt.Errorf("registrar sessão: %w", err)
    }
    if err := tx.Commit(); err != nil {
        return fmt.Errorf("confirmar sessão: %w", err)
    }
    return nil
}
```

O `defer tx.Rollback()` cobre as saídas antecipadas. Depois de um `Commit` bem-sucedido, a transação terminou e o rollback não altera os dados. Caso o próprio `Commit` falhe, descarte o resultado e investigue o estado antes de repetir uma operação que possa cobrar ou contabilizar duas vezes.

O incremento ocorre na expressão SQL. Cada valor vai como parâmetro separado, sem construir SQL por concatenação. Para PostgreSQL, use os marcadores `$1` e `$2` aceitos pelo driver e adapte a criação das tabelas.

## Exercício e verificação

Registre 20 minutos para a trilha 1 e confira as duas tabelas. Depois tente uma trilha inexistente. O resultado esperado é uma mensagem de erro para a segunda tentativa e uma única sessão de 20 minutos persistida.

```sql
SELECT t.id, t.minutos AS total,
       COALESCE(SUM(s.minutos), 0) AS soma
FROM trilhas AS t
LEFT JOIN sessoes AS s ON s.trilha_id = t.id
GROUP BY t.id, t.minutos;
```

Para verificar que a reversão funciona, acrescente temporariamente `return errors.New("falha simulada")` depois da atualização e antes da inserção. Rode a consulta novamente. Os valores devem permanecer iguais. Remova a alteração de teste.

## Quando o banco demora

Consulte `db.Stats()` para observar conexões em uso, ociosas e a espera acumulada. `SetMaxOpenConns` limita o total. `SetMaxIdleConns` limita as conexões guardadas para reutilização. `SetConnMaxIdleTime` controla a ociosidade e `SetConnMaxLifetime` limita a idade de uma conexão.

Se a transação ocupar a única conexão disponível e o código tentar chamar `db.ExecContext` em vez de `tx.ExecContext`, o próprio programa pode ficar aguardando outra conexão. A escolha do receptor faz parte da correção, além de afetar o desempenho.

Consulte também os guias de [transações](https://go.dev/doc/database/execute-transactions), [cancelamento](https://go.dev/doc/database/cancel-operations), [parâmetros SQL](https://go.dev/doc/database/sql-injection) e [gerenciamento de conexões](https://go.dev/doc/database/manage-connections).
