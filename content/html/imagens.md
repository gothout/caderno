Uma imagem explicativa de dois mil pixels pode gastar boa parte dos dados móveis antes que o aluno leia a primeira linha. Entregue uma opção menor e preserve a informação quando a imagem não puder ser vista.

## Dê contexto e reserve o espaço

Exporte duas versões de um mesmo diagrama, com a mesma proporção. Salve-as na pasta `imagens` ao lado do índice.

```html
<figure>
  <img
    src="imagens/arvore-480.webp"
    srcset="imagens/arvore-480.webp 480w,
            imagens/arvore-960.webp 960w"
    sizes="(max-width: 640px) 90vw, 600px"
    width="960" height="540"
    alt="A raiz html se divide em head e body. O título visível fica em body.">
  <figcaption>Estrutura do primeiro documento.</figcaption>
</figure>
```

Em `srcset`, o número acompanhado de `w` indica a largura real de cada arquivo em pixels. O atributo `sizes` estima a largura ocupada na tela. O navegador combina isso com a densidade do aparelho para escolher uma versão. Faça a imagem caber na coluna com `img { max-width: 100%; height: auto; }` no CSS.

As dimensões permitem calcular a proporção antes da transferência e reduzem saltos de leitura. Se a imagem ficar bem abaixo da dobra inicial, considere `loading="lazy"` para adiar o download.

## Decida o que precisa ser descrito

O texto alternativo comunica a informação essencial. Um gráfico complexo também pede uma explicação longa ou uma tabela no corpo. Para um enfeite que repete uma informação já escrita, use `alt=""`. Omitir o atributo pode levar o leitor de tela a anunciar o nome do arquivo.

### Experimente e confira

Adicione um desenho de livro ao lado do texto “Aula de hoje”. Se o desenho só ornamenta o título, a solução é `<img src="livro.svg" alt="" width="24" height="24">`. O título deve continuar completo quando você desativa as imagens.
