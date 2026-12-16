Para evitar o risco de injeção de SQL (*SQL injection*), passe os valores dos parâmetros da instrução SQL como argumentos das funções do pacote `sql`. Muitas funções desse pacote têm um parâmetro para a instrução SQL e outros para os valores que serão usados nos parâmetros da instrução. Outras recebem uma instrução já preparada e os parâmetros correspondentes.

No código a seguir, o símbolo `?` marca o lugar do parâmetro `id`. O valor de `id` é passado como argumento da função.

```go
// Correct format for executing an SQL statement with parameters.
rows, err := db.Query("SELECT * FROM user WHERE id = ?", id)
```

<!-- fala: A maneira correta é chamar Query com dois argumentos. O primeiro é o texto SQL que seleciona os dados de um usuário pelo ID e usa um ponto de interrogação onde entra o valor. O segundo é o próprio ID. O método devolve as linhas e um possível erro. -->

As funções do pacote `sql` que executam operações no banco criam instruções preparadas a partir dos argumentos fornecidos. Em tempo de execução, o pacote `sql` transforma a instrução SQL em uma instrução preparada e a envia junto com o parâmetro, mantendo os dois separados.

> **Observação.** Os marcadores de parâmetros variam conforme o sistema de gerenciamento de banco de dados e o driver usado. Por exemplo, o [driver pq](https://pkg.go.dev/github.com/lib/pq) para Postgres aceita marcadores no formato `$1` em vez de `?`.

Pode parecer uma boa ideia usar uma função do pacote `fmt` para montar a instrução SQL como uma string já com os valores dos parâmetros incluídos, como neste exemplo.

```go
// SECURITY RISK!
rows, err := db.Query(fmt.Sprintf("SELECT * FROM user WHERE id = %s", id))
```

<!-- fala: Atenção, este é o exemplo inseguro. O código chama Sprintf para colocar o ID diretamente no texto da consulta, na posição marcada por porcentagem e a letra s. Depois passa a string inteira a Query. Assim se perde a separação entre comando e dados. -->

**Isso é inseguro!** Nesse caso, o Go monta a instrução SQL inteira, substituindo o marcador de formatação `%s` pelo valor do parâmetro antes de enviar o texto completo ao banco. Surge aí o risco de [SQL injection](https://en.wikipedia.org/wiki/SQL_injection), porque quem chama o código pode fornecer um trecho inesperado de SQL como argumento `id`. Esse trecho pode completar a instrução SQL de maneiras imprevisíveis e perigosas para a aplicação.

Por exemplo, dependendo do valor colocado no lugar de `%s`, a instrução pode acabar parecida com a que aparece abaixo e retornar todos os registros de usuários do banco.

```sql
SELECT * FROM user WHERE id = 1 OR 1=1;
```

<!-- fala: Neste exemplo do problema, o filtro combina a comparação do ID com uma segunda condição, um igual a um, ligada por um ou lógico. Como essa condição é sempre verdadeira, o filtro deixa de restringir a consulta ao usuário esperado. É por isso que vale manter o ponto de interrogação no texto e passar o ID em separado. -->
