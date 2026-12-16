Durante o desenvolvimento, `go run .` compila e executa o programa em uma etapa. Para abrir o programa depois sem repetir esse comando, você pode guardar o executável ou instalá-lo em uma pasta pesquisada pelo terminal.

## Compile a aplicação

Entre na pasta `hello`. Se acabou de testar a biblioteca, o caminho relativo é `../hello`.

```bash
go build
```

No Linux e macOS, execute `./hello`. No Windows, abra o PowerShell e use `.\hello.exe`. Confira se voltou o map com as mensagens. O conteúdo aleatório pode mudar a cada execução.

Se quiser escolher outro nome para o executável, use `go build -o saudacoes .` ou indique `saudacoes.exe` no Windows. Um executável é produzido para um sistema e uma arquitetura. Verifique os valores com `go env GOOS GOARCH`.

## Consulte o destino de instalação

```bash
go list -f '{{.Target}}'
go env GOBIN GOPATH
```

O primeiro comando pergunta ao Go onde ele instalaria o executável. O segundo ajuda a entender a configuração. Quando `GOBIN` está vazio e há um único `GOPATH`, o destino comum é a pasta `bin` dentro de `GOPATH`.

`PATH` é a lista de pastas em que o terminal procura executáveis. Adicione o diretório de instalação se ele ainda não estiver presente. A aula de [instalação](instalacao.md) mostra como fazer isso em uma sessão local.

## Instale e confira

Antes de instalar, confirme que não existe outro executável importante chamado `hello` nesse destino. Para usar uma pasta separada nesta experiência, um shell como Bash permite definir `GOBIN` apenas durante a chamada.

```bash
mkdir -p "$PWD/bin-estudo"
GOBIN="$PWD/bin-estudo" go install .
./bin-estudo/hello
```

Com o destino padrão configurado e livre, `go install .` instala a aplicação nele. Abra outra pasta e digite `hello` para verificar se o terminal encontra a aplicação.

## Exercício

Depois de alterar uma frase em `greetings.go`, por que o programa já instalado continua mostrando a versão anterior? Ele foi compilado antes da alteração. Execute novamente o build ou a instalação no mesmo destino e confirme qual arquivo está sendo chamado.
