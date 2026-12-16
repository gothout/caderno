Uma fotografia panorâmica pode virar uma faixa ilegível no celular. Para resolver o problema, decida se quer trocar apenas a resolução ou também a composição.

## Quando a cena é a mesma

```html
<img src="capa-640.webp"
     srcset="capa-320.webp 320w, capa-640.webp 640w, capa-1280.webp 1280w"
     sizes="(max-width: 640px) 90vw, 560px"
     width="1280" height="720"
     alt="Vista da sala de leitura do segundo andar">
```

As larguras em `srcset` são as larguras reais dos arquivos, em pixels. `sizes` informa ao navegador o espaço previsto no layout. Ele leva em conta a densidade da tela e outras condições para escolher um arquivo. Confira a escolha em `document.querySelector("img").currentSrc`.

Em um ícone com largura fixa, você pode usar candidatos com densidade `1x` e `2x`. Não misture esses descritores com os de largura na mesma lista.

## Quando a cena precisa mudar

```html
<picture>
  <source media="(max-width: 40rem)" srcset="close-da-mesa.webp">
  <source type="image/avif" srcset="sala.avif">
  <img src="sala.jpg" width="900" height="600" alt="Mesa reservada ao grupo de Go">
</picture>
```

As opções são avaliadas na ordem do documento. O elemento `img` permanece obrigatório e fornece a alternativa de texto. Para uma imagem decorativa, use `alt=""`. Reserve largura e altura para reduzir saltos ao carregar. `loading="lazy"` é útil longe da tela inicial. Evite atrasar a imagem principal.

## Regiões da imagem

```html
<img src="andar.png" width="400" height="200" usemap="#salas" alt="Mapa das salas">
<map name="salas">
  <area shape="rect" coords="10,10,180,90" href="/go" alt="Sala de Go">
</map>
```

Em mapas com `area`, teste as coordenadas após redimensionar. Mantenha links equivalentes fora da imagem para quem usa teclado ou amplia a página.
