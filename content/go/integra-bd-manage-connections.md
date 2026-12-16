Na grande maioria dos programas, você pode manter a configuração padrão do pool de conexões de `sql.DB`. Mas alguns programas mais avançados podem exigir ajustes nos parâmetros do pool ou que você trabalhe explicitamente com as conexões. É o que vamos ver aqui.

Várias goroutines podem usar o mesmo handle [`sql.DB`](https://pkg.go.dev/database/sql#DB) de forma concorrente e segura. Em outras linguagens, você talvez ouça dizer que esse handle é *thread-safe*. Algumas outras bibliotecas de acesso a bancos trabalham com conexões que só podem ser usadas para uma operação por vez. Para conciliar essas duas características, cada `sql.DB` gerencia um pool de conexões ativas com o banco de dados e cria conexões novas conforme o programa em Go precisa de paralelismo.

O pool de conexões atende à maioria das necessidades de acesso a dados. Quando você chama um método `Query` ou `Exec` de `sql.DB`, a implementação de `sql.DB` obtém uma conexão disponível no pool ou cria uma, se necessário. Quando a conexão deixa de ser necessária, o pacote a devolve ao pool. Isso permite um alto grau de paralelismo no acesso ao banco.

<a name="connection_pool_properties"></a>
### Como configurar as propriedades do pool de conexões

Você pode definir propriedades que orientam o pacote `sql` no gerenciamento do pool de conexões. Para obter estatísticas sobre o efeito dessas propriedades, use [`DB.Stats`](https://pkg.go.dev/database/sql#DB.Stats).

<a name="max_open_connections"></a>
#### Como definir o número máximo de conexões abertas

[`DB.SetMaxOpenConns`](https://pkg.go.dev/database/sql#DB.SetMaxOpenConns) limita o número de conexões abertas. Quando esse limite é atingido, as novas operações no banco aguardam até que uma operação em andamento termine. Só então `sql.DB` poderá criar outra conexão. Por padrão, sempre que o programa precisa de uma conexão e todas as existentes estão em uso, `sql.DB` cria uma nova.

Ao definir um limite, lembre-se de que conseguir acesso ao banco passa a ser parecido com adquirir um *lock* ou um semáforo. Com isso, a aplicação pode entrar em *deadlock* enquanto espera uma nova conexão com o banco.

<a name="max_idle_connections"></a>
#### Como definir o número máximo de conexões ociosas

[`DB.SetMaxIdleConns`](https://pkg.go.dev/database/sql#DB.SetMaxIdleConns) altera o limite de conexões ociosas que `sql.DB` mantém.

Quando uma operação SQL termina, a conexão usada em geral continua aberta. A aplicação pode precisar de uma conexão de novo em breve e, ao mantê-la aberta, evita o trabalho de se reconectar ao banco na próxima operação. Por padrão, um `sql.DB` mantém até duas conexões ociosas a qualquer momento. Aumentar o limite pode evitar reconexões frequentes em programas com bastante paralelismo.

<a name="max_idle_time"></a>
#### Como definir por quanto tempo uma conexão pode ficar ociosa

[`DB.SetConnMaxIdleTime`](https://pkg.go.dev/database/sql#DB.SetConnMaxIdleTime) define o tempo máximo que uma conexão pode ficar ociosa antes de ser fechada. Com isso, `sql.DB` fecha as conexões que passarem mais tempo ociosas do que o intervalo definido.

Por padrão, quando uma conexão ociosa entra no pool, fica lá até ser necessária de novo. Você pode usar `DB.SetMaxIdleConns` para aumentar o número de conexões ociosas permitidas durante picos de atividade paralela. Ao combinar esse ajuste com `DB.SetConnMaxIdleTime`, você permite que essas conexões sejam liberadas mais tarde, quando a atividade do sistema diminuir.

<a name="max_connection_lifetime"></a>
#### Como definir o tempo máximo de vida das conexões

[`DB.SetConnMaxLifetime`](https://pkg.go.dev/database/sql#DB.SetConnMaxLifetime) define o tempo máximo que uma conexão pode permanecer aberta antes de ser fechada.

Por padrão, uma conexão pode ser usada e reutilizada por tempo indeterminado, desde que respeite os limites descritos acima. Em alguns sistemas, como os que usam um servidor de banco de dados com balanceamento de carga, pode ser útil garantir que a aplicação nunca use a mesma conexão por tempo demais sem se reconectar.

<a name="dedicated_connections"></a>
### Como usar conexões dedicadas

O pacote `database/sql` oferece funções para situações em que o banco de dados pode interpretar de uma maneira específica uma sequência de operações pelo simples fato de elas ocorrerem em uma mesma conexão.

O exemplo mais comum são as transações. Em geral, elas começam com o comando `BEGIN`, terminam com `COMMIT` ou `ROLLBACK` e incluem na transação todos os comandos enviados pela conexão entre o início e o fim. Nessa situação, use o suporte a transações do pacote `sql`. Consulte [Como executar transações](https://go.dev/doc/database/execute-transactions).

Para outros casos em que todas as operações de uma sequência precisam usar a mesma conexão, o pacote `sql` oferece conexões dedicadas. [`DB.Conn`](https://pkg.go.dev/database/sql#DB.Conn) obtém uma conexão dedicada, representada por um [`sql.Conn`](https://pkg.go.dev/database/sql#Conn). Os métodos `BeginTx`, `ExecContext`, `PingContext`, `PrepareContext`, `QueryContext` e `QueryRowContext` de `sql.Conn` se comportam como os métodos equivalentes de `DB`, mas usam apenas a conexão dedicada. Quando o código terminar de usá-la, deve liberá-la com `Conn.Close`.
