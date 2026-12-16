O texto “12 de abril” fica ambíguo quando a página apresenta várias datas. Uma propriedade no contexto de um item dá nome ao papel daquele valor.

```html
<article itemscope itemtype="https://schema.org/Book">
  <h2 itemprop="name">A biblioteca do bairro</h2>
  <p itemprop="author" itemscope itemtype="https://schema.org/Person">
    Por <span itemprop="name">Luana Costa</span>
  </p>
  <time itemprop="datePublished" datetime="2026-04-12">12 de abril de 2026</time>
  <p>Cadastro revisado em <time datetime="2026-05-20">20 de maio</time>.</p>
</article>
```

## Onde começa e termina um item

`itemscope` cria um item e `itemtype` indica o vocabulário. Uma propriedade `itemprop` pertence ao item que a envolve. No exemplo, o segundo `name` representa o nome da autora, porque a região da autora abriu um item próprio. O livro continua com seu título.

O valor pode vir de um atributo específico. Em `time`, a data pode vir de `datetime`. Em um link, o endereço vem de `href`. Para um `span`, o texto costuma ser o valor que interessa.

## Dados fora do bloco

Quando o vocabulário admitir, `itemid` identifica o item por um endereço único. `itemref` lista IDs de elementos que também fornecem propriedades fora da árvore imediata. Evite ciclos.

Confira se os dados estruturados ainda correspondem ao conteúdo visível após editar o título ou trocar a data. Incluir essas informações não garante nenhum tratamento especial em resultados de busca.
