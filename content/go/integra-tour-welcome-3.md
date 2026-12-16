O Tour também está disponível como um programa independente que você pode usar sem acesso à internet. Ele compila e executa os exemplos de código na sua máquina.

Para rodar o Tour localmente, primeiro [instale o Go](https://go.dev/doc/install). Em seguida, execute o comando abaixo.

```shell
go install golang.org/x/website/tour@latest
```

<!-- fala: No terminal, use o comando go install com o caminho do módulo do Tour que aparece na página. A indicação arroba latest no fim do comando seleciona a versão mais recente. -->

Com isso, o executável `tour` fica no diretório `bin` do seu [GOPATH](https://go.dev/cmd/go/#hdr-GOPATH_and_Modules). Quando você executa o programa `tour`, ele abre o navegador e mostra a versão local do curso.

Você também pode continuar pelo [site do Tour](https://go.dev/tour/welcome/3).
