O navegador pode repassar o gesto ao próximo contêiner rolável. Esse encadeamento é útil em uma página normal. Dentro de um painel independente, talvez você queira evitá-lo.

```css
.indice {
  max-block-size: 60vh;
  overflow: auto;
  overscroll-behavior-y: contain;
  scrollbar-gutter: stable;
}
.codigo { overflow-x: auto; }
```

`overflow: auto` cria uma região que pode rolar quando faltar espaço. `scroll` pede barras mesmo antes de transbordar, embora o sistema possa usar barras sobrepostas. `hidden` recorta e ainda permite deslocamento por código. `clip` recorta sem criar o mesmo mecanismo de rolagem.

## Preserve os sinais de navegação

`scrollbar-gutter: stable` reserva o espaço das barras clássicas e reduz saltos quando o conteúdo cresce. `scrollbar-width` pode afiná-las. `scrollbar-color` recebe as cores da parte móvel e da trilha. Preserve contraste e uma área de interação confortável. Em painéis com teclado, verifique como o usuário chega à região, move o conteúdo e sai dela.

## Um título comprido

```css
.nome-curto {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
```

As reticências aparecem quando falta espaço real na linha. Se o nome ficar dentro de um item flexível, tente `min-width: 0` no item. Quando o título inteiro for necessário para distinguir duas aulas, prefira permitir uma segunda linha.

Para consultar também, veja [Overscroll behavior](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Overscroll_behavior) e [Scrollbars styling](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scrollbars_styling).
