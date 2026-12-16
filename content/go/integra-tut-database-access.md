Este tutorial apresenta os fundamentos do acesso a um banco de dados relacional com Go e o pacote `database/sql` da biblioteca padrão.

Você vai aproveitar melhor o tutorial se já tiver alguma familiaridade com Go e suas ferramentas. Se este for seu primeiro contato com Go, veja uma introdução rápida em [Primeiros passos com Go](https://go.dev/doc/tutorial/getting-started).

O pacote [`database/sql`](https://pkg.go.dev/database/sql) que você vai usar contém tipos e funções para se conectar a bancos de dados, executar transações, cancelar operações em andamento e muito mais. Para conhecer o pacote em mais detalhes, consulte [Acesso a bancos de dados](https://go.dev/doc/database/index).

Neste tutorial, você vai criar um banco de dados e escrever código para acessá-lo. O projeto de exemplo é um repositório de dados sobre discos antigos de jazz.

Vamos passar pelas seguintes etapas.

1. Crie uma pasta para o código.
2. Prepare o banco de dados.
3. Importe o driver do banco de dados.
4. Obtenha um identificador de acesso ao banco e estabeleça a conexão.
5. Consulte várias linhas.
6. Consulte uma única linha.
7. Adicione dados.

**Nota** — Para ver outros tutoriais, consulte [Tutoriais](https://go.dev/doc/tutorial/).

<a name="prerequisites"></a>
## Pré-requisitos

- **O sistema gerenciador de banco de dados relacional [MySQL](https://dev.mysql.com/doc/mysql-installation-excerpt/5.7/en/) instalado.** A sigla em inglês para sistema gerenciador de banco de dados é DBMS.
- **O Go instalado.** Consulte as instruções em [Instalação do Go](https://go.dev/doc/install).
- **Uma ferramenta para editar o código.** Qualquer editor de texto que você já tenha serve.
- **Um terminal de comandos.** O Go funciona bem em qualquer terminal no Linux e no Mac. No Windows, você pode usar o PowerShell ou o cmd.

<a name="create_folder"></a>
## Crie uma pasta para o código

Para começar, crie uma pasta para o código que você vai escrever.

1. Abra um terminal e vá para sua pasta pessoal.

   No Linux ou no Mac, faça assim.

   ```shell
   $ cd
   ```

   <!-- fala: Digite cê dê, sem argumentos. -->

   No Windows, faça assim.

   ```shell
   C:\> cd %HOMEPATH%
   ```

   <!-- fala: No prompt do Windows, digite cê dê, um espaço e a variável Home Path entre sinais de porcentagem. -->

   No restante do tutorial, o símbolo `$` representa o prompt do terminal. Os comandos também funcionam no Windows.

2. No terminal, crie uma pasta chamada `data-access` para o código.

   ```shell
   $ mkdir data-access
   $ cd data-access
   ```

   <!-- fala: Use mkdir data hífen access para criar a pasta e, depois, cê dê data hífen access para entrar nela. -->

3. Crie um módulo para gerenciar as dependências que você vai acrescentar ao longo do tutorial.

   Execute o comando `go mod init` e informe o caminho do módulo do novo código.

   ```shell
   $ go mod init example/data-access
   go: creating new go.mod: module example/data-access
   ```

   <!-- fala: Execute go mod init example barra data hífen access. O Go informa que criou o novo arquivo go ponto mod para o módulo. -->

   Esse comando cria um arquivo `go.mod` que vai listar as dependências que você incluir, para que possa acompanhar quais são. Para saber mais, consulte [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies).

   **Nota** — Em um projeto real, você usaria um caminho de módulo mais específico para suas necessidades. Veja [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies#naming_module).

Agora você vai criar um banco de dados.

<a name="set_up_database"></a>
## Prepare o banco de dados

Nesta etapa, você vai criar o banco com que vai trabalhar. Use a interface de linha de comando, a CLI do próprio sistema gerenciador, para criar o banco, criar a tabela e inserir dados.

O banco que você vai criar guarda dados sobre antigas gravações de jazz em vinil.

O código aqui usa a [CLI do MySQL](https://dev.mysql.com/doc/refman/8.0/en/mysql.html). A maioria dos sistemas gerenciadores de banco de dados tem uma CLI própria com recursos semelhantes.

1. Abra um novo terminal.

2. Na linha de comando, faça login no sistema gerenciador de banco de dados, como neste exemplo com o MySQL.

   ```shell
   $ mysql -u root -p
   Enter password:

   mysql>
   ```

   <!-- fala: Execute mysql com hífen u, root e hífen pê. Ao ver Enter password, digite a senha. Depois de entrar, o prompt do MySQL aparece. -->

3. No prompt `mysql`, crie um banco de dados.

   ```sql
   mysql> create database recordings;
   ```

   <!-- fala: Digite create database recordings e finalize a instrução com ponto e vírgula. -->

4. Selecione o banco que acabou de criar para poder acrescentar tabelas.

   ```sql
   mysql> use recordings;
   Database changed
   ```

   <!-- fala: Digite use recordings, seguido de ponto e vírgula. O MySQL mostra Database changed para confirmar a troca do banco ativo. -->

5. No editor de texto, dentro da pasta `data-access`, crie um arquivo chamado `create-tables.sql` para guardar o script SQL de criação de tabelas.

6. Cole o código SQL a seguir nesse arquivo e salve.

   ```sql
   DROP TABLE IF EXISTS album;
   CREATE TABLE album (
     id         INT AUTO_INCREMENT NOT NULL,
     title      VARCHAR(128) NOT NULL,
     artist     VARCHAR(255) NOT NULL,
     price      DECIMAL(5,2) NOT NULL,
     PRIMARY KEY (`id`)
   );

   INSERT INTO album
     (title, artist, price)
   VALUES
     ('Blue Train', 'John Coltrane', 56.99),
     ('Giant Steps', 'John Coltrane', 63.99),
     ('Jeru', 'Gerry Mulligan', 17.99),
     ('Sarah Vaughan', 'Sarah Vaughan', 34.98);
   ```

   <!-- fala: O script começa removendo a tabela album, se ela já existir. Ele cria a tabela com quatro colunas obrigatórias. A chave primária é um identificador inteiro com incremento automático. O título admite até cento e vinte e oito caracteres e o artista até duzentos e cinquenta e cinco. O preço é decimal, com cinco dígitos no total e duas casas decimais. A instrução de inserção inclui quatro álbuns. Blue Train, de John Coltrane, por cinquenta e seis vírgula noventa e nove. Giant Steps, também de Coltrane, por sessenta e três vírgula noventa e nove. Jeru, de Gerry Mulligan, por dezessete vírgula noventa e nove. E Sarah Vaughan, da própria Sarah Vaughan, por trinta e quatro vírgula noventa e oito. -->

   Esse código SQL faz o seguinte.

   - Exclui, com `DROP`, a tabela chamada `album`. Executar esse comando primeiro facilita rodar o script outra vez se você quiser começar a tabela do zero.
   - Cria a tabela `album` com quatro colunas, `id`, `title`, `artist` e `price`. O sistema gerenciador cria automaticamente o valor de `id` de cada linha.
   - Insere quatro linhas com os respectivos valores.

7. No prompt do `mysql`, execute o script que acabou de criar.

   Use o comando `source` no formato abaixo.

   ```shell
   mysql> source /path/to/create-tables.sql
   ```

   <!-- fala: Digite source, um espaço e o caminho até seu arquivo create hífen tables ponto ésse quê ele. -->

8. No prompt do gerenciador de banco de dados, use uma instrução `SELECT` para verificar se a tabela foi criada com os dados.

   ```sql
   mysql> select * from album;
   +----+---------------+----------------+-------+
   | id | title         | artist         | price |
   +----+---------------+----------------+-------+
   |  1 | Blue Train    | John Coltrane  | 56.99 |
   |  2 | Giant Steps   | John Coltrane  | 63.99 |
   |  3 | Jeru          | Gerry Mulligan | 17.99 |
   |  4 | Sarah Vaughan | Sarah Vaughan  | 34.98 |
   +----+---------------+----------------+-------+
   4 rows in set (0.00 sec)
   ```

   <!-- fala: Execute select asterisco from album, seguido de ponto e vírgula. A consulta mostra as colunas de identificação, título, artista e preço. O resultado traz quatro linhas, com os valores que você inseriu. Blue Train recebe o identificador um, Giant Steps o dois, Jeru o três e Sarah Vaughan o quatro. -->

Em seguida, você vai escrever código em Go para se conectar ao banco e fazer consultas.

<a name="import_driver"></a>
## Encontre e importe um driver de banco de dados

Agora que o banco já tem dados, comece a escrever o código Go.

Localize e importe um driver que converta as solicitações feitas pelas funções do pacote `database/sql` em solicitações que o banco de dados compreenda.

1. No navegador, acesse a página [SQLDrivers](https://go.dev/wiki/SQLDrivers) da wiki para identificar um driver que possa usar.

   Escolha o driver na lista da página. Neste tutorial, você vai usar o [Go-MySQL-Driver](https://github.com/go-sql-driver/mysql/) para acessar o MySQL.

2. Anote o nome do pacote do driver. Neste caso, é `github.com/go-sql-driver/mysql`.

3. No editor de texto, crie um arquivo para escrever o código Go. Salve-o como `main.go` na pasta `data-access` que você criou antes.

4. Cole em `main.go` o código abaixo para importar o pacote do driver.

   ```go
   package main

   import "github.com/go-sql-driver/mysql"
   ```

   <!-- fala: Declare o pacote main e importe o driver pelo caminho GitHub ponto com, barra go hífen ésse quê ele hífen driver, barra MySQL. -->

   Aqui, você fez o seguinte.

   - Colocou seu código em um pacote `main` para poder executá-lo de forma independente.
   - Importou o driver MySQL `github.com/go-sql-driver/mysql`.

Com o driver importado, você vai começar a escrever o código de acesso ao banco.

<a name="get_handle"></a>
## Obtenha um identificador de acesso ao banco e conecte-se

Agora escreva o código Go que dá acesso ao banco por meio de um *database handle*. Você vai usar um ponteiro para uma struct `sql.DB`, que representa o acesso a um banco de dados específico.

#### Escreva o código

1. Em `main.go`, abaixo do `import` que acabou de adicionar, cole o código Go a seguir para criar o handle do banco de dados.

   ```go
   var db *sql.DB

   func main() {
   	// Capture connection properties.
   	cfg := mysql.NewConfig()
   	cfg.User = os.Getenv("DBUSER")
   	cfg.Passwd = os.Getenv("DBPASS")
   	cfg.Net = "tcp"
   	cfg.Addr = "127.0.0.1:3306"
   	cfg.DBName = "recordings"

   	// Get a database handle.
   	var err error
   	db, err = sql.Open("mysql", cfg.FormatDSN())
   	if err != nil {
   		log.Fatal(err)
   	}

   	pingErr := db.Ping()
   	if pingErr != nil {
   		log.Fatal(pingErr)
   	}
   	fmt.Println("Connected!")
   }
   ```

   <!-- fala: Declare a variável dê bê como ponteiro para ésse quê ele ponto dê bê. Em main, crie a configuração com MySQL ponto New Config. Leia o usuário e a senha das variáveis de ambiente DBUSER e DBPASS. Use a rede tê cê pê, o endereço local cento e vinte e sete ponto zero ponto zero ponto um, a porta três mil trezentos e seis e o banco recordings. Passe o nome do driver e o resultado de Format D S N para Open. Se houver erro, use log ponto Fatal. Em seguida, execute Ping e faça a mesma verificação. Se tudo der certo, imprima Connected. -->

   Observe o que o código faz.

   - Declara a variável `db` do tipo [`*sql.DB`](https://pkg.go.dev/database/sql#DB). Esse é seu handle de acesso ao banco.

     Tornar `db` uma variável global simplifica o exemplo. Em produção, você evitaria essa variável global. Poderia, por exemplo, passá-la às funções que precisam dela ou incluí-la em uma struct.

   - Usa a struct [`Config`](https://pkg.go.dev/github.com/go-sql-driver/mysql#Config) do driver MySQL e o método [`FormatDSN`](https://pkg.go.dev/github.com/go-sql-driver/mysql#Config.FormatDSN) desse tipo para reunir os dados de conexão e formatá-los como um DSN, o nome da fonte de dados usado na string de conexão.

     A struct `Config` deixa o código mais fácil de ler do que se você escrevesse diretamente uma string de conexão.

   - Chama [`sql.Open`](https://pkg.go.dev/database/sql#Open) para inicializar a variável `db`, passando o valor retornado por `FormatDSN`.
   - Verifica se `sql.Open` retornou um erro. A operação pode falhar se os dados de conexão estiverem malformados, por exemplo.

     Para simplificar o código, você chama `log.Fatal` para encerrar a execução e imprimir o erro no console. Em produção, convém tratar os erros de forma mais cuidadosa.

   - Chama [`DB.Ping`](https://pkg.go.dev/database/sql#DB.Ping) para confirmar que a conexão com o banco funciona. Dependendo do driver, `sql.Open` pode não estabelecer a conexão imediatamente durante a execução. Aqui você usa `Ping` para confirmar que o pacote `database/sql` consegue se conectar quando precisa.
   - Verifica se `Ping` retornou um erro, caso a conexão tenha falhado.
   - Imprime uma mensagem se `Ping` conseguir se conectar.

2. Perto do início de `main.go`, logo abaixo da declaração do pacote, importe os pacotes necessários para o código que acabou de escrever.

   O início do arquivo deve ficar assim.

   ```go
   package main

   import (
   	"database/sql"
   	"fmt"
   	"log"
   	"os"

   	"github.com/go-sql-driver/mysql"
   )
   ```

   <!-- fala: Depois de package main, agrupe os imports entre parênteses. Importe database barra ésse quê ele, éfe eme tê, log e ó ésse. Mantenha também o import do driver MySQL. -->

3. Salve `main.go`.

#### Execute o código

1. Comece a registrar o módulo do driver MySQL como dependência.

   Use [`go get`](https://go.dev/cmd/go/#hdr-Add_dependencies_to_current_module_and_install_them) para adicionar o módulo `github.com/go-sql-driver/mysql` como dependência do seu módulo. Passe um ponto como argumento para pedir as dependências do código que está na pasta atual.

   ```shell
   $ go get .
   go: added filippo.io/edwards25519 v1.1.0
   go: added github.com/go-sql-driver/mysql v1.8.1
   ```

   <!-- fala: Execute go get, espaço, ponto. O exemplo registra duas dependências. A primeira é filippo ponto í ó barra edwards dois cinco cinco um nove, na versão um ponto um ponto zero. A segunda é o driver MySQL, versão um ponto oito ponto um. -->

   O Go baixou a dependência porque você a acrescentou ao `import` na etapa anterior. Para saber mais sobre controle de dependências, consulte [Como adicionar uma dependência](https://go.dev/doc/modules/managing-dependencies#adding_dependency).

2. No terminal, defina as variáveis de ambiente `DBUSER` e `DBPASS` para o programa em Go usar.

   No Linux ou no Mac, use os comandos a seguir.

   ```shell
   $ export DBUSER=username
   $ export DBPASS=password
   ```

   <!-- fala: Use export para atribuir à variável DBUSER seu nome de usuário. Depois, use export outra vez para atribuir a senha a DBPASS. Os nomes e valores do exemplo são ilustrativos. -->

   No Windows, faça assim.

   ```shell
   C:\Users\you\data-access> set DBUSER=username
   C:\Users\you\data-access> set DBPASS=password
   ```

   <!-- fala: No prompt do Windows, dentro da pasta data hífen access, use set para atribuir o nome de usuário a DBUSER e outro set para atribuir a senha a DBPASS. -->

3. No terminal, dentro da pasta em que está `main.go`, execute o código digitando `go run` com um ponto como argumento. Isso pede a execução do pacote que está na pasta atual.

   ```shell
   $ go run .
   Connected!
   ```

   <!-- fala: Digite go run, espaço, ponto. A mensagem Connected confirma que a conexão funcionou. -->

Você conseguiu se conectar! A seguir, vai consultar alguns dados.

<a name="multiple_rows"></a>
## Consulte várias linhas

Nesta seção, você vai usar Go para executar uma consulta SQL preparada para devolver várias linhas.

Para instruções SQL que podem retornar várias linhas, use o método `Query` do pacote `database/sql` e depois percorra as linhas devolvidas. Mais adiante, na seção [Consulte uma única linha](https://go.dev/doc/tutorial/database-access#single_row), você vai aprender a fazer uma consulta de uma linha só.

#### Escreva o código

1. Em `main.go`, imediatamente acima de `func main`, cole a definição da struct `Album` a seguir. Ela vai guardar os dados de cada linha retornada pela consulta.

   ```go
   type Album struct {
   	ID     int64
   	Title  string
   	Artist string
   	Price  float32
   }
   ```

   <!-- fala: Declare Album como uma struct com quatro campos exportados. ID é um inteiro de sessenta e quatro bits. Title e Artist são strings. Price é um número de ponto flutuante de trinta e dois bits. -->

2. Abaixo de `func main`, cole a função `albumsByArtist` a seguir para consultar o banco.

   ```go
   // albumsByArtist queries for albums that have the specified artist name.
   func albumsByArtist(name string) ([]Album, error) {
   	// An albums slice to hold data from returned rows.
   	var albums []Album

   	rows, err := db.Query("SELECT * FROM album WHERE artist = ?", name)
   	if err != nil {
   		return nil, fmt.Errorf("albumsByArtist %q: %v", name, err)
   	}
   	defer rows.Close()
   	// Loop through rows, using Scan to assign column data to struct fields.
   	for rows.Next() {
   		var alb Album
   		if err := rows.Scan(&alb.ID, &alb.Title, &alb.Artist, &alb.Price); err != nil {
   			return nil, fmt.Errorf("albumsByArtist %q: %v", name, err)
   		}
   		albums = append(albums, alb)
   	}
   	if err := rows.Err(); err != nil {
   		return nil, fmt.Errorf("albumsByArtist %q: %v", name, err)
   	}
   	return albums, nil
   }
   ```

   <!-- fala: A função albums by artist recebe um nome de artista e devolve um slice de álbuns e um erro. Declare o slice albums e chame Query para selecionar na tabela album todas as colunas das linhas com aquele artista. Passe o nome como argumento separado. Em caso de falha, devolva nil e um erro com o nome do artista. Programe o fechamento das linhas com defer. A cada avanço de Next, declare um álbum, use Scan para preencher os quatro campos e trate possíveis erros. Acrescente o álbum ao slice. No fim, verifique o erro da iteração antes de devolver a lista e nil. -->

   Veja como o código funciona.

   - Declara `albums`, um slice do tipo `Album` que você definiu. Ele vai guardar os dados das linhas retornadas. Os nomes e tipos dos campos da struct correspondem aos nomes e tipos das colunas do banco.
   - Usa [`DB.Query`](https://pkg.go.dev/database/sql#DB.Query) para executar um `SELECT` que busca álbuns do artista cujo nome foi informado.

     O primeiro parâmetro de `Query` é a instrução SQL. Depois dele, você pode passar zero ou mais parâmetros de qualquer tipo. É nesse espaço que você informa os valores dos parâmetros da instrução SQL.

     Ao separar a instrução SQL dos valores dos parâmetros, em vez de concatená-los com algo como `fmt.Sprintf`, você permite que `database/sql` envie os valores separados do texto SQL. Isso evita a injeção de SQL por meio desses valores.

   - Adia o fechamento de `rows` com `defer` para que a função libere os recursos mantidos por `rows` quando terminar.
   - Percorre as linhas retornadas e usa [`Rows.Scan`](https://pkg.go.dev/database/sql#Rows.Scan) para atribuir os valores das colunas de cada linha aos campos da struct `Album`.

     `Scan` recebe uma lista de ponteiros para os valores Go nos quais vai gravar o conteúdo das colunas. Aqui você usa o operador `&` para passar ponteiros para os campos da variável `alb`. `Scan` escreve por meio desses ponteiros para atualizar os campos da struct.

   - Dentro do laço, verifica se houve erro ao transferir os valores das colunas para os campos da struct.
   - Ainda dentro do laço, acrescenta o novo `alb` ao slice `albums`.
   - Depois do laço, usa `rows.Err` para verificar se houve um erro na consulta como um todo. Se a consulta falhar durante a leitura, essa verificação é a única maneira de saber que os resultados estão incompletos.

3. Atualize a função `main` para chamar `albumsByArtist`.

   Acrescente o código abaixo ao final de `func main`.

   ```go
   albums, err := albumsByArtist("John Coltrane")
   if err != nil {
   	log.Fatal(err)
   }
   fmt.Printf("Albums found: %v\n", albums)
   ```

   <!-- fala: Chame albums by artist com o nome John Coltrane. Guarde os resultados em albums e err. Encerre com log ponto Fatal se houver erro. Caso contrário, use Print éfe para exibir a lista de álbuns encontrados. -->

   No novo trecho, você faz o seguinte.

   - Chama a função `albumsByArtist` que adicionou e atribui o resultado a uma nova variável `albums`.
   - Imprime o resultado.

#### Execute o código

No terminal, dentro da pasta onde está `main.go`, execute o código.

```shell
$ go run .
Connected!
Albums found: [{1 Blue Train John Coltrane 56.99} {2 Giant Steps John Coltrane 63.99}]
```

<!-- fala: Digite go run, espaço, ponto. Depois da confirmação de conexão, aparecem os dois álbuns de John Coltrane. Primeiro, o de identificação um, Blue Train, por cinquenta e seis vírgula noventa e nove. Em seguida, o de identificação dois, Giant Steps, por sessenta e três vírgula noventa e nove. -->

Agora você vai consultar uma única linha.

<a name="single_row"></a>
## Consulte uma única linha

Nesta seção, você vai usar Go para consultar uma única linha no banco de dados.

Para instruções SQL que você sabe que vão retornar no máximo uma linha, pode usar `QueryRow`. É mais simples do que montar um laço com `Query`.

#### Escreva o código

1. Abaixo de `albumsByArtist`, cole a função `albumByID` a seguir.

   ```go
   // albumByID queries for the album with the specified ID.
   func albumByID(id int64) (Album, error) {
   	// An album to hold data from the returned row.
   	var alb Album

   	row := db.QueryRow("SELECT * FROM album WHERE id = ?", id)
   	if err := row.Scan(&alb.ID, &alb.Title, &alb.Artist, &alb.Price); err != nil {
   		if err == sql.ErrNoRows {
   			return alb, fmt.Errorf("albumsById %d: no such album", id)
   		}
   		return alb, fmt.Errorf("albumsById %d: %v", id, err)
   	}
   	return alb, nil
   }
   ```

   <!-- fala: A função album by ID recebe um identificador inteiro de sessenta e quatro bits e retorna um Album e um erro. Declare a variável alb e chame Query Row para procurar pelo identificador, que é passado separadamente. Use Scan para copiar os quatro campos. Se nenhuma linha tiver sido encontrada, devolva o álbum vazio e um erro indicando que ele não existe. Para outros erros, inclua o identificador e o erro original na mensagem. Em caso de sucesso, devolva o álbum preenchido e nil. -->

   Veja o que a função faz.

   - Usa [`DB.QueryRow`](https://pkg.go.dev/database/sql#DB.QueryRow) para executar um `SELECT` que busca o álbum com o ID especificado.

     O resultado representa uma linha `sql.Row`. Para simplificar a vida de quem chama a função, ou seja, a sua, `QueryRow` não retorna um erro diretamente. Qualquer erro da consulta, como `sql.ErrNoRows`, vai aparecer mais tarde, na chamada a `Row.Scan`.

   - Usa [`Row.Scan`](https://pkg.go.dev/database/sql#Row.Scan) para copiar os valores das colunas para os campos da struct.
   - Verifica se `Scan` retornou um erro.

     O erro especial `sql.ErrNoRows` indica que a consulta não retornou linha alguma. Em geral, vale a pena substituí-lo por uma mensagem mais específica, como `no such album` neste exemplo, que significa “esse álbum não existe”.

2. Atualize `main` para chamar `albumByID`.

   Acrescente o código abaixo ao final de `func main`.

   ```go
   // Hard-code ID 2 here to test the query.
   alb, err := albumByID(2)
   if err != nil {
   	log.Fatal(err)
   }
   fmt.Printf("Album found: %v\n", alb)
   ```

   <!-- fala: Para testar a consulta, chame album by ID com o número dois fixo no código. Guarde os retornos em alb e err. Se houver erro, encerre com log ponto Fatal. Caso contrário, imprima o álbum encontrado. -->

   Com o novo código, você faz o seguinte.

   - Chama a função `albumByID` que acabou de acrescentar.
   - Imprime o ID do álbum retornado junto com os demais dados.

#### Execute o código

No terminal, dentro da pasta onde está `main.go`, execute o código.

```shell
$ go run .
Connected!
Albums found: [{1 Blue Train John Coltrane 56.99} {2 Giant Steps John Coltrane 63.99}]
Album found: {2 Giant Steps John Coltrane 63.99}
```

<!-- fala: Execute go run, espaço, ponto. Depois da conexão e da lista de dois discos de John Coltrane, aparece uma linha separada para o álbum de ID dois, Giant Steps, de John Coltrane, por sessenta e três vírgula noventa e nove. -->

A seguir, você vai acrescentar um álbum ao banco de dados.

<a name="add_data"></a>
## Adicione dados

Nesta seção, você vai usar Go para executar uma instrução SQL `INSERT` que acrescenta uma nova linha ao banco.

Você já viu como usar `Query` e `QueryRow` com instruções SQL que retornam dados. Para executar instruções SQL que *não* retornam linhas de dados, use `Exec`.

#### Escreva o código

1. Abaixo de `albumByID`, cole a função `addAlbum` a seguir para inserir um novo álbum no banco. Depois, salve `main.go`.

   ```go
   // addAlbum adds the specified album to the database,
   // returning the album ID of the new entry
   func addAlbum(alb Album) (int64, error) {
   	result, err := db.Exec("INSERT INTO album (title, artist, price) VALUES (?, ?, ?)", alb.Title, alb.Artist, alb.Price)
   	if err != nil {
   		return 0, fmt.Errorf("addAlbum: %v", err)
   	}
   	id, err := result.LastInsertId()
   	if err != nil {
   		return 0, fmt.Errorf("addAlbum: %v", err)
   	}
   	return id, nil
   }
   ```

   <!-- fala: A função add Album recebe um álbum e retorna um identificador de sessenta e quatro bits e um erro. Passe para Exec uma instrução de inserção com três marcadores, um para o título, outro para o artista e outro para o preço. Passe os três campos nessa mesma ordem. Se a inserção falhar, devolva zero e o erro com o nome da função. Se funcionar, obtenha o identificador do último registro inserido e trate uma eventual falha da mesma maneira. Com tudo certo, retorne o identificador e nil. -->

   Veja o que a função faz.

   - Usa [`DB.Exec`](https://pkg.go.dev/database/sql#DB.Exec) para executar uma instrução `INSERT`.

     Assim como `Query`, `Exec` recebe uma instrução SQL seguida dos valores dos parâmetros dessa instrução.

   - Verifica se a tentativa de executar `INSERT` gerou erro.
   - Recupera o ID da linha inserida no banco com [`Result.LastInsertId`](https://pkg.go.dev/database/sql#Result.LastInsertId).
   - Verifica se houve erro na tentativa de recuperar o ID.

2. Atualize `main` para chamar a nova função `addAlbum`.

   Acrescente o código abaixo ao final de `func main`.

   ```go
   albID, err := addAlbum(Album{
   	Title:  "The Modern Sound of Betty Carter",
   	Artist: "Betty Carter",
   	Price:  49.99,
   })
   if err != nil {
   	log.Fatal(err)
   }
   fmt.Printf("ID of added album: %v\n", albID)
   ```

   <!-- fala: Monte um Album com o título The Modern Sound of Betty Carter, artista Betty Carter e preço quarenta e nove vírgula noventa e nove. Passe esse álbum para add Album. Guarde o identificador e o erro. Encerre com log ponto Fatal se houver uma falha. Senão, imprima o identificador do novo álbum. -->

   Agora o código faz o seguinte.

   - Chama `addAlbum` com um novo álbum e atribui à variável `albID` o ID do álbum que está sendo incluído.

#### Execute o código

No terminal, dentro da pasta onde está `main.go`, execute o código.

```shell
$ go run .
Connected!
Albums found: [{1 Blue Train John Coltrane 56.99} {2 Giant Steps John Coltrane 63.99}]
Album found: {2 Giant Steps John Coltrane 63.99}
ID of added album: 5
```

<!-- fala: Com go run, espaço, ponto, a saída primeiro confirma a conexão, mostra os dois discos de John Coltrane e identifica Giant Steps na consulta pelo número dois. No fim, aparece a novidade. O álbum de Betty Carter foi inserido com o identificador cinco. -->

<a name="conclusion"></a>
## Conclusão

Parabéns! Você acaba de usar Go para realizar operações simples com um banco de dados relacional.

Veja algumas sugestões para continuar.

- Consulte o guia de acesso a dados para aprofundar os assuntos que vimos aqui apenas de passagem.
- Se está começando em Go, você vai encontrar boas práticas úteis em [Effective Go](https://go.dev/doc/effective_go) e [Como escrever código Go](https://go.dev/doc/code).
- O [Tour de Go](https://go.dev/tour/) é uma ótima introdução passo a passo aos fundamentos da linguagem.

<a name="completed_code"></a>
## Código completo

Esta seção contém o código da aplicação que você construiu neste tutorial.

```go
package main

import (
	"database/sql"
	"fmt"
	"log"
	"os"

	"github.com/go-sql-driver/mysql"
)

var db *sql.DB

type Album struct {
	ID     int64
	Title  string
	Artist string
	Price  float32
}

func main() {
	// Capture connection properties.
	cfg := mysql.NewConfig()
	cfg.User = os.Getenv("DBUSER")
	cfg.Passwd = os.Getenv("DBPASS")
	cfg.Net = "tcp"
	cfg.Addr = "127.0.0.1:3306"
	cfg.DBName = "recordings"

	// Get a database handle.
	var err error
	db, err = sql.Open("mysql", cfg.FormatDSN())
	if err != nil {
		log.Fatal(err)
	}

	pingErr := db.Ping()
	if pingErr != nil {
		log.Fatal(pingErr)
	}
	fmt.Println("Connected!")

	albums, err := albumsByArtist("John Coltrane")
	if err != nil {
		log.Fatal(err)
	}
	fmt.Printf("Albums found: %v\n", albums)

	// Hard-code ID 2 here to test the query.
	alb, err := albumByID(2)
	if err != nil {
		log.Fatal(err)
	}
	fmt.Printf("Album found: %v\n", alb)

	albID, err := addAlbum(Album{
		Title:  "The Modern Sound of Betty Carter",
		Artist: "Betty Carter",
		Price:  49.99,
	})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Printf("ID of added album: %v\n", albID)
}

// albumsByArtist queries for albums that have the specified artist name.
func albumsByArtist(name string) ([]Album, error) {
	// An albums slice to hold data from returned rows.
	var albums []Album

	rows, err := db.Query("SELECT * FROM album WHERE artist = ?", name)
	if err != nil {
		return nil, fmt.Errorf("albumsByArtist %q: %v", name, err)
	}
	defer rows.Close()
	// Loop through rows, using Scan to assign column data to struct fields.
	for rows.Next() {
		var alb Album
		if err := rows.Scan(&alb.ID, &alb.Title, &alb.Artist, &alb.Price); err != nil {
			return nil, fmt.Errorf("albumsByArtist %q: %v", name, err)
		}
		albums = append(albums, alb)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("albumsByArtist %q: %v", name, err)
	}
	return albums, nil
}

// albumByID queries for the album with the specified ID.
func albumByID(id int64) (Album, error) {
	// An album to hold data from the returned row.
	var alb Album

	row := db.QueryRow("SELECT * FROM album WHERE id = ?", id)
	if err := row.Scan(&alb.ID, &alb.Title, &alb.Artist, &alb.Price); err != nil {
		if err == sql.ErrNoRows {
			return alb, fmt.Errorf("albumsById %d: no such album", id)
		}
		return alb, fmt.Errorf("albumsById %d: %v", id, err)
	}
	return alb, nil
}

// addAlbum adds the specified album to the database,
// returning the album ID of the new entry
func addAlbum(alb Album) (int64, error) {
	result, err := db.Exec("INSERT INTO album (title, artist, price) VALUES (?, ?, ?)", alb.Title, alb.Artist, alb.Price)
	if err != nil {
		return 0, fmt.Errorf("addAlbum: %v", err)
	}
	id, err := result.LastInsertId()
	if err != nil {
		return 0, fmt.Errorf("addAlbum: %v", err)
	}
	return id, nil
}
```

<!-- fala: Vamos reunir a aplicação inteira. O pacote main importa o acesso a banco de dados, a formatação de texto, o log, o acesso às variáveis de ambiente e o driver MySQL. A variável global dê bê é um ponteiro para o handle do banco. A struct Album guarda identificação, título, artista e preço. Em main, configure a conexão com o banco recordings no endereço local, porta três mil trezentos e seis, usando o usuário e a senha do ambiente. Abra o banco com Open, teste a conexão com Ping e interrompa com uma mensagem se uma etapa falhar. Primeiro, consulte e imprima os álbuns de John Coltrane. Em seguida, busque o álbum de número dois. Por fim, insira The Modern Sound of Betty Carter, por quarenta e nove vírgula noventa e nove, e imprima o novo identificador. Cada chamada verifica o erro antes de usar o resultado. A função que busca por artista usa Query, fecha as linhas com defer, percorre os resultados com Next, preenche um álbum por vez com Scan, acrescenta cada um ao slice e confere o erro final. A busca por identificação usa Query Row e distingue a ausência de linhas de outros erros na hora do Scan. A inserção usa Exec com os três valores separados da instrução e obtém o ID com Last Insert ID. Todas as funções devolvem o resultado acompanhado de nil quando a operação dá certo. -->
