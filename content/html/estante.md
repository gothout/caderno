Agora reúna a estrutura, os controles e os textos em uma página que servirá de base para CSS e JavaScript. Guarde os exercícios anteriores em arquivos próprios e use este documento como o novo `index.html`.

## Monte a primeira versão

```html
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Minha estante</title>
  <link rel="stylesheet" href="./estilo.css">
</head>
<body>
  <header class="topo">
    <strong>Estante</strong>
    <a href="#catalogo">Ir às aulas</a>
  </header>
  <main>
    <h1>Minha estante</h1>
    <form id="filtros" method="get">
      <label for="termo">Buscar aula</label>
      <input id="termo" type="search" name="q">
      <button type="submit">Buscar</button>
    </form>
    <section id="catalogo">
      <h2>Aulas</h2>
      <p id="aviso" role="status"></p>
      <ul class="grade" id="aulas">
        <li>
          <article>
            <h3>HTML e estrutura</h3>
            <p>15 minutos</p>
            <a href="./aulas/html.html">Estudar HTML</a>
          </article>
        </li>
        <li>
          <article>
            <h3>CSS e leitura</h3>
            <p>20 minutos</p>
            <a href="./aulas/css.html">Estudar CSS</a>
          </article>
        </li>
      </ul>
    </section>
  </main>
</body>
</html>
```

Crie os dois arquivos indicados pelos links com a estrutura da primeira aula. Inclua em cada um o título específico, uma anotação e um link de volta. O campo de pesquisa já envia a consulta pela URL. Na trilha de JavaScript, você aprenderá a ler o termo e a atualizar os resultados. A região de status permitirá anunciar a contagem.

## Faça uma revisão funcional

Abra o índice em uma janela estreita. Entre nas duas aulas, volte à estante, procure por um termo e abra a página apenas com o teclado. Cada link precisa levar ao destino prometido mesmo sem estilos.

### Experimente e confira

Acrescente JavaScript ao catálogo sem alterar os títulos das outras aulas. Uma solução é criar `aulas/js.html` e inserir um terceiro `li` contendo um artigo com `h3`, duração e um link para `./aulas/js.html`. Se os três links abrirem documentos com títulos distintos e caminhos de volta, você já tem uma estante navegável.
