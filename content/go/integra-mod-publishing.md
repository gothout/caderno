Para disponibilizar um módulo a outros desenvolvedores, publique-o de modo que as ferramentas do Go consigam encontrá-lo. Depois da publicação, quem importar os pacotes do módulo poderá resolver essa dependência executando comandos como `go get`.

> **Observação.** Depois de publicar uma versão do módulo com uma tag, não altere essa versão. Quando alguém usa seu módulo, as ferramentas do Go autenticam o módulo baixado comparando-o com a primeira cópia obtida. Se houver diferença entre as duas, as ferramentas retornarão um erro de segurança. Se precisar mudar o código de uma versão já publicada, publique uma nova versão.

**Veja também**

* Para uma visão geral do desenvolvimento de módulos, consulte [Como desenvolver e publicar módulos](https://go.dev/doc/modules/developing).
* Para conhecer as principais etapas do desenvolvimento de módulos, inclusive a publicação, consulte o [fluxo de lançamento e versionamento de módulos](https://go.dev/doc/modules/release-workflow).

## Etapas da publicação

Siga as etapas abaixo para publicar um módulo.

1. Abra o terminal e entre no diretório raiz do módulo no repositório local.

2. Execute `go mod tidy` para remover as dependências que o módulo possa ter acumulado e que já não sejam necessárias.

   ```shell
   $ go mod tidy
   ```

   <!-- fala: Execute go mod tidy na raiz do módulo para colocar a lista de dependências em ordem antes do lançamento. -->

3. Execute `go test ./...` uma última vez para conferir se tudo funciona. Esse comando executa os testes unitários que você escreveu usando o framework de testes do Go.

   ```shell
   $ go test ./...
   ok      example.com/mymodule       0.015s
   ```

   <!-- fala: Execute go test seguido de espaço, ponto, barra e três pontos. Esse padrão inclui os pacotes do diretório atual e dos subdiretórios. No exemplo, a saída mostra ok para example ponto com, barra, mymodule, com duração de quinze milissegundos. -->

4. Marque o projeto com uma tag que contenha o novo número de versão usando o comando `git tag`.

   Escolha um número de versão que indique aos usuários a natureza das mudanças desse lançamento. Saiba mais em [Como numerar as versões de um módulo](https://go.dev/doc/modules/version-numbers).

   ```shell
   $ git commit -m "mymodule: changes for v0.1.0"
   $ git tag v0.1.0
   ```

   <!-- fala: Primeiro, git commit com a opção menos m registra uma mensagem que identifica as alterações de mymodule para a versão v zero ponto um ponto zero. Depois, git tag seguido de v zero ponto um ponto zero marca esse commit com o número da nova versão. -->

5. Envie a nova tag ao repositório de origem.

   ```shell
   $ git push origin v0.1.0
   ```

   <!-- fala: Execute git push origin seguido do nome da tag, v zero ponto um ponto zero. Isso envia a tag ao repositório remoto chamado origin. -->

6. Para disponibilizar o módulo, execute o [comando `go list`](https://go.dev/cmd/go/#hdr-List_packages_or_modules). Assim, você solicita ao Go que atualize o índice de módulos com as informações do módulo que está publicando.

   Antes do comando, inclua uma atribuição que defina a variável de ambiente `GOPROXY` com o endereço de um proxy do Go. Isso garante que a solicitação chegue ao proxy.

   ```shell
   $ GOPROXY=proxy.golang.org go list -m example.com/mymodule@v0.1.0
   ```

   <!-- fala: Na mesma linha, defina GOPROXY como proxy ponto golang ponto org e depois execute go list com a opção menos m. O argumento é example ponto com, barra, mymodule, arroba v zero ponto um ponto zero. A consulta leva essa versão ao conhecimento do proxy. -->

Quem tiver interesse no seu módulo importa um pacote dele e executa o [comando `go get`](https://go.dev/ref/mod#go-get), como faria com qualquer outro módulo. É possível executar o [comando `go get`](https://go.dev/ref/mod#go-get) para obter as versões mais recentes ou informar uma versão específica, como neste exemplo.

```shell
$ go get example.com/mymodule@v0.1.0
```

<!-- fala: Para obter exatamente a versão que acabamos de publicar, execute go get com example ponto com, barra, mymodule, arroba v zero ponto um ponto zero. -->
