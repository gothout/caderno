A medida certa depende do que deve servir como referência. Para texto e espaços que acompanham o tamanho das letras, experimente `rem`. Para encaixar um cartão em uma coluna, use a largura disponível.

```css
.leitor {
  box-sizing: border-box;
  min-block-size: 100vh;
  min-block-size: 100dvh;
  inline-size: min(100%, 68ch);
  margin-inline: auto;
  padding: clamp(1rem, 3vw, 2rem);
  padding-bottom: max(1rem, env(safe-area-inset-bottom, 0px));
}
```

## Qual é a base de comparação?

| Unidade | Referência |
| --- | --- |
| `px` | Pixel CSS. A tela pode usar vários pixels físicos para desenhá-lo. |
| `rem` | Tamanho da fonte no elemento raiz. |
| `em` | Tamanho da fonte do elemento. Na própria propriedade de fonte, usa o tamanho herdado. |
| `ch` | Avanço do caractere zero. Só aproxima uma contagem de letras. |
| `lh` | Altura de linha do elemento. |
| `%` | Depende da propriedade. A largura costuma usar a largura do bloco que contém o elemento. |
| `svh`, `lvh` e `dvh` | Um por cento da altura pequena, grande ou dinâmica do viewport. |

A altura dinâmica acompanha mudanças da interface do navegador. Teclados virtuais podem sobrepor a página dependendo do aparelho e da política de redimensionamento. Teste um campo focado no fim do formulário.

## Coloque limites

`min()` escolhe o menor valor. `max()` escolhe o maior. `clamp()` recebe mínimo, preferência e máximo. Use espaços em torno de soma e subtração em `calc()`.

O navegador fornece variáveis como as margens de segurança em `env()`. Em uma tela redonda, considere também a área útil perto das bordas. Evite colocar o único controle de saída no canto.

Para consultar também, veja [Viewport](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Viewport) e [Environment variables](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Environment_variables) e [Round display](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Round_display).
