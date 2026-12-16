Um cartão com largura de 300 pixels parece maior do que 300 pixels. Para entender a diferença, separe a área de conteúdo, o espaço interno, a borda e a distância até os vizinhos.

## Faça as contas

```css
article {
  width: 300px;
  padding: 16px;
  border: 2px solid #77899c;
  margin: 12px;
}
```

No modelo `content-box`, comum nos elementos de texto, a largura determina só o conteúdo. Some os 32 pixels de espaço interno e os 4 de bordas nas laterais. A caixa ocupa 336 pixels antes das margens. Se a coluna tiver 320, uma parte poderá escapar.

Para incluir borda e espaço interno na largura, use a seguinte convenção em sua folha.

```css
*, *::before, *::after {
  box-sizing: border-box;
}

article {
  width: 100%;
  max-width: 30rem;
  margin-inline: auto;
}
```

Agora a largura acompanha o contêiner até o limite escolhido. As margens automáticas dividem a sobra entre os dois lados. Margens externas continuam fora da conta. Para separar itens de uma grade, use o espaço `gap` que será apresentado nas próximas aulas.

## Confira visualmente

No inspetor, procure o diagrama de caixa do artigo. Passe o cursor sobre as áreas coloridas e compare com a distância do texto à borda.

### Experimente e confira

Calcule a área útil de uma caixa de 320 pixels em `border-box` com 24 pixels de espaço interno e uma borda de 1 pixel em cada lado. A largura do conteúdo será 270 pixels. São 48 de preenchimento e 2 de bordas subtraídos do total.
