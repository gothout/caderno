Aplicar opacidade na seção inteira também desbota o texto que está dentro dela. Uma alternativa é combinar diferentes camadas de fundo.

```css
.capa {
  color: white;
  background:
    linear-gradient(90deg, rgb(0 0 0 / 85%), transparent),
    url("./lago.webp") center / cover no-repeat #112039;
  border: 1px solid #364a67;
  border-radius: 1rem;
  box-shadow: 0 .5rem 1.5rem rgb(0 0 0 / 15%);
}
```

## Leia de cima para baixo

O primeiro fundo é o que fica à frente. A cor vai na última camada e aparece quando a imagem falha. O atalho `background` também redefine propriedades que forem omitidas. `background-origin` escolhe a caixa de referência para a posição. `background-clip` delimita a região de pintura.

`cover` preenche a caixa, mesmo que precise cortar partes da foto. `contain` mostra o arquivo inteiro e pode deixar faixas vazias. Se a imagem informa algo, use `img` com texto alternativo e ajuste `object-fit` e `object-position`. Para trocar a densidade de um fundo, experimente `image-set()`.

## Bordas e sombras

O raio arredonda a borda. Ele não garante que todos os filhos fiquem recortados. Verifique o efeito de qualquer recorte nos indicadores de foco. Uma sombra não ocupa espaço no layout e pode desaparecer em cores forçadas. Mantenha uma borda quando ela for importante para distinguir o componente. Recursos de formato de canto, como `corner-shape`, exigem uma alternativa simples para navegadores sem suporte.

Para consultar também, veja [Images](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Images) e [Borders and box decorations](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Borders_and_box_decorations).
