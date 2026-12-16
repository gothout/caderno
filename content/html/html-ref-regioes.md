O leitor de tela permite saltar entre regiões e títulos. O teste mais útil é listar os títulos sem o restante do conteúdo. Você consegue dizer onde está o assunto que procurava?

## Uma página com dois menus

```html
<a href="#texto">Ir para o conteúdo</a>
<header>
  <nav aria-label="Site"><a href="/">Início</a></nav>
  <search><form action="/buscar">
    <label>Pesquisar <input name="q" type="search"></label>
  </form></search>
</header>
<main id="texto">
  <article>
    <hgroup><h1>Go no dia a dia</h1><p>Uma série de estudos</p></hgroup>
    <nav aria-label="Capítulos"><a href="#erros">Erros</a></nav>
    <section id="erros"><h2>Erros</h2><p>Comece pelo retorno.</p></section>
  </article>
  <aside><h2>Outras leituras</h2><a href="/testes">Testes</a></aside>
</main>
<footer><address>Equipe da Estante</address></footer>
```

Mantenha um único `main` visível. Um `article` faz sentido por conta própria, como uma publicação que você compartilharia separadamente. Uma `section` reúne um tema e normalmente merece um título. Se só precisa de uma caixa para aplicar CSS, use `div`.

## Monte a hierarquia

Escolha o nível de `h1` a `h6` pelo encaixe das seções. Um capítulo com `h2` pode conter dois assuntos com `h3`. Ajuste o tamanho da letra no CSS. Dentro de `hgroup`, reserve o título para o nome e os parágrafos para subtítulos ou chamadas.

Use `nav` nos conjuntos principais de navegação e nomes diferentes quando houver mais de um. `search` delimita uma busca, enquanto `aside` abriga conteúdo complementar. Um artigo pode ter seu próprio `header` e `footer`. O contato em `address` se refere ao artigo mais próximo ou, fora dele, ao documento.
