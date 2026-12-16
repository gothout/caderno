Se a ordem faz parte do conteúdo, use listas ordenadas no HTML. Para uma numeração editorial adicional, os contadores CSS podem acompanhar a estrutura do documento mesmo quando você move uma seção.

```css
.curso { counter-reset: capitulo; }
.curso > section {
  counter-increment: capitulo;
  counter-reset: tarefa;
}
.curso h2::before { content: counter(capitulo) ". "; }
.curso h3::before {
  counter-increment: tarefa;
  content: counter(capitulo) "." counter(tarefa) " ";
}
li::marker { color: currentColor; font-weight: bold; }
```

## Três operações diferentes

`counter-reset` cria um contador no escopo. `counter-increment` aumenta ou diminui o valor. `counter-set` ajusta o contador que já está em uso ou cria um se necessário. Para exibir níveis de uma lista aninhada com o mesmo nome de contador, experimente `counters(item, ".")`.

## Marcadores próprios

```css
@counter-style atividade {
  system: cyclic;
  symbols: "◆" "●";
  suffix: " ";
}
ul.atividades { list-style-type: atividade; }
```

`list-style-position` decide se o marcador entra na caixa principal do texto. `::marker` permite ajustar algumas propriedades, como cor e fonte. Use `content: attr(data-rotulo)` para um detalhe visual que já esteja disponível de outra forma. Informações que a pessoa precisa ler, copiar ou encontrar na busca devem continuar no documento.

Para consultar também, veja [Counter styles](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Counter_styles) e [Generated content](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Generated_content).
