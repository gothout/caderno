Um arquivo antigo abre direito no sistema original. Depois que você copia o conteúdo para uma página nova, a largura muda. Antes de rever o CSS, confira a primeira linha.

## Escolha o modo de padrões

```html
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Fila de leitura · Estante</title>
  <link rel="stylesheet" href="/estante.css">
  <script type="module" src="/estante.js"></script>
</head>
<body>
  <main><h1>Fila de leitura</h1></main>
</body>
</html>
```

Use o doctype curto no início. Sem ele, o navegador pode entrar em quirks mode e imitar comportamentos de páginas antigas, inclusive no cálculo das caixas. Alguns doctypes históricos ativam limited quirks, que conserva pequenas diferenças de alinhamento.

No console, `document.compatMode` vale `BackCompat` no modo antigo e `CSS1Compat` nos dois modos de padrões. Para distinguir os dois últimos, confira o doctype.

## O que fica no head

Declare a codificação nos primeiros 1.024 bytes. O título distingue abas e favoritos. O viewport informa como dimensionar a página no celular. Evite impedir o zoom. A tag `style` aceita CSS dentro do documento. Use `link` com `rel="stylesheet"` para compartilhar um arquivo entre páginas.

Um elemento `base` pode mudar a resolução de **todos** os caminhos relativos, até links com fragmento. Se uma imagem aponta para o servidor errado, consulte `document.baseURI`.

## Quando executar o script

Um script clássico externo sem atributos pode interromper a análise do HTML. Com `defer`, ele aguarda a montagem do documento e respeita a ordem dos demais scripts deferidos. Com `async`, executa quando ficar pronto. Módulos já aguardam o documento por padrão. Use `noscript` quando houver uma alternativa útil para quem está com scripts desativados.
