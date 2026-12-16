Você muda uma cor e nada acontece. Antes de duplicar a regra, descubra quais declarações disputam a mesma propriedade no elemento escolhido.

## Resolva uma disputa

Experimente o seguinte trecho em uma aula da estante.

```html
<article id="intro" class="aula">
  <h3>Comece por aqui</h3>
  <p>Separe dez minutos.</p>
</article>
```

```css
#intro { color: navy; }
.aula { color: green; }
article { color: maroon; }
.aula h3 { color: teal; }
.aula h3 { color: purple; }
```

Considere regras normais da mesma folha e camada. No artigo, o identificador pesa mais que a classe, que pesa mais que o nome do elemento. O parágrafo herda o azul do artigo. No título há duas regras diretas com a mesma especificidade. A última vence e o texto fica roxo. A herança só fornece o valor na ausência de uma escolha própria para a propriedade herdável.

## Reduza conflitos

A cascata considera também a origem das regras, a importância e as camadas antes de comparar a especificidade. No dia a dia, prefira classes de intenção clara e poucas dependências da estrutura. Use a aba de estilos para identificar as declarações riscadas e a origem da vencedora.

### Experimente e confira

Adicione `p { color: olive; }` no início da folha. O parágrafo muda mesmo com o identificador no artigo. A declaração atua diretamente no parágrafo e o valor herdado deixa de ser necessário. Altere apenas a ordem das duas regras do título e confirme que sua cor também muda.
