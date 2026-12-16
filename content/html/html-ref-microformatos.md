Uma página de autores precisa exibir nome e site. Alguns programas conseguem importar o contato se a marcação seguir convenções reconhecíveis de classes.

```html
<article class="h-card">
  <img class="u-photo" src="luana.jpg" alt="">
  <h2 class="p-name">Luana Costa</h2>
  <a class="u-url" href="https://example.org/luana">Site da autora</a>
  <p class="p-note">Escreve sobre bibliotecas comunitárias.</p>
</article>
```

## O que os prefixos indicam

A classe `h-card` identifica o contato. As classes iniciadas por `p-` marcam texto. O prefixo `u-` indica um endereço, `dt-` uma data ou horário e `e-` conteúdo com marcação. Essas classes convivem com suas próprias classes de estilo.

## Uma publicação

```html
<article class="h-entry">
  <h2 class="p-name">Encontro do grupo de estudos</h2>
  <time class="dt-published" datetime="2026-08-13">13 de agosto</time>
  <div class="e-content"><p>Hoje estudamos mapas em Go.</p></div>
</article>
```

Em Microformats, a ferramenta procura classes convencionadas. Em [Microdata](html-ref-microdados.md), ela procura atributos do vocabulário escolhido. Descubra qual formato o consumidor aceita antes de marcar centenas de páginas. Teste uma publicação e veja o nome, a data e o conteúdo extraídos. Publique apenas dados destinados ao público.
