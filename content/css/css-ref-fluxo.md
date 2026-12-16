Em português, a linha normalmente começa à esquerda. Em árabe, começa à direita. Para representar o espaço antes de um trecho, descreva a intenção com propriedades lógicas.

```css
.nota {
  border-inline-start: .25rem solid currentColor;
  padding-inline: 1rem;
  margin-block: 1.5rem;
  max-inline-size: 60ch;
  text-align: start;
}
.nota strong { vertical-align: baseline; }
```

O eixo inline acompanha a linha de texto. O eixo de bloco indica como as linhas se sucedem. `inline-size` e `block-size` podem mudar de dimensão física com `writing-mode`. Use o atributo HTML `dir` para indicar a direção do conteúdo e `writing-mode: vertical-rl` quando a composição pede linhas verticais que avançam para a esquerda.

## Alinhe ícones ao texto

Uma linha é composta de caixas alinhadas a uma linha de base. Uma imagem inline pode deixar espaço abaixo para as partes descendentes das letras. Experimente `vertical-align: middle` no ícone ou `display: block` em uma imagem que deve ocupar sua própria caixa. Para texto, prefira uma altura de linha sem unidade, como `1.6`, que se adapta ao tamanho herdado.

## Anote a pronúncia

```css
ruby { ruby-position: over; }
rt { font-size: .6em; }
```

Com HTML `ruby` e `rt`, você pode colocar a pronúncia sobre a base ou ajustar a posição ao modo de escrita. Teste linhas estreitas e fontes com métricas diferentes para evitar que as anotações encostem na linha anterior.

Para consultar também, veja [Logical properties and values](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Logical_properties_and_values) e [Inline layout](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Inline_layout) e [Ruby layout](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Ruby_layout).
