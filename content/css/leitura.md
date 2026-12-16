Abra um texto comprido em tela cheia. Ao terminar uma linha muito longa, o olho precisa procurar o início da próxima. Uma coluna limitada facilita o retorno e deixa margens para o restante da interface.

## Combine unidades

```css
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  font-size: 1rem;
  line-height: 1.65;
}
main {
  width: min(100% - 2rem, 68ch);
  margin-inline: auto;
}
h1 {
  font-size: clamp(1.8rem, 1.2rem + 2vw, 3rem);
  line-height: 1.15;
}
pre {
  overflow-x: auto;
}
```

A unidade `rem` acompanha o tamanho definido na raiz. A unidade `ch` estima a medida pelo avanço do caractere zero na fonte atual. Por isso, 68 unidades são uma aproximação para uma coluna confortável. A função `min` escolhe o menor resultado e preserva espaço nas laterais das telas estreitas.

Em `clamp` você escolhe um mínimo, um valor preferido e um máximo. A parcela em `vw` varia com a largura da janela. A parcela em `rem` mantém relação com a configuração de texto do leitor. O bloco de código recebe rolagem própria quando a linha não cabe.

## Teste com conteúdo real

Use um título com oito palavras e um parágrafo de cinco linhas. Aumente o zoom e reduza a janela. Veja se títulos podem quebrar linha e se a altura dos cartões acompanha o conteúdo.

### Experimente e confira

Com a raiz em 16 pixels e a janela em 800, qual tamanho o título recebe? O valor preferido soma 19,2 a 16 e resulta em 35,2 pixels. Ele está entre 28,8 e 48, portanto será usado.
