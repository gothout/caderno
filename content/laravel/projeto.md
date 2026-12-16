Ao abrir um projeto pela primeira vez, procure um ponto de entrada e siga as chamadas. Aqui vamos separar o que roda quando o servidor liga do que roda quando uma pessoa abre um livro.

## Onde tudo começa

A função `main` é a primeira função executada pelo programa. Nela, `bootstrap.Options()` monta a descrição da aplicação. `laravel.Run` recebe essa descrição e executa o comando escolhido. Sem indicar um comando, você inicia o servidor.

```go
package main

import (
    laravel "github.com/laravel/go-framework"
    "app/bootstrap"
)

func main() {
    laravel.Run(bootstrap.Options())
}
```

Um **pacote** agrupa código relacionado. A linha `package main` diz que este pacote gera um programa executável. `import` informa de onde vêm as outras funções. Em Go, uma letra maiúscula inicial em `Options` permite chamar essa função a partir de outro pacote.

## Um mapa das pastas

| Lugar | O que você encontra ali |
| --- | --- |
| `bootstrap/app.go` | Liga rotas, drivers do banco, serviços e middlewares à aplicação. |
| `routes/` | Associa caminhos e métodos aos handlers. |
| `handlers/` | Organiza as funções que recebem requisições e devolvem respostas. |
| `models/` | Define os tipos que representam os registros do banco. |
| `database/migrations/` | Guarda as mudanças que criam ou alteram tabelas. |
| `database/seeders/` | Carrega dados iniciais, por exemplo, livros de demonstração. |
| `database/factories/` | Cria dados fictícios para testes e desenvolvimento. |
| `services/` | Monta dependências da aplicação, como um cliente de outro serviço. |
| `resources/` | Contém páginas, estilos, componentes e modelos de apresentação. |
| `public/` | Guarda arquivos públicos prontos para o navegador, como imagens e CSS compilado. |
| `storage/` | Recebe arquivos produzidos durante a execução, como logs e uploads. |
| `commands/` | Reúne comandos de terminal e a agenda de tarefas. |
| `jobs/` | Define trabalhos para uma fila, como gerar uma prévia de um livro. |
| `listeners/` | Contém funções que reagem a eventos. |
| `features/` | Reúne regras para ativar funcionalidades aos poucos. |
| `tests/` | Verifica o comportamento esperado do programa. |

Esse mapa é uma convenção. Para ligar um handler a uma rota, você precisa cadastrá-lo. Criar o arquivo sozinho não registra a função.

## Configuração e dependências

`go.mod` identifica o módulo e registra dependências Go. `go.sum` ajuda a conferir a integridade das versões baixadas. `package.json` organiza scripts e dependências do front-end. O Vite prepara o JavaScript e o CSS para o navegador.

O arquivo `.env.example` mostra as configurações que precisam existir. O `.env` local guarda os valores de cada ambiente. Mantenha as chaves secretas fora do repositório e fora de `public/`.

## Um exercício de localização

Você quer adicionar um campo chamado `autor` ao livro e mostrá-lo na página. Quais arquivos procuraria?

A mudança começa com uma migração em `database/migrations/`. Atualize o tipo em `models/` e revise os dados expostos pelo handler. Mostre o novo campo em `resources/`. Para fechar, escreva um teste que leia o livro e confira o nome do autor.

Se o seu projeto tiver pastas diferentes, procure primeiro onde `bootstrap/app.go` registra a função. A [estrutura de diretórios](structure.md) mostra o código de registro em detalhes.
