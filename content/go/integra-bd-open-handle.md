O pacote [`database/sql`](https://pkg.go.dev/database/sql) simplifica o acesso ao banco porque cuida de boa parte do gerenciamento de conexões. Em muitas APIs de acesso a dados, você abre uma conexão explicitamente, faz o que precisa e fecha a conexão. Com `database/sql`, seu código abre um *handle*, uma referência ao banco que representa um pool de conexões. A partir daí, usa esse handle para executar as operações de acesso aos dados. Você só chama um método `Close` quando precisa liberar recursos, como os que ficam em uso enquanto você trabalha com as linhas retornadas por uma consulta ou com uma instrução preparada (*prepared statement*).

Em outras palavras, é o handle do banco, representado por um [`sql.DB`](https://pkg.go.dev/database/sql#DB), que gerencia as conexões. Ele abre e fecha cada uma delas para você. As operações que seu código executa por meio do handle podem acessar o banco de forma concorrente. Para saber mais, consulte [Como gerenciar conexões](https://go.dev/doc/database/manage-connections).

> **Observação.** Também é possível reservar uma conexão com o banco de dados. Saiba mais em [Como usar conexões dedicadas](https://go.dev/doc/database/manage-connections#dedicated_connections).

Além das APIs disponíveis no pacote `database/sql`, você pode contar com os drivers que a comunidade Go desenvolveu para todos os principais sistemas de gerenciamento de bancos de dados (SGBDs) e para muitos dos menos conhecidos.

Em linhas gerais, você vai seguir três etapas para abrir um handle.

1. Localize um driver.

   O driver traduz as solicitações e as respostas que circulam entre seu código Go e o banco de dados. Saiba mais em [Como localizar e importar um driver de banco de dados](https://go.dev/doc/database/open-handle#database_driver).

2. Abra um handle para o banco.

   Depois de importar o driver, você pode abrir um handle para um banco específico. Saiba mais em [Como abrir um handle para o banco de dados](https://go.dev/doc/database/open-handle#opening_handle).

3. Confirme a conexão.

   Depois de abrir o handle, seu código pode verificar se há uma conexão disponível. Saiba mais em [Como confirmar a conexão](https://go.dev/doc/database/open-handle#confirm_connection).

Normalmente, quem abre e fecha as conexões é o handle, sem que seu código precise fazer isso explicitamente. Mas o código precisa liberar os recursos que obtém pelo caminho, como um `sql.Rows` com os resultados da consulta. Saiba mais em [Como liberar recursos](https://go.dev/doc/database/open-handle#free_resources).

<a name="database_driver"></a>
### Como localizar e importar um driver de banco de dados

Você precisa de um driver compatível com o SGBD que está usando. Para encontrar um driver para o seu banco, consulte [SQLDrivers](https://go.dev/wiki/SQLDrivers).

Para que seu código possa usar o driver, importe-o como faria com qualquer outro pacote Go. Veja um exemplo.

```go
import "github.com/go-sql-driver/mysql"
```

<!-- fala: A declaração import traz o pacote do driver de MySQL. O caminho começa em github ponto com, passa por go, hífen, SQL, hífen, driver e termina em mysql. -->

Se o código não chamar nenhuma função do pacote do driver diretamente, como acontece quando o pacote `sql` usa o driver de forma implícita, faça um *blank import*. Para isso, coloque um sublinhado antes do caminho de importação.

```go
import _ "github.com/go-sql-driver/mysql"
```

<!-- fala: Aqui aparece um sublinhado entre import e o caminho do mesmo driver de MySQL. O pacote é inicializado e pode registrar o driver, mesmo que você não use o nome do pacote no código. -->

> **Observação.** Como boa prática, evite usar a API do próprio driver nas operações de banco de dados. Use as funções do pacote `database/sql`. Isso reduz o acoplamento entre seu código e o SGBD e facilita uma eventual troca de sistema.

<a name="opening_handle"></a>
### Como abrir um handle para o banco de dados

Um handle do tipo `sql.DB` permite ler e gravar dados no banco, tanto em operações avulsas quanto dentro de uma transação.

Para obter um handle, você pode chamar `sql.Open`, que recebe uma string de conexão, ou `sql.OpenDB`, que recebe um `driver.Connector`. As duas funções retornam um ponteiro para um [`sql.DB`](https://pkg.go.dev/database/sql#DB).

> **Observação.** Mantenha as credenciais do banco de dados fora do código-fonte em Go. Saiba mais em [Como armazenar as credenciais do banco de dados](https://go.dev/doc/database/open-handle#store_credentials).

<a name="open_connection_string"></a>
#### Como abrir um handle com uma string de conexão

Use a [função `sql.Open`](https://pkg.go.dev/database/sql#Open) para se conectar com uma string de conexão. O formato dessa string varia de acordo com o driver.

Veja um exemplo para MySQL.

```go
db, err = sql.Open("mysql", "username:password@tcp(127.0.0.1:3306)/jazzrecords")
if err != nil {
	log.Fatal(err)
}
```

<!-- fala: A função Open do pacote SQL recebe o nome do driver MySQL e uma string com o nome de usuário e a senha de exemplo, o protocolo TCP, o endereço local cento e vinte e sete ponto zero ponto zero ponto um, a porta três mil trezentos e seis e o nome do banco, jazz records. O código guarda o handle em db e o erro em err. Se houver erro, registra a mensagem e encerra o programa. -->

Na prática, você provavelmente vai achar o código mais fácil de ler se organizar as propriedades de conexão de um jeito mais estruturado. Os detalhes dependem do driver.

Por exemplo, você poderia substituir o trecho anterior pelo código a seguir. Ele usa [`Config`](https://pkg.go.dev/github.com/go-sql-driver/mysql#Config), do driver de MySQL, para especificar as propriedades e o [método `FormatDSN`](https://pkg.go.dev/github.com/go-sql-driver/mysql#Config.FormatDSN) para montar a string de conexão.

```go
// Specify connection properties.
cfg := mysql.NewConfig()
cfg.User = username
cfg.Passwd = password
cfg.Net = "tcp"
cfg.Addr = "127.0.0.1:3306"
cfg.DBName = "jazzrecords"

// Get a database handle.
db, err = sql.Open("mysql", cfg.FormatDSN())
if err != nil {
	log.Fatal(err)
}
```

<!-- fala: Primeiro, NewConfig cria a configuração do MySQL. Nos campos de usuário, senha, rede, endereço e banco de dados, entram o nome de usuário, a senha, o protocolo TCP, o endereço local na porta três mil trezentos e seis e o banco jazz records. Format DSN reúne essas informações em uma string. Open recebe o nome do driver e essa string. Se a abertura do handle falhar, o programa registra o erro e termina. -->

<a name="open_connector"></a>
#### Como abrir um handle com um Connector

Use a [função `sql.OpenDB`](https://pkg.go.dev/database/sql#OpenDB) para aproveitar recursos de conexão específicos do driver que não estão disponíveis em uma string de conexão. Cada driver aceita um conjunto próprio de propriedades e, em muitos casos, oferece maneiras de personalizar a solicitação de conexão de acordo com o SGBD.

Para adaptar o exemplo anterior de `sql.Open` e usar `sql.OpenDB`, você pode criar um handle com um código como este.

```go
// Specify connection properties.
cfg := mysql.NewConfig()
cfg.User = username
cfg.Passwd = password
cfg.Net = "tcp"
cfg.Addr = "127.0.0.1:3306"
cfg.DBName = "jazzrecords"

// Get a driver-specific connector.
connector, err := mysql.NewConnector(&cfg)
if err != nil {
	log.Fatal(err)
}

// Get a database handle.
db = sql.OpenDB(connector)
```

<!-- fala: A configuração repete o usuário, a senha, o protocolo TCP, o endereço local na porta três mil trezentos e seis e o banco jazz records. Agora o código passa a configuração a NewConnector, do driver MySQL. Se a criação do conector falhar, o programa registra o erro e termina. Se der certo, Open DB recebe o conector e devolve o handle. -->

> **Nota do Caderno.** O trecho acima preserva o exemplo original. Nas versões 1.8.1 a 1.11.0 do driver MySQL em que `mysql.NewConfig()` já devolve um `*mysql.Config`, use `mysql.NewConnector(cfg)`. Com `&cfg`, você passaria um ponteiro para outro ponteiro.

<a name="handle_errors"></a>
#### Como tratar erros

Sempre verifique se houve erro ao tentar criar o handle, por exemplo, ao chamar `sql.Open`. Nessa etapa, o erro indica uma falha ao inicializar o handle. A conexão em si ainda não foi testada. Isso pode acontecer, por exemplo, se `sql.Open` não conseguir interpretar o DSN informado.

<a name="confirm_connection"></a>
### Como confirmar a conexão

Quando você abre um handle, o pacote `sql` pode deixar para criar a conexão com o banco só quando o código precisar dela. Se você não for usar o banco imediatamente e quiser confirmar que é possível estabelecer uma conexão, chame [`Ping`](https://pkg.go.dev/database/sql#DB.Ping) ou [`PingContext`](https://pkg.go.dev/database/sql#DB.PingContext).

No exemplo a seguir, o código envia um ping ao banco para confirmar a conexão.

```go
db, err = sql.Open("mysql", connString)

// Confirm a successful connection.
if err := db.Ping(); err != nil {
	log.Fatal(err)
}
```

<!-- fala: O código chama Open com o driver MySQL e a string de conexão. Em seguida, chama Ping no handle. Se Ping retornar um erro, o programa registra esse erro e encerra a execução. Lembre de verificar também o erro de Open antes de chamar Ping. -->

<a name="store_credentials"></a>
### Como armazenar as credenciais do banco de dados

Evite guardar as credenciais do banco no código-fonte em Go. Isso pode expor o conteúdo do banco a outras pessoas. Procure um lugar fora do código onde possa armazená-las e de onde o programa consiga recuperá-las. Uma opção é usar um gerenciador de segredos que armazene as credenciais e ofereça uma API para o programa obtê-las na hora de se autenticar no SGBD.

Uma prática comum é colocar os segredos no ambiente antes de iniciar o programa, talvez carregando os valores de um gerenciador de segredos. Aí o programa em Go pode lê-los com [`os.Getenv`](https://pkg.go.dev/os#Getenv).

```go
username := os.Getenv("DB_USER")
password := os.Getenv("DB_PASS")
```

<!-- fala: A função Getenv, do pacote os, lê a variável de ambiente DB, sublinhado, USER e guarda o valor em username. Depois lê DB, sublinhado, PASS e guarda o valor em password. -->

Com essa abordagem, você também pode definir as variáveis de ambiente por conta própria nos testes locais.

<a name="free_resources"></a>
### Como liberar recursos

Com o pacote `database/sql`, você não precisa gerenciar nem fechar as conexões explicitamente. Ainda assim, seu código deve liberar os recursos que obteve assim que não precisar mais deles. É o caso dos recursos que ficam em uso por um `sql.Rows` com os dados retornados por uma consulta ou por um `sql.Stmt` que representa uma instrução preparada.

Em geral, você usa `defer` para agendar a chamada de uma função `Close`. Assim, os recursos são liberados antes que a função em que o código está termine de executar.

No exemplo a seguir, o código usa `defer` com `Close` para liberar o recurso mantido por [`sql.Rows`](https://pkg.go.dev/database/sql#Rows).

```go
rows, err := db.Query("SELECT * FROM album WHERE artist = ?", artist)
if err != nil {
	log.Fatal(err)
}
defer rows.Close()

// Loop through returned rows.
```

<!-- fala: Query seleciona todas as colunas da tabela album nas linhas em que o artista corresponde ao argumento artist. Se houver erro, o programa registra a falha e termina. Se der certo, defer agenda a chamada de Close em rows. Agora o código pode percorrer as linhas. Quando a função terminar, Close libera os recursos. -->
