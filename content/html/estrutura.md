Uma pessoa que chega à sua estante pode querer pular o menu e ir direto ao assunto. Os elementos estruturais identificam essas regiões e ajudam tecnologias assistivas a navegar no documento.

## Desenhe o mapa da página

Mantenha o `head` da aula anterior. Substitua o conteúdo do `body` pelo exemplo e observe a ordem de leitura.

```html
<header>
  <p>Estante de estudos</p>
  <nav aria-label="Principal">
    <a href="#hoje">Aula de hoje</a>
    <a href="#arquivo">Arquivo</a>
  </nav>
</header>
<main>
  <h1>Meu plano semanal</h1>
  <section id="hoje">
    <h2>Hoje</h2>
    <article>
      <h3>Organização do documento</h3>
      <p>Aprenda a separar as regiões da página.</p>
    </article>
  </section>
  <section id="arquivo">
    <h2>Arquivo</h2>
    <p>Aqui vão as aulas concluídas.</p>
  </section>
</main>
<footer>Atualizado em dezembro</footer>
```

O cabeçalho apresenta a página e a navegação reúne links importantes. Mantenha um único `main` visível para o assunto central. Uma seção reúne conteúdo sobre um tema. Um artigo faz sentido mesmo se aparecer sozinho, como uma aula que você envia a um colega.

## Escolha elementos pelo significado

Uma nota lateral com material complementar cabe em `aside`. Para agrupar elementos apenas para estilização, use `div`. Uma região ganha contexto quando seu título descreve claramente o que há nela. Use `h1` para a página, `h2` para seus temas e `h3` para assuntos subordinados.

### Experimente e confira

Inclua uma sugestão de revisão que possa ser removida sem prejudicar a aula. Uma solução é colocar após o artigo, dentro da seção de hoje, `<aside><h3>Revisão</h3><p>Refaça o mapa de memória.</p></aside>`. Leia só os títulos em ordem e veja se consegue prever o conteúdo de cada parte.
