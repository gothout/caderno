Uma regra de estilo combina uma lista de seletores e um bloco de declarações. A propriedade diz o que você quer ajustar. O valor precisa seguir a gramática daquela propriedade.

```css
.aviso, .lembrete {
  color: navy;
  padding: 1rem;
  width: 100% - 2rem;
  border-inline-start: 4px solid currentColor;
}
```

## Investigue uma declaração

A largura foi escrita como uma conta solta. O navegador ignora essa declaração e continua interpretando a borda. Troque por `width: calc(100% - 2rem)`. Se faltar o ponto e vírgula depois de `padding`, o navegador pode juntar as duas declarações e perder ambas.

Uma lista de seletores inválida pode descartar a regra inteira. Uma alternativa para seletores opcionais é o uso adequado de `:is()` ou `:where()`, que aceitam listas tolerantes a alguns erros.

## Regras com arroba

```css
@import url("./base.css") layer(base);
@media (min-width: 50rem) {
  .aviso { max-width: 48rem; }
}
```

O `@import` deve vir antes das regras comuns. Use `/* comentário */` para descrever uma decisão que não esteja evidente. No DevTools, compare as abas de estilos e valores calculados. Uma regra pode ser válida e ainda perder a disputa para outra. Já uma condição falsa indica que ela nem entrou na disputa.
