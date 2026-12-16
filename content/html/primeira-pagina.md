Imagine uma estante de aulas em que você consegue abrir o conteúdo de hoje com um toque. Comece pela parte que funciona mesmo sem cor, animação ou conexão com a internet. Você vai descrever a página em HTML, a linguagem de marcação que organiza o conteúdo da web.

## Abra seu primeiro documento

Crie uma pasta chamada `estante`. Em um editor de texto simples, salve o seguinte conteúdo em `index.html`. Confira a extensão do arquivo e abra-o no navegador.

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Estante de estudos</title>
  </head>
  <body>
    <h1>Minha estante</h1>
    <p>Hoje vou construir minha primeira página.</p>
  </body>
</html>
```

A primeira linha ativa o modo padrão do navegador. A raiz `html` declara a língua para leitores de tela e tradutores. Em `head` ficam as informações sobre o documento, como a codificação dos acentos, a largura inicial no celular e o nome da aba. O conteúdo que você lê na tela está no `body`.

## Veja como o navegador entende a página

Uma marca de abertura, o texto e a marca de fechamento formam o elemento de título. Elementos como `meta` não recebem conteúdo interno. O navegador converte essas marcações em uma árvore de objetos, chamada DOM. Clique com o botão direito no título e escolha **Inspecionar** para ver onde ele aparece na árvore.

### Experimente e confira

Coloque “Aula de hoje” na aba e “Primeiro contato com HTML” na área visível. Tente antes de ler a solução.

Altere `title` para o primeiro texto e `h1` para o segundo. Salve, recarregue e confira os dois lugares. Se a alteração sumir quando você recarrega, provavelmente editou a árvore temporária do navegador. Repita a mudança no arquivo.
