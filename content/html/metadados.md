Quando há várias aulas abertas em abas, o título ajuda você a retornar ao ponto certo. A ordem de carregamento dos estilos e scripts também determina quando a página fica legível e interativa.

## Prepare uma aula para ser encontrada

Substitua o cabeçalho do arquivo de uma aula por este trecho. Os nomes dos arquivos são relativos à pasta da aula.

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Formulários em HTML | Estante</title>
  <meta name="description"
        content="Pratique uma busca com rótulos, filtros e envio pela URL.">
  <link rel="stylesheet" href="../estilo.css">
  <script type="module" src="../aulas.js"></script>
</head>
```

Coloque a informação mais específica no começo do título. A descrição pode ajudar mecanismos de busca a escolher um trecho da página. O navegador descobre a folha de estilos cedo e pode carregá-la antes da primeira pintura.

## Observe as requisições

Abra a aba Rede nas ferramentas do navegador e atualize. Os arquivos CSS e JavaScript ainda podem estar ausentes. Crie-os na pasta raiz da estante. Em `estilo.css`, escreva `body { color: navy; }`. Em `aulas.js`, escreva `console.log(document.title)`.

Módulos executam após a análise do documento por padrão. Para testá-los, sirva a pasta com um servidor HTTP local. Em um terminal, entre na pasta da estante e, se tiver Python 3, rode o comando abaixo. Abra o endereço local na porta 8080 e entre na aula. Pressione Ctrl e C no terminal para encerrar.

```shell
python3 -m http.server 8080 --bind 127.0.0.1
```

### Experimente e confira

Mova a aula para a raiz da estante e ajuste as referências. Retire `../` dos dois caminhos. Recarregue e confira se aparece o título da aba no console e se o texto está azul.
