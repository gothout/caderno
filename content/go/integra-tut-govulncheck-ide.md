[Voltar para a seção de segurança do Go](https://go.dev/security)

Com a extensão Go do Visual Studio Code, você pode verificar se há vulnerabilidades no próprio código sem sair do editor.

**Nota** — Para entender a correção mostrada nas imagens abaixo, veja o [tutorial de govulncheck](https://go.dev/doc/tutorial/govulncheck).

## Pré-requisitos

- **Go.** Recomendamos usar a versão mais recente do Go para acompanhar este tutorial. Veja as instruções em [Instalação do Go](https://go.dev/doc/install).
- **VS Code**, atualizado para a versão mais recente. [Baixe aqui](https://code.visualstudio.com/). Também é possível usar o Vim. Confira [as instruções específicas](https://go.dev/security/vuln/editor#editor-specific-instructions). Este tutorial se concentra no VS Code Go.
- **A extensão Go para VS Code**, disponível para [download aqui](https://marketplace.visualstudio.com/items?itemName=golang.go).
- **Ajustes específicos do editor.** Antes de reproduzir os resultados a seguir, você precisa alterar as configurações da sua IDE de acordo com [estas orientações](https://go.dev/security/vuln/editor#editor-specific-instructions).

## Como verificar vulnerabilidades com o VS Code Go

**Passo 1.** Execute o comando `Go: Toggle Vulncheck`.

O comando [Toggle Vulncheck](https://github.com/golang/vscode-go/wiki/Commands#go-toggle-vulncheck) exibe a análise de vulnerabilidades de todas as dependências listadas nos seus módulos. Para usá-lo, abra a [paleta de comandos](https://code.visualstudio.com/docs/getstarted/userinterface#_command-palette) da IDE com `Ctrl+Shift+P` no Linux ou Windows ou `Cmd+Shift+P` no macOS e execute `Go: Toggle Vulncheck`. No arquivo `go.mod`, você vai ver os diagnósticos das dependências vulneráveis usadas direta e indiretamente pelo seu código.

![Paleta de comandos do VS Code com Go: Toggle Vulncheck selecionado.](./biblioteca/go/editor_tutorial_1.png)

**Nota** — Para reproduzir este tutorial no seu editor, copie o código abaixo para o arquivo `main.go` do exemplo.

```go
// This program takes language tags as command-line
// arguments and parses them.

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

<!-- fala: O programa recebe identificadores de idioma como argumentos da linha de comando. No pacote main, importe éfe eme tê, ó ésse e o pacote language de golang ponto org barra xis barra text. A função main percorre os argumentos a partir do índice um, chama language ponto Parse para cada um e verifica o resultado. Se houver erro, imprime o argumento e o erro. Se a tag for indefinida, imprime o argumento e a palavra undefined. Nos demais casos, imprime o argumento e a tag obtida. -->

Em seguida, confira se o arquivo `go.mod` desse programa está assim.

```text
module module1

go 1.18

require golang.org/x/text v0.3.5
```

<!-- fala: No projeto isolado da demonstração, o nome do módulo é module um. O arquivo informa Go um ponto dezoito e usa a versão antiga zero ponto três ponto cinco de golang ponto org barra xis barra text para mostrar o alerta do editor. -->

Agora execute `go mod tidy` para garantir que `go.sum` esteja atualizado.

**Passo 2.** Execute o govulncheck por meio de uma ação de código.

Usar uma *code action* para executar o govulncheck permite se concentrar nas dependências que seu código realmente chama. O VS Code indica essas ações com ícones de lâmpada. Passe o ponteiro sobre a dependência em questão para ver informações sobre a vulnerabilidade. Depois, selecione **Quick Fix** para abrir o menu de opções. Escolha **run govulncheck to verify**. O terminal vai mostrar a saída do govulncheck referente a essa verificação.

![Menu Quick Fix com a ação de executar o govulncheck para verificar a dependência.](./biblioteca/go/editor_tutorial_2.png)

![Terminal do VS Code Go com a saída do govulncheck e a indicação da chamada afetada.](./biblioteca/go/editor_tutorial_3.png)

**Passo 3.** Passe o ponteiro sobre uma dependência listada em `go.mod`.

Você também pode consultar o resultado do govulncheck sobre uma dependência específica passando o ponteiro sobre ela no arquivo `go.mod`. Para uma consulta rápida, essa opção é ainda mais eficiente do que usar uma ação de código.

![Informações sobre vulnerabilidades que aparecem ao passar o ponteiro sobre a dependência no go.mod.](./biblioteca/go/editor_tutorial_4.png)

**Passo 4.** Atualize a dependência para uma versão com a correção indicada em **Fixed in**.

As ações de código também permitem atualizar rapidamente a dependência para uma versão que corrige a vulnerabilidade. Para isso, selecione a opção **Upgrade** no menu de ações de código.

![Menu de ações de código com a opção Upgrade to Latest para atualizar a versão da dependência.](./biblioteca/go/editor_tutorial_5.png)

## Recursos adicionais

- Consulte [esta página](https://go.dev/security/vuln/editor) para saber mais sobre a verificação de vulnerabilidades na IDE. A seção [Notas e ressalvas](https://go.dev/security/vuln/editor#notes-and-caveats), em particular, aborda casos especiais em que a análise pode ser mais complexa do que no exemplo acima.
- A [Go Vulnerability Database](https://pkg.go.dev/vuln/), a base de vulnerabilidades do Go, reúne informações de várias fontes e também relatos enviados diretamente por responsáveis por pacotes Go à equipe de segurança do projeto.
- A página [Gerenciamento de vulnerabilidades no Go](https://go.dev/security/vuln/) apresenta uma visão geral da arquitetura do Go para detectar, comunicar e gerenciar vulnerabilidades.
