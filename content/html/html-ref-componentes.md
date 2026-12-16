Um componente pode definir a moldura de um cartão e receber o texto de quem usa a tag. Vamos fazer isso com os recursos do próprio navegador.

## Separe a estrutura do conteúdo

```html
<template id="molde">
  <article>
    <h2><slot name="nome">Sem título</slot></h2>
    <slot></slot>
  </article>
</template>
<script>
  const molde = document.querySelector('#molde')
  customElements.define('cartao-livro', class extends HTMLElement {
    constructor() {
      super()
      const raiz = this.attachShadow({ mode: 'open' })
      raiz.append(molde.content.cloneNode(true))
    }
  })
</script>
<cartao-livro>
  <span slot="nome">Go na prática</span>
  <p>Uma aula por dia.</p>
</cartao-livro>
```

O `template` mantém um fragmento inativo. A propriedade `content` dá acesso ao fragmento. Clone o conteúdo para que a primeira instância não consuma o molde. Na definição de um elemento personalizado autônomo, o nome precisa conter um hífen.

## De onde vem cada parte

`attachShadow` cria uma árvore interna com fronteira própria para os seletores. O `slot` de nome `nome` apresenta o elemento que tem `slot="nome"`. O slot sem nome recebe os demais filhos disponíveis. Retire o `span` para conferir a alternativa “Sem título”.

Para permitir que estilos externos alterem uma parte específica, exponha um atributo `part` e use `::part()`. Se um componente interno precisar repassar essa capacidade, existe `exportparts`.

## Ciclo de vida

Guarde a montagem básica no construtor. Use `connectedCallback` para ações que dependem da inserção no documento. Desfaça inscrições externas em `disconnectedCallback`. Se a mesma instância voltar à página, evite duplicar listeners. O Shadow DOM organiza estilos e estrutura. Ele não protege informações privadas.
