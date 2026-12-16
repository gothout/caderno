Ao baixar uma biblioteca pela primeira vez, o comando Go pode conversar com um **module proxy**, um serviço que disponibiliza versões de módulos em um formato padronizado. O proxy pode servir uma cópia já armazenada sem consultar o repositório de origem a cada pedido.

## O protocolo GOPROXY

Execute `go env GOPROXY` para ver a configuração. Uma sequência frequente é `https://proxy.golang.org,direct`. O primeiro destino é um serviço de módulos públicos. A opção `direct` permite buscar no sistema de controle de versão quando as regras da lista autorizam o próximo passo.

Para um caminho e uma versão, estas respostas têm papéis diferentes.

| Final do endereço | O que o comando encontra |
| --- | --- |
| `/@v/list` | Versões identificadas por tags. |
| `/@latest` | Informações da versão mais recente indicada pelo servidor. |
| `/@v/v0.2.0.info` | Identidade e data da versão. |
| `/@v/v0.2.0.mod` | Declarações do módulo. |
| `/@v/v0.2.0.zip` | Arquivos usados para obter o código. |

O caminho e a versão seguem regras de codificação próprias, inclusive para letras maiúsculas. Prefira deixar a ferramenta construir o endereço.

## Uma consulta histórica do manual

O exemplo abaixo mostra como o conteúdo de `go.mod` pode ser consultado separadamente do código-fonte. O símbolo de dólar representa o prompt. A resposta foi registrada para uma versão específica.

```text
$ curl https://proxy.golang.org/golang.org/x/mod/@v/v0.2.0.mod
module golang.org/x/mod

go 1.12

require (
    golang.org/x/crypto v0.0.0-20191011191535-87dc89f01550
    golang.org/x/tools v0.0.0-20191119224855-298f0cb1881e
    golang.org/x/xerrors v0.0.0-20191011141410-1b5146add898
)
```

Ler o arquivo permite conhecer dependências antes de transferir todos os arquivos do projeto. O protocolo também permite um servidor estático de módulos ou um caminho de arquivo local compatível.

## Queda para o próximo destino

A vírgula avança normalmente quando o destino anterior responde com HTTP 404 ou 410. A barra vertical permite seguir também depois de outros erros. Isso faz diferença se um proxy interno aplica uma regra de acesso ou se uma falha de rede impedir a consulta.

Uma origem pode anunciar um serviço de módulos por uma tag `go-import` com o tipo `mod`. A busca direta pelo repositório segue outra forma de descoberta, mostrada na aula seguinte.

## Exercício

O primeiro servidor respondeu 403 e o próximo é público. Com destinos separados por vírgula, o comando deve tentar o segundo? Não. O primeiro servidor recusou a operação. Antes de mudar a configuração, verifique a política do projeto e se o caminho consultado é privado.
