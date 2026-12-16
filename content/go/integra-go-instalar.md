Siga as etapas desta página para baixar o Go e instalá-lo em poucos minutos.

Para outras formas de instalação, consulte também os tópicos a seguir.

- [Como gerenciar instalações do Go](https://go.dev/doc/manage-install) explica como manter várias versões e como desinstalar o Go.
- [Como instalar o Go a partir do código-fonte](https://go.dev/doc/install/source) ensina a obter os arquivos do projeto, compilar o Go no seu computador e executá-lo.

[Baixar o Go](https://go.dev/dl/)

<a name="install"></a>
## Instalação do Go

Escolha o sistema operacional do seu computador e siga as instruções correspondentes.

<a name="linux"></a>
### Linux

1. Se já houver uma instalação em `/usr/local/go`, remova essa pasta antes de começar. Em seguida, extraia o arquivo que acabou de baixar em `/usr/local`. Isso cria uma nova árvore de diretórios em `/usr/local/go`.

   > **Nota do Caderno** — O primeiro comando apaga a pasta indicada, inclusive o que estiver dentro dela. Antes de executá-lo, confirme que a pasta é a instalação antiga do Go e guarde qualquer arquivo que queira preservar. O exemplo é para Linux AMD64. Ajuste o nome do arquivo para a versão e a arquitetura que você baixou.

   ```shell
   rm -rf /usr/local/go && tar -C /usr/local -xzf go1.27.5.linux-amd64.tar.gz
   ```

   <!-- fala: A primeira parte usa o comando de remoção recursiva na pasta do Go, dentro de usr, local. Só se ela for bem sucedida, o comando tar descompacta o pacote do Linux, neste caso a versão um ponto vinte e sete ponto cinco, na pasta local. -->

   Talvez seja preciso executar cada comando separadamente, com as permissões necessárias, como `root` ou por meio de `sudo`.

   **Não extraia o arquivo por cima de uma árvore que já exista em `/usr/local/go`.** Misturar os arquivos dessa forma pode deixar a instalação do Go com defeito.

2. Acrescente `/usr/local/go/bin` à variável de ambiente `PATH`.

   Para isso, inclua a linha abaixo em `$HOME/.profile` ou, para que a mudança valha para todo o sistema, em `/etc/profile`.

   ```shell
   export PATH=$PATH:/usr/local/go/bin
   ```

   <!-- fala: Use export para manter o conteúdo atual de Path e acrescentar, depois de dois pontos, a pasta bin da instalação do Go. -->

   **Observação.** Uma mudança no arquivo de perfil pode só entrar em vigor no próximo login. Para aplicá-la de imediato, execute os comandos diretamente no shell ou peça ao shell para ler o perfil com um comando como `source $HOME/.profile`.

3. Acrescente também `$HOME/go/bin`, a pasta padrão dos executáveis do Go, ao `PATH`. Assim, você pode usar as ferramentas instaladas com `go install`.

   Inclua esta linha em `$HOME/.profile` ou `$HOME/.bashrc`.

   ```shell
   export PATH="$PATH:$(go env GOPATH)/bin"
   ```

   <!-- fala: Aqui, go env Go Path informa onde fica a área de trabalho. O shell acrescenta a subpasta bin desse caminho ao Path que você já usava. -->

   Reinicie todas as sessões de terminal que estiverem abertas para aplicar as alterações.

4. Para verificar a instalação, abra um terminal e execute o comando a seguir.

   ```shell
   go version
   ```

   <!-- fala: Digite go version e pressione Enter. -->

   Confirme se o comando mostra a versão do Go que você instalou.

<a name="mac"></a>
### Mac

1. Abra o pacote que baixou e siga as instruções do instalador.

   O pacote instala a distribuição do Go em `/usr/local/go`. Ele também cria o arquivo `/etc/paths.d/go` para incluir o diretório `/usr/local/go/bin` na variável de ambiente `PATH`.

2. Inclua `$HOME/go/bin`, o caminho padrão dos executáveis do Go, no `PATH` para usar as ferramentas instaladas com `go install`.

   Acrescente esta linha a `~/.zshrc` ou a `~/.bash_profile`.

   ```shell
   export PATH="$PATH:$(go env GOPATH)/bin"
   ```

   <!-- fala: O comando export mantém o caminho anterior e acrescenta a pasta bin encontrada a partir do resultado de go env Go Path. -->

   Reinicie as sessões de terminal abertas para que a alteração entre em vigor.

3. Para verificar a instalação, abra uma nova sessão de terminal e digite o comando abaixo.

   ```shell
   go version
   ```

   <!-- fala: Execute go version nessa sessão nova. -->

   Confira se a saída mostra a versão instalada do Go.

<a name="windows"></a>
### Windows

1. Abra o arquivo MSI que baixou e siga as instruções para instalar o Go.

   Por padrão, o instalador coloca o Go em `Program Files` ou `Program Files (x86)`. Se precisar, escolha outra pasta. Quando terminar, feche e abra de novo todas as janelas do Prompt de Comando que já estavam abertas. Assim, elas passam a reconhecer as mudanças feitas pelo instalador nas variáveis de ambiente.

2. Verifique se o Go foi instalado.

   1. No Windows, clique no menu **Iniciar**.
   2. Na caixa de pesquisa, digite `cmd` e pressione **Enter**.
   3. Na janela do Prompt de Comando que se abrir, execute o comando abaixo.

      ```shell
      go version
      ```

      <!-- fala: No Prompt de Comando, digite go version e pressione Enter. -->

   4. Confira se a versão instalada do Go aparece na saída.

<a name="code"></a>
## Tudo pronto!

Siga o [tutorial Primeiros passos](https://go.dev/doc/tutorial/getting-started) para escrever um programa simples em Go. Você leva cerca de dez minutos para concluir o tutorial.
