O govulncheck ajuda a encontrar e corrigir dependências vulneráveis nos seus projetos Go, com poucos alertas irrelevantes. Ele verifica se há vulnerabilidades conhecidas nas dependências do projeto e identifica se o seu código chama os trechos afetados, direta ou indiretamente.

Neste tutorial, você vai aprender a usar o govulncheck para verificar um programa simples. Também vai aprender a avaliar as vulnerabilidades e definir prioridades para corrigir primeiro as mais importantes.

Para saber mais, consulte a [documentação do govulncheck](https://pkg.go.dev/golang.org/x/vuln/cmd/govulncheck) e o [artigo sobre gerenciamento de vulnerabilidades](https://go.dev/blog/vuln) em Go.

A equipe do Go também gostaria de [ouvir seus comentários](https://go.dev/s/govulncheck-feedback).

> **Nota do Caderno** — O tutorial original usa versões antigas em um projeto isolado de demonstração. A saída reproduzida é de 2023. A base de avisos, as versões disponíveis e o formato dos relatórios mudam com o tempo. Mantenha os projetos reais atualizados e use as versões indicadas no exercício apenas nesse exemplo local.

## Pré-requisitos

- **Go.** Recomendamos usar a versão mais recente do Go para acompanhar este tutorial. Veja as instruções em [Instalação do Go](https://go.dev/doc/install).
- **Um editor de código.** Qualquer editor que você já tenha serve.
- **Um terminal de comandos.** O Go funciona bem em qualquer terminal no Linux e no Mac. No Windows, você pode usar o PowerShell ou o cmd.

O tutorial vai guiar você pelas etapas abaixo.

1. Crie um módulo Go de exemplo com uma dependência vulnerável.
2. Instale e execute o govulncheck.
3. Avalie as vulnerabilidades.
4. Atualize as dependências vulneráveis.

## Crie um módulo Go de exemplo com uma dependência vulnerável

**Passo 1.** Para começar, crie uma pasta chamada `vuln-tutorial` e inicialize um módulo Go. Se você ainda não conhece os módulos do Go, confira [go.dev/doc/tutorial/create-module](https://go.dev/doc/tutorial/create-module).

Por exemplo, a partir da sua pasta pessoal, rode os comandos a seguir.

```shell
$ mkdir vuln-tutorial
$ cd vuln-tutorial
$ go mod init vuln.tutorial
```

<!-- fala: Use mkdir para criar a pasta vuln hífen tutorial, entre nela com cê dê e execute go mod init vuln ponto tutorial. -->

**Passo 2.** Crie um arquivo chamado `main.go` dentro de `vuln-tutorial` e copie para ele o código abaixo.

```go
package main

import (
        "fmt"
        "os"

        "golang.org/x/text/language"
)

func main() {
        for _, arg := range os.Args[1:] {
                tag, err := language.Parse(arg)
                if err != nil {
                        fmt.Printf("%s: error: %v\n", arg, err)
                } else if tag == language.Und {
                        fmt.Printf("%s: undefined\n", arg)
                } else {
                        fmt.Printf("%s: tag %s\n", arg, tag)
                }
        }
}
```

<!-- fala: No pacote main, importe éfe eme tê, ó ésse e o pacote language de golang ponto org barra xis barra text. Na função main, percorra os argumentos da linha de comando a partir do índice um, pulando o nome do programa. Para cada argumento, chame language ponto Parse. Se houver um erro, imprima o argumento e o erro. Se a tag for indefinida, imprima o argumento e a palavra undefined. Caso contrário, imprima o argumento e a tag identificada. -->

Esse programa de exemplo recebe uma lista de identificadores de idioma, as *language tags*, como argumentos da linha de comando. Para cada tag, imprime uma mensagem informando se conseguiu interpretá-la, se a tag está indefinida ou se houve um erro durante a análise.

**Passo 3.** Execute `go mod tidy`. Esse comando vai preencher o arquivo `go.mod` com todas as dependências exigidas pelo código que você acrescentou a `main.go` na etapa anterior.

Na pasta `vuln-tutorial`, execute o comando abaixo.

```shell
$ go mod tidy
```

<!-- fala: Digite go mod tidy. -->

Você deve ver uma saída como esta.

```text
go: finding module for package golang.org/x/text/language
go: downloading golang.org/x/text v0.9.0
go: found golang.org/x/text/language in golang.org/x/text v0.9.0
```

<!-- fala: O Go procura o módulo do pacote language, baixa a versão zero ponto nove ponto zero do módulo text e confirma que encontrou o pacote nessa versão. -->

**Passo 4.** Abra o arquivo `go.mod` e verifique se ele está assim.

```text
module vuln.tutorial

go 1.20

require golang.org/x/text v0.9.0
```

<!-- fala: O módulo se chama vuln ponto tutorial. O exemplo indica Go um ponto vinte e registra com require a dependência de golang ponto org barra xis barra text na versão zero ponto nove ponto zero. -->

**Passo 5.** No módulo de exemplo, volte `golang.org/x/text` para a versão v0.3.5, que contém vulnerabilidades conhecidas. Execute o comando a seguir.

```shell
$ go get golang.org/x/text@v0.3.5
```

<!-- fala: Neste exercício isolado, execute go get com o caminho golang ponto org barra xis barra text, arroba vê zero ponto três ponto cinco. -->

Você deve ver esta saída.

```text
go: downgraded golang.org/x/text v0.9.0 => v0.3.5
```

<!-- fala: O terminal confirma que o módulo text voltou da versão zero ponto nove ponto zero para a versão zero ponto três ponto cinco. -->

Agora o arquivo `go.mod` deve ter o seguinte conteúdo.

```text
module vuln.tutorial

go 1.20

require golang.org/x/text v0.3.5
```

<!-- fala: O nome do módulo e a versão do Go continuam iguais. A linha require agora informa que text está na versão zero ponto três ponto cinco. -->

Vamos ver o govulncheck em ação.

## Instale e execute o govulncheck

**Passo 6.** Instale o govulncheck com o comando `go install`.

```shell
$ go install golang.org/x/vuln/cmd/govulncheck@latest
```

<!-- fala: Execute go install com o caminho golang ponto org barra xis barra vuln barra cê eme dê barra govulncheck, arroba latest. O sufixo latest pede a versão mais recente. -->

**Passo 7.** Na pasta que você quer analisar, neste caso `vuln-tutorial`, execute o comando abaixo.

```shell
$ govulncheck ./...
```

<!-- fala: Execute govulncheck, espaço, ponto, barra, três pontos. Assim você inclui os pacotes do projeto de exemplo. -->

Você deve ver uma saída como esta.

```text
govulncheck is an experimental tool. Share feedback at https://go.dev/s/govulncheck-feedback.

Using go1.20.3 and govulncheck@v0.0.0 with
vulnerability data from https://vuln.go.dev (last modified 2023-04-18 21:32:26 +0000 UTC).

Scanning your code and 46 packages across 1 dependent module for known vulnerabilities...
Your code is affected by 1 vulnerability from 1 module.

Vulnerability #1: GO-2021-0113
  Due to improper index calculation, an incorrectly formatted
  language tag can cause Parse to panic via an out of bounds read.
  If Parse is used to process untrusted user inputs, this may be
  used as a vector for a denial of service attack.

  More info: https://pkg.go.dev/vuln/GO-2021-0113

  Module: golang.org/x/text
    Found in: golang.org/x/text@v0.3.5
    Fixed in: golang.org/x/text@v0.3.7

    Call stacks in your code:
      main.go:12:29: vuln.tutorial.main calls golang.org/x/text/language.Parse

=== Informational ===

Found 1 vulnerability in packages that you import, but there are no call
stacks leading to the use of this vulnerability. You may not need to
take any action. See https://pkg.go.dev/golang.org/x/vuln/cmd/govulncheck
for details.

Vulnerability #1: GO-2022-1059
  An attacker may cause a denial of service by crafting an
  Accept-Language header which ParseAcceptLanguage will take
  significant time to parse.
  More info: https://pkg.go.dev/vuln/GO-2022-1059
  Found in: golang.org/x/text@v0.3.5
  Fixed in: golang.org/x/text@v0.3.8
```

<!-- fala: O relatório do exemplo identifica as versões do Go e da ferramenta e a data da base de vulnerabilidades. Ele examina o código e quarenta e seis pacotes de um módulo. Aponta uma vulnerabilidade que afeta o programa, identificada como Go dois mil e vinte e um, zero um um três. A chamada parte da função main e chega a Parse, no pacote language. A versão corrigida é a zero ponto três ponto sete. O segundo aviso, Go dois mil e vinte e dois, um zero cinco nove, é informativo. Está no mesmo módulo, mas não há um caminho de chamadas do exemplo até a função afetada. A correção desse segundo aviso veio na versão zero ponto três ponto oito. -->

### Interprete a saída

*Nota* — Se você não estiver usando a versão mais recente do Go, podem aparecer outras vulnerabilidades na biblioteca padrão.

O código é afetado por uma vulnerabilidade, [GO-2021-0113](https://pkg.go.dev/vuln/GO-2021-0113), porque chama diretamente a função `Parse` de `golang.org/x/text/language` em uma versão vulnerável, a v0.3.5.

Existe outra vulnerabilidade, [GO-2022-1059](https://pkg.go.dev/vuln/GO-2022-1059), na versão v0.3.5 do módulo `golang.org/x/text`. Porém, o relatório a classifica como “Informational”, ou seja, um aviso informativo, porque o código não chama nenhuma das funções afetadas, nem direta nem indiretamente.

Agora vamos avaliar essas vulnerabilidades e decidir o que fazer.

### Avalie as vulnerabilidades

**a. Avalie as vulnerabilidades.**

Primeiro, leia a descrição e determine se a vulnerabilidade realmente se aplica ao seu código e à situação de uso. Se precisar de mais informações, acesse o link **More info**.

Segundo a descrição, a vulnerabilidade GO-2021-0113 pode provocar um *panic* quando `Parse` processa entradas de usuários que não são de confiança. Vamos supor que nosso programa precise lidar com entradas não confiáveis e que a indisponibilidade do serviço seja uma preocupação. Nesse caso, a vulnerabilidade provavelmente se aplica.

É pouco provável que GO-2022-1059 afete o nosso código, porque ele não chama nenhuma das funções vulneráveis mencionadas naquele relatório.

**b. Decida o que fazer.**

Temos algumas opções para mitigar GO-2021-0113.

- **Opção 1. Atualizar para uma versão corrigida.** Se já houver correção, podemos eliminar a versão vulnerável da dependência atualizando o módulo para uma versão com a correção.
- **Opção 2. Parar de usar os símbolos vulneráveis.** Podemos remover do nosso código todas as chamadas à função afetada. Para isso, precisaríamos encontrar uma alternativa ou implementar a funcionalidade por conta própria.

Neste caso, já existe uma correção, e a função `Parse` é essencial para o programa. A atualização indicada em “Fixed in” para essa vulnerabilidade é a v0.3.7.

Decidimos dar prioridade menor à correção do aviso informativo GO-2022-1059. Mas ele afeta o mesmo módulo de GO-2021-0113 e a versão com a respectiva correção é a v0.3.8. Por isso, podemos resolver os dois avisos de uma só vez atualizando para a v0.3.8.

## Atualize as dependências vulneráveis

Felizmente, atualizar dependências vulneráveis é bem simples.

**Passo 8.** Atualize `golang.org/x/text` para a versão v0.3.8.

```shell
$ go get golang.org/x/text@v0.3.8
```

<!-- fala: No módulo de exemplo, use go get com o caminho de golang ponto org barra xis barra text, arroba vê zero ponto três ponto oito. -->

Você deve ver esta saída.

```text
go: upgraded golang.org/x/text v0.3.5 => v0.3.8
```

<!-- fala: O Go confirma que atualizou o módulo text da versão zero ponto três ponto cinco para a versão zero ponto três ponto oito. -->

Também poderíamos ter escolhido `latest` ou qualquer outra versão posterior à v0.3.8.

**Passo 9.** Agora execute o govulncheck novamente.

```shell
$ govulncheck ./...
```

<!-- fala: Repita govulncheck, espaço, ponto, barra, três pontos, na pasta do projeto de exemplo. -->

Agora a saída será parecida com esta.

```text
govulncheck is an experimental tool. Share feedback at https://go.dev/s/govulncheck-feedback.

Using go1.20.3 and govulncheck@v0.0.0 with
vulnerability data from https://vuln.go.dev (last modified 2023-04-06 19:19:26 +0000 UTC).

Scanning your code and 46 packages across 1 dependent module for known vulnerabilities...
No vulnerabilities found.
```

<!-- fala: No relatório histórico do exemplo, a ferramenta examina de novo o código e os quarenta e seis pacotes de um módulo. A mensagem final diz que não encontrou vulnerabilidades. -->

Por fim, o govulncheck confirma que não encontrou vulnerabilidades nessa verificação.

Verificar regularmente as dependências com o comando `govulncheck` ajuda a proteger o código do seu projeto, pois permite identificar as vulnerabilidades, definir prioridades e aplicar as correções.
