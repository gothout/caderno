Uma custom property comum pode guardar quase qualquer sequência de tokens. É na hora de usar esses tokens que o navegador descobre se servem para uma cor, um tamanho ou outra coisa.

```css
:root { --acao: #2454a5; }
.botao { color: var(--acao, navy); }
.teste { --acao: 20px; }
```

Um botão com as duas classes recebe `20px` na substituição. A variável existe, então a alternativa `navy` não entra. A declaração resultante de cor se torna inválida na etapa de cálculo. Corrija a origem do dado ou registre um tipo.

## Limite os valores permitidos

```css
@property --progresso {
  syntax: "<percentage>";
  inherits: false;
  initial-value: 0%;
}
.barra {
  --progresso: 65%;
  background: linear-gradient(to right, navy var(--progresso), silver 0);
}
```

O registro declara o tipo, a herança e um valor inicial. O navegador passa a conhecer a estrutura do dado e pode interpolá-lo em animações compatíveis. Também existe `CSS.registerProperty()` no JavaScript. Evite registrar a mesma propriedade duas vezes.

## Calcule valores reutilizáveis

Para uma medida dependente da outra, combine `var()` e `calc()`. Funções CSS personalizadas com `@function` recebem argumentos e devolvem um valor. São recursos em evolução. Escreva uma alternativa válida e confira suporte antes de depender delas. Uma variável pode guardar uma cor. Ela não substitui diretamente o nome de uma propriedade ou o seletor da regra.

Para consultar também, veja [Properties and values API](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Properties_and_values_API) e [Custom functions and mixins](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Custom_functions_and_mixins).
