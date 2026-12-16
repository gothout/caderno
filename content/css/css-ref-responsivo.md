O tamanho da tela é uma informação do ambiente. O tamanho da coluna é uma restrição do componente. Se o cartão aparece em duas colunas diferentes na mesma página, uma consulta ao contêiner costuma resolver melhor.

```css
.regiao { container: vitrine / inline-size; }
.livro { display: grid; gap: 1rem; }
@container vitrine (inline-size >= 28rem) {
  .livro { grid-template-columns: 8rem 1fr; }
}
@media (width >= 64rem) {
  .pagina { display: grid; grid-template-columns: 1fr 18rem; }
}
@supports (text-wrap: balance) {
  h1 { text-wrap: balance; }
}
```

## Leia cada condição

O contêiner fica no ancestral. Dentro da consulta, estilize o descendente. Experimente a unidade `cqi` para dimensionar uma parte com base no tamanho em linha do contêiner. Se o estilo básico já funciona em uma coluna, o componente continua legível onde a consulta não está disponível.

`@media` também avalia preferências como `prefers-color-scheme`, formato de saída como `print` e características do apontador. Não use a largura para concluir que a pessoa tem um mouse. `@supports` verifica o reconhecimento da declaração, sem garantir que todos os casos do recurso estejam livres de diferenças.

## Controle o custo

`contain` permite limitar como um componente interfere no restante do layout e da pintura. Isolamento de tamanho pode fazer uma caixa perder a dimensão que dependia dos filhos. Em listas longas, experimente `content-visibility: auto` com `contain-intrinsic-size` para estimar o espaço dos itens ainda fora da tela. Meça os saltos ao rolar e ao abrir uma seção por link.

Para consultar também, veja [Conditional rules](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Conditional_rules) e [Containment](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment).
