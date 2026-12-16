Uma animação comum usa um relógio. Se a barra representa a leitura, ela precisa acompanhar o deslocamento da página e até voltar quando a pessoa sobe o texto.

## Progresso pela rolagem

```css
.progresso { display: none; }
@supports (animation-timeline: scroll()) {
  @media (prefers-reduced-motion: no-preference) {
    @keyframes leitura {
      from { transform: scaleX(0); }
      to { transform: scaleX(1); }
    }
    .progresso {
      display: block;
      position: fixed;
      inset: 0 0 auto;
      height: 4px;
      background: currentColor;
      transform-origin: left;
      animation: leitura auto linear both;
      animation-timeline: scroll(root block);
    }
  }
}
```

`scroll()` acompanha a rolagem do contêiner escolhido. `view()` usa a passagem de uma caixa pela área visível. Declare a linha de tempo após o atalho `animation`, que pode redefini-la. O progresso visual mede posição. Deixe a conclusão da aula por conta do estudante.

## Tempo e eventos

Em animações baseadas em tempo, defina duração, quantidade de repetições, direção e preenchimento. `animation-fill-mode: both` aplica os estados relevantes antes e depois do intervalo ativo. `animation-play-state: paused` permite interromper o movimento. Recursos de acionamento por faixas de uma linha do tempo, como `animation-trigger`, têm suporte em evolução. Verifique o navegador e ofereça uma alternativa sem movimento.

## Trajetórias

Com `offset-path: path("M 0 0 Q 80 100 160 0")`, uma caixa pode seguir uma curva. Varie `offset-distance` entre zero e cem por cento. `offset-rotate` acompanha a direção da trajetória ou fixa um ângulo. Confira se a caixa permanece visível com zoom e se há uma alternativa para quem prefere reduzir movimento.

Para consultar também, veja [Motion path](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Motion_path) e [Scroll-driven animations](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations) e [Animation triggers](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Animation_triggers).
