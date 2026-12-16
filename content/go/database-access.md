Vamos montar um catálogo de discos de jazz em MySQL. O primeiro pedido é encontrar todos os álbuns de John Coltrane. O segundo é buscar o álbum de número dois. Por fim, vamos cadastrar um disco de Betty Carter e descobrir qual número o banco atribuiu ao novo registro.

## Prepare uma base de estudos

Use uma instância local de MySQL e uma conta de estudos com permissão para criar e consultar dados nessa base. No cliente SQL, crie o banco vazio `recordings`. Se já existir um banco com esse nome, escolha um nome novo e altere também `cfg.DBName` no programa. O exercício insere registros a cada execução.

```sql
CREATE DATABASE recordings;
USE recordings;
```

Execute o script a seguir nesse banco. Cada linha representa um álbum. A coluna `id` é a chave primária e o próprio banco gera seu valor.

```sql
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

Verifique o resultado com `SELECT * FROM album ORDER BY id;`. Você deve ver quatro linhas. Guarde a ordem das colunas. Ela será importante quando lermos os resultados em Go.

## Da aplicação até o banco

O package `database/sql` fornece uma API comum para consultas. O **driver** é a biblioteca que sabe conversar com um banco específico. O exemplo usa `github.com/go-sql-driver/mysql`. Prepare o projeto em uma pasta nova.

```bash
mkdir data-access
cd data-access
go mod init example/data-access
go get github.com/go-sql-driver/mysql
```

O programa lê a conta e a senha das variáveis de ambiente `DBUSER` e `DBPASS`. No Bash, você pode informá-las para a sessão atual sem escrever a senha no histórico do terminal.

```bash
read -r -p 'Usuário do MySQL local: ' DBUSER
read -r -s -p 'Senha: ' DBPASS
echo
export DBUSER DBPASS
```

O driver monta uma **DSN**, texto que reúne os dados de conexão. Evite imprimi-la em logs ou salvá-la em arquivos do projeto. `sql.Open` cria um `*sql.DB`, que administra um conjunto reutilizável de conexões chamado **connection pool**. A chamada `Ping` verifica a comunicação com o MySQL.

## Três operações para acompanhar no código

1. Em `albumsByArtist`, `Query` prepara uma sequência de resultados. `Next` avança uma linha e `Scan` copia as colunas para os endereços dos campos da struct. `defer rows.Close()` garante a liberação dos recursos nas saídas antecipadas. `rows.Err()` revela falhas ocorridas durante a leitura.
2. Em `albumByID`, `QueryRow` espera no máximo uma linha útil. Verifique o erro que `Scan` devolve. `sql.ErrNoRows` significa que a consulta terminou sem encontrar o álbum.
3. Em `addAlbum`, `Exec` executa a inserção sem esperar linhas de resposta. No MySQL, `LastInsertId` pode devolver o número gerado. Esse recurso depende do driver.

Em todas as operações, o ponto de interrogação representa um parâmetro. O valor segue separado do comando SQL. Assim um título com apóstrofo continua sendo tratado como dado.

## Programa completo

Salve o exemplo do tutorial em `main.go`. Leia primeiro a função `main` para entender a sequência de chamadas. Volte às demais funções quando quiser acompanhar uma consulta.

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

Rode `go run .`. Esta é uma saída possível para o banco recém-criado. Sem `ORDER BY`, a ordem das linhas pode variar.

```text
$ go run .
Connected!
Albums found: [{1 Blue Train John Coltrane 56.99} {2 Giant Steps John Coltrane 63.99}]
Album found: {2 Giant Steps John Coltrane 63.99}
ID of added album: 5
```

Um erro de conexão antes da palavra `Connected!` pede que você confira se o servidor está ativo em `127.0.0.1:3306` e se a conta tem acesso à base. Se a conexão funcionar e a leitura falhar, compare a ordem e o tipo das colunas com os destinos de `Scan`.

## Exercício resolvido

Como garantir que John Coltrane apareça com os álbuns em ordem de cadastro, mesmo que a tabela receba uma coluna extra? Substitua a chamada de `Query` em `albumsByArtist` pela consulta abaixo.

```go
rows, err := db.Query(
    "SELECT id, title, artist, price FROM album WHERE artist = ? ORDER BY id",
    name,
)
```

A lista de colunas agora coincide explicitamente com os quatro argumentos de `Scan`. Teste também um nome ausente. A consulta com `Query` devolve uma sequência vazia. Já a busca por um único ID ausente produz `sql.ErrNoRows` no `Scan`.

Para lidar com preços reais, defina uma representação exata, como centavos inteiros, pois o `float32` deste exemplo pode arredondar valores. Em um serviço de longa duração, passe o banco a quem precisa dele, feche-o ao encerrar o serviço e estabeleça prazos para as consultas. A próxima aula mostra como fazer isso com [context e transações](transacoes.md).
